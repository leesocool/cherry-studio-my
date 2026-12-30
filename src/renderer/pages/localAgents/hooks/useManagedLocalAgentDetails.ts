import { useCodeCli } from '@renderer/hooks/useCodeCli'
import { CodeCli } from '@shared/types/codeCli'

import { useDeepSeekHarnessController } from './useDeepSeekHarnessController'
import { useOpenClawGatewayController } from './useOpenClawGatewayController'

export function useManagedLocalAgentDetails(selectedCliTool: CodeCli.OPENCLAW | CodeCli.DEEPSEEK_HARNESS) {
  const { upsertProviderConfig, setCurrentProvider } = useCodeCli(selectedCliTool)

  const isDeepSeekHarnessTool = selectedCliTool === CodeCli.DEEPSEEK_HARNESS
  const openClawGateway = useOpenClawGatewayController({
    selectedCliTool,
    enabledProvider: undefined,
    currentProviderConfig: undefined,
    upsertProviderConfig,
    setCurrentProvider
  })
  const deepSeekHarness = useDeepSeekHarnessController({
    selectedCliTool,
    enabledProvider: undefined,
    currentProviderConfig: undefined,
    upsertProviderConfig,
    setCurrentProvider
  })
  const webUi = isDeepSeekHarnessTool ? deepSeekHarness : openClawGateway
  const hasOwnedProcess = !isDeepSeekHarnessTool && openClawGateway.canStop
  const providerActionsDisabled = webUi.running || webUi.starting || webUi.stopping

  return {
    modelList: {
      models: [],
      value: undefined,
      loaded: true,
      loading: false,
      disabled: true,
      loadDisabled: false,
      onLoad: async () => {},
      onSelect: async () => false
    },
    webUi: {
      canLaunch: false,
      canStop: isDeepSeekHarnessTool || hasOwnedProcess,
      hasOwnedProcess,
      running: webUi.running,
      pending: webUi.launching || webUi.starting || webUi.stopping,
      onLaunch: () => {
        // Unified Gateway is removed in Lite edition, so WebUI launch is unavailable.
      },
      onStop: () => void webUi.onStop(),
      onOpen: isDeepSeekHarnessTool ? deepSeekHarness.onOpenWebUi : openClawGateway.onOpenDashboard
    },
    dialogs: {
      configPanelKey: undefined,
      configPanelProps: undefined
    }
  }
}
