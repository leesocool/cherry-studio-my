import { mockPreferenceState } from '@test-mocks/renderer/PreferenceService'
import { MockUseCacheUtils } from '@test-mocks/renderer/useCache'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ipcApi } from '@renderer/ipc'
import { getLocalAgentCliToolId, LOCAL_AGENT_PRESETS, LOCAL_CLI_AGENT_PRESETS } from '@shared/ai/localAgent'
import { getCliConfigTargets } from '@shared/cliConfig'
import { CodeCli } from '@shared/types/codeCli'

import { LocalAgentCliConfig } from '../components/LocalAgentCliConfig'
import { ManagedLocalAgentDetails } from '../components/ManagedLocalAgentDetails'
vi.mock('@renderer/components/LazyCodeEditor', () => ({
  LazyCodeEditor: ({ value }: { value: string }) => <textarea aria-label="config" value={value} readOnly />
}))
vi.unmock('@cherrystudio/ui')
vi.mock('@renderer/ipc', () => ({ ipcApi: { request: vi.fn() }, useIpcOn: vi.fn() }))
beforeEach(() => {
  vi.clearAllMocks()
  MockUseCacheUtils.resetMocks()
  mockPreferenceState.set('feature.code_cli.configs', {})
  mockPreferenceState.set('chat.default_model_id', null)
})

describe('managed local Agent details', () => {
  beforeEach(() => {
    const getRect = HTMLElement.prototype.getBoundingClientRect
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this.matches('[data-slot="scroll-area-viewport"], .dynamic-virtual-list')
        ? new DOMRect(0, 0, 400, 320)
        : getRect.call(this)
    })
  })

  afterEach(() => vi.restoreAllMocks())

  it('exposes the native settings file declared by each file-backed model preset', () => {
    const missing = LOCAL_CLI_AGENT_PRESETS.flatMap(({ id, modelConfig }) => {
      if (!modelConfig) return []
      const targets = getCliConfigTargets(getLocalAgentCliToolId(id) ?? id)
      return targets.some((target) => target === modelConfig.target) ? [] : [{ id, target: modelConfig.target }]
    })
    expect(missing).toEqual([])
  })

  it('lets the user stop an owned OpenClaw gateway after its health probe fails', async () => {
    const tool = CodeCli.OPENCLAW
    MockUseCacheUtils.setSharedCacheValue('feature.openclaw.gateway_owned', true)
    MockUseCacheUtils.setSharedCacheValue('feature.openclaw.gateway_status', 'stopped')

    render(
      <ManagedLocalAgentDetails
        tool={tool}
        preset={LOCAL_AGENT_PRESETS.find((preset) => preset.id === tool)}
        detection={{ presetId: tool, path: '/usr/local/bin/openclaw', source: 'system' }}
        installing={false}
        onInstall={vi.fn()}
        onNavigate={vi.fn()}
        onCancelNavigation={vi.fn()}
        onSaved={vi.fn()}
      />
    )

    const stop = screen.getByRole('button', { name: '停止服务' })
    expect(stop).toBeEnabled()
    expect(screen.queryByRole('button', { name: '打开 WebUI' })).not.toBeInTheDocument()
    await userEvent.click(stop)
    expect(ipcApi.request).toHaveBeenCalledWith('openclaw.stop_gateway')
  })

  it.each([CodeCli.OPENCLAW, CodeCli.DEEPSEEK_HARNESS] as const)(
    'opens %s native files without requiring a selected Cherry model',
    async (tool) => {
      const target = tool === CodeCli.OPENCLAW ? 'openclaw-config' : 'dsh-settings'
      const path = tool === CodeCli.OPENCLAW ? '/home/test/.openclaw/openclaw.json' : '/home/test/.dsh/settings.yaml'
      const content = tool === CodeCli.OPENCLAW ? '{"gateway":{"port":18790}}' : 'agent-presets:\n  default: standard\n'
      vi.mocked(ipcApi.request).mockImplementation(async (route) =>
        route === 'code_cli.read_config'
          ? {
              files: [
                {
                  target,
                  path,
                  content
                }
              ]
            }
          : { success: true }
      )
      render(
        <ManagedLocalAgentDetails
          tool={tool}
          preset={LOCAL_AGENT_PRESETS.find((preset) => preset.id === tool)}
          detection={{ presetId: tool, path: '/usr/local/bin/tool', source: 'system' }}
          cliConfigEntry={<LocalAgentCliConfig tool={tool} />}
          installing={false}
          onInstall={vi.fn()}
          onNavigate={vi.fn()}
          onCancelNavigation={vi.fn()}
          onSaved={vi.fn()}
        />
      )
      await userEvent.click(screen.getByRole('button', { name: 'CLI 配置文件' }))
      const dialog = await screen.findByRole('dialog')
      expect(within(dialog).getByText(path)).toBeVisible()
      expect(within(dialog).queryByRole('combobox')).not.toBeInTheDocument()
    }
  )
})
