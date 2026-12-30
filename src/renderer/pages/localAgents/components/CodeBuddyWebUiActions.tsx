import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useSharedCacheValue } from '@data/hooks/useCache'
import { AgentWebUiControl } from '@renderer/components/localAgent/AgentWebUiControl'
import { ipcApi } from '@renderer/ipc'
import { loggerService } from '@renderer/services/LoggerService'
import { openRoute } from '@renderer/services/mainWindowNavigation'
import { toast } from '@renderer/services/toast'
import type { LocalAgentConfiguration } from '@shared/ai/localAgent'

const logger = loggerService.withContext('CodeBuddyWebUiActions')

export function CodeBuddyWebUiActions({
  config,
  agentId,
  disabled
}: {
  config: LocalAgentConfiguration
  agentId?: string
  disabled: boolean
}) {
  const { t } = useTranslation()
  const status = useSharedCacheValue('feature.codebuddy.web_ui.status')
  const [pending, setPending] = useState(false)
  useEffect(() => {
    void ipcApi.request('ai.codebuddy_web.status').catch((error) => {
      logger.warn('Failed to read CodeBuddy WebUI status', error as Error)
    })
  }, [])
  const open = (url: string) => {
    const target = new URL(url)
    target.searchParams.set('cherry_navigation_revision', String(Date.now()))
    openRoute('/app/browser', { url: target.toString() })
  }
  const run = async (stop: boolean) => {
    if (pending) return
    setPending(true)
    try {
      if (stop) await ipcApi.request('ai.codebuddy_web.stop')
      else await ipcApi.request('ai.codebuddy_web.start', { ...config, ...(agentId && { agentId }) })
    } catch {
      toast.error(t(stop ? 'code.web_ui.stop_failed' : 'code.launch.error'))
    } finally {
      setPending(false)
    }
  }
  const running = status?.status === 'running'
  const working = pending || status?.status === 'starting'
  return (
    <AgentWebUiControl
      disabled={disabled || (!config.enabled && !running)}
      running={running}
      pending={working}
      onStart={() => void run(false)}
      onStop={status?.owned ? () => void run(true) : undefined}
      onOpen={() => {
        if (status?.url) open(status.url)
      }}
    />
  )
}
