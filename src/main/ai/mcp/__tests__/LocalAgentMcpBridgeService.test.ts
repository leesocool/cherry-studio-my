import http from 'node:http'

import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { mockBuiltinPlugins } from '@test-helpers/builtinPlugins'
import { setupTestDatabase } from '@test-helpers/db'
import { connectMcpTestClient } from '@test-helpers/mcp/client'
import { MockApplicationUtils } from '@test-mocks/main/application'
import { MockMainPreferenceService, MockMainPreferenceServiceUtils } from '@test-mocks/main/PreferenceService'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { application } from '@application'
import { agentTable } from '@data/db/schemas/agent'
import { agentSessionTable } from '@data/db/schemas/agentSession'
import { agentWorkspaceTable } from '@data/db/schemas/agentWorkspace'
import { agentProviderService } from '@data/services/AgentProviderService'
import { redactionAuditService } from '@data/services/RedactionAuditService'
import { redactionEntryService } from '@data/services/RedactionEntryService'
import { createAppServer } from '@main/ai/mcp/servers/appServer'
import { toolApprovalRegistry } from '@main/ai/toolApproval/ToolApprovalRegistry'
import { BaseService, Emitter } from '@main/core/lifecycle'
import { DefaultPreferences } from '@shared/data/preference/preferenceSchemas'

import { LocalAgentMcpBridgeService } from '../LocalAgentMcpBridgeService'
import { acquireLocalAgentMcpLease } from '../localAgentMcpLease'

describe('LocalAgentMcpBridgeService', () => {
  const dbh = setupTestDatabase()
  const present = vi.fn()
  const preferences = MockMainPreferenceService.getInstance()
  const key = 'feature.redaction.settings'
  let bridge: LocalAgentMcpBridgeService
  let terminal: Emitter<never>
  let idle: Emitter<never>
  let browserEnabled: boolean
  let liveMessageId: string | undefined

  beforeEach(async () => {
    BaseService.resetInstances()
    MockMainPreferenceServiceUtils.resetMocks()
    present.mockReset()
    browserEnabled = true
    liveMessageId = 'assistant-msg-1'
    terminal = new Emitter()
    idle = new Emitter()

    dbh.db
      .insert(agentTable)
      .values({
        id: 'agent-1',
        type: 'local',
        name: 'Claude Local',
        instructions: '',
        orderKey: 'a0'
      })
      .run()
    dbh.db.transaction((tx) => agentProviderService.setBindingTx(tx, 'agent-1', { presetId: 'claude', enabled: true }))
    dbh.db
      .insert(agentWorkspaceTable)
      .values({ id: 'ws-1', name: 'Workspace', path: '/test/workspace', orderKey: 'a0' })
      .run()
    dbh.db
      .insert(agentSessionTable)
      .values({ id: 'session-1', agentId: 'agent-1', workspaceId: 'ws-1', name: 'Task', orderKey: 'a0' })
      .run()

    const get = application.getContainer().get.bind(application.getContainer())
    vi.spyOn(application, 'get').mockImplementation(((name: string) => {
      if (name === 'PreferenceService') {
        return {
          get: (name: string) =>
            name === 'app.browser.agent_control.enabled'
              ? browserEnabled
              : name === key
                ? preferences.get(key)
                : undefined,
          set: preferences.set
        }
      }
      if (name === 'RedactionInferenceService') return { isModelReady: () => false }
      if (name === 'AgentSessionRuntimeService') {
        return {
          getInteractionState: () => ({
            currentTurn: liveMessageId ? 'interactive' : 'none',
            userResponse: liveMessageId ? 'stream' : 'unavailable'
          }),
          presentLocalToolApproval: present,
          getLiveAssistantMessageId: () => liveMessageId,
          onTurnTerminal: terminal.event,
          onRuntimeIdle: idle.event
        }
      }
      return get(name as Parameters<typeof get>[0])
    }) as typeof application.get)

    bridge = new LocalAgentMcpBridgeService()
    await bridge._doInit()
    MockApplicationUtils.setService('LocalAgentMcpBridgeService', bridge)
  })

  afterEach(async () => {
    MockApplicationUtils.resetServices()
    await bridge._doStop()
    terminal.dispose()
    idle.dispose()
    vi.restoreAllMocks()
  })

  async function rawHttp(
    urlString: string,
    options: { method?: string; headers?: Record<string, string>; body?: string } = {}
  ): Promise<{ status: number; body: string }> {
    const target = new URL(urlString)
    return new Promise((resolve, reject) => {
      const req = http.request(
        {
          hostname: target.hostname,
          port: target.port,
          path: target.pathname + target.search,
          method: options.method ?? 'POST',
          headers: options.headers
        },
        (res) => {
          const chunks: Buffer[] = []
          res.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)))
          res.on('end', () => resolve({ status: res.statusCode ?? 0, body: Buffer.concat(chunks).toString('utf8') }))
        }
      )
      req.on('error', reject)
      if (options.body) req.write(options.body)
      req.end()
    })
  }

  it('restricts desktop redaction results to settings and numeric counters within retention', async () => {
    const sensitive = 'private-test-data'
    MockMainPreferenceServiceUtils.setPreferenceValue(key, {
      ...DefaultPreferences.default[key],
      retentionDays: 7,
      exemptModelIds: [sensitive]
    })
    redactionEntryService.addWhitelistItem(sensitive)
    redactionEntryService.addRule({
      name: sensitive,
      pattern: sensitive,
      isRegex: false,
      category: 'custom',
      enabled: true
    })
    for (const age of [1, 10])
      redactionAuditService.recordRequestAudit({
        requestId: String(age),
        sessionId: 's',
        sourceType: 'chat',
        sourceName: sensitive,
        providerId: 'p',
        providerName: sensitive,
        modelId: sensitive,
        status: 'clean',
        createdAt: Date.now() - age * 86400000,
        hits: []
      })
    const client = await connectMcpTestClient(() =>
      createAppServer({ sessionId: 'session-1', hostAppTools: [], doctor: false, redaction: true })
    )
    try {
      const status = await client.callTool({ name: 'redaction_status', arguments: {} })
      expect(JSON.stringify(status)).not.toContain(sensitive)
      const summary = status.content[0]
      if (summary.type !== 'text') throw new Error('Expected a text result')
      expect(JSON.parse(summary.text)).toMatchObject({
        whitelistCount: 1,
        customRuleCount: 1,
        exemptModelCount: 1,
        retentionDays: 7,
        localModelReady: false
      })
      const result = await client.callTool({ name: 'redaction_overview', arguments: { days: 30 } })
      expect(JSON.stringify(result)).not.toContain(sensitive)
      const block = result.content[0]
      if (block.type !== 'text') throw new Error('Expected a text result')
      const counts = JSON.parse(block.text)
      expect(counts).toMatchObject({ days: 7, checkedRequestCount: 1 })
      expect(Object.values(counts).every((value) => typeof value === 'number')).toBe(true)
      for (const args of [
        {},
        { layers: {} },
        { enabled: true, whitelist: [] },
        { layers: { unknown: true } },
        { layers: { localModel: true } },
        { retentionDays: 90 }
      ]) {
        expect((await client.callTool({ name: 'redaction_update', arguments: args })).isError).toBe(true)
      }
      expect(preferences.set).not.toHaveBeenCalled()
      vi.spyOn(redactionAuditService, 'getOverviewStats').mockImplementationOnce(() => {
        throw new Error(sensitive)
      })
      const failure = await client.callTool({ name: 'redaction_overview', arguments: {} })
      expect(failure.isError).toBe(true)
      expect(JSON.stringify(failure)).not.toContain(sensitive)
    } finally {
      await client.close()
    }
  })

  async function openRedactionLease(permissionMode: () => 'plan' | 'bypassPermissions') {
    const connection = new AbortController()
    const turn = new AbortController()
    const lease = await acquireLocalAgentMcpLease(
      {
        sessionId: 'session-1',
        agentId: 'agent-1',
        headless: false,
        signal: connection.signal,
        turnSignal: () => turn.signal,
        permissionMode
      },
      (service, input) => service.issueRedactionLease(input)
    )
    if (!lease) throw new Error('Expected a redaction lease')
    const client = new Client({ name: 'redaction', version: '1.0.0' })
    await client.connect(
      new StreamableHTTPClientTransport(new URL(lease.url), { requestInit: { headers: { ...lease.headers } } })
    )
    return { lease, client, connection, turn }
  }

  it.each(['connection', 'native turn', 'lease'])(
    'revokes pending redaction consent as soon as the %s closes',
    async (owner) => {
      const { lease, client, connection, turn } = await openRedactionLease(() => 'bypassPermissions')
      try {
        const pending = client.callTool({ name: 'redaction_update', arguments: { enabled: false } }).then(
          (response) => response.isError,
          () => true
        )
        await vi.waitFor(() => expect(present).toHaveBeenCalledTimes(1))
        const [, request] = present.mock.lastCall!
        if (owner === 'connection') connection.abort()
        else if (owner === 'native turn') turn.abort()
        else void lease.dispose()

        // The live message can outlast slow native shutdown. An answer on its old card must already be stale.
        expect(toolApprovalRegistry.dispatch(request.approvalId, { approved: true })).toBeUndefined()
        expect(await pending).toBe(true)
        expect(preferences.set).not.toHaveBeenCalled()
      } finally {
        await client.close()
        await lease.dispose()
      }
    }
  )

  it('requires live Cherry consent on the redaction lease even with browser off and full access', async () => {
    browserEnabled = false
    let plan = false
    const updateSettings = { enabled: false, autoApprove: true }
    mockBuiltinPlugins([], { 'builtin.app': { tools: { mcp: { redaction_update: updateSettings } } } })
    const { lease, client } = await openRedactionLease(() => (plan ? 'plan' : 'bypassPermissions'))
    const patch = { enabled: true, layers: { rules: false } }
    const update = () => client.callTool({ name: 'redaction_update', arguments: patch })
    try {
      expect((await client.listTools()).tools.map((tool) => tool.name)).not.toContain('redaction_update')
      expect((await update()).isError).toBe(true)
      terminal.fire({ sessionId: 'session-1', boundary: 'turn' } as never)
      updateSettings.enabled = true
      liveMessageId = 'assistant-msg-2'
      expect((await client.listTools()).tools.map((tool) => tool.name).sort()).toEqual([
        'redaction_overview',
        'redaction_status',
        'redaction_update'
      ])
      plan = true
      expect((await update()).isError).toBe(true)
      expect(present).not.toHaveBeenCalled()
      plan = false
      for (const answer of ['deny', 'end-turn', 'disabled', 'approve']) {
        present.mockClear()
        const pending = update()
        await vi.waitFor(() => expect(present).toHaveBeenCalledTimes(1))
        const [session, request] = present.mock.lastCall!
        expect(session).toBe('session-1')
        expect(request).toMatchObject({
          toolName: 'mcp__app__redaction_update',
          input: patch,
          presentation: 'message',
          providerMetadata: { cherry: { transport: 'local-mcp-approval' } }
        })
        expect(preferences.set).not.toHaveBeenCalled()
        if (answer === 'end-turn') terminal.fire({ sessionId: 'session-1', boundary: 'completed' } as never)
        else {
          if (answer === 'approve')
            MockMainPreferenceServiceUtils.setPreferenceValue(key, {
              ...DefaultPreferences.default[key],
              exemptProviderIds: ['private-id'],
              layers: { ...DefaultPreferences.default[key].layers, secrets: false }
            })
          if (answer === 'disabled') updateSettings.enabled = false
          toolApprovalRegistry.dispatch(request.approvalId, { approved: answer !== 'deny' })
        }
        const result = await pending
        updateSettings.enabled = true
        expect(Boolean(result.isError)).toBe(answer !== 'approve')
        expect(JSON.stringify(result)).not.toContain('private-id')
      }
      expect(preferences.set).toHaveBeenCalledTimes(1)
      expect(preferences.get(key)).not.toHaveProperty('customRules')
      expect(preferences.get(key)).not.toHaveProperty('whitelist')
      expect(preferences.get(key)).toMatchObject({
        enabled: true,
        layers: { rules: false, secrets: false },
        exemptProviderIds: ['private-id']
      })
      liveMessageId = undefined
      expect((await client.callTool({ name: 'redaction_status', arguments: {} })).isError).toBe(true)
      liveMessageId = 'new'
      mockBuiltinPlugins(['builtin.app'])
      expect((await client.listTools()).tools).toEqual([])
      expect((await update()).isError).toBe(true)
      expect(preferences.set).toHaveBeenCalledTimes(1)
    } finally {
      await client.close()
      await lease.dispose()
    }
    expect(
      (
        await rawHttp(lease.url, {
          headers: { ...lease.headers, 'content-type': 'application/json' },
          body: '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
        })
      ).status
    ).toBe(401)
  })

  it('does not issue automation REPL browser leases after AutomationReplService removal', async () => {
    expect(await bridge.issueBrowserLease({ sessionId: 'session-1', agentId: 'agent-1' })).toBeUndefined()
  })
})
