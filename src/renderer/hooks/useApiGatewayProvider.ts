// Lite edition stub: unified gateway is removed. Returning null hides gateway-provider cards
// in retained (unreachable) local-agent UI without changing their prop types.
import type { Provider } from '@shared/data/types/provider'

export interface ApiGatewayProviderBundle {
  provider: Provider
  [key: string]: unknown
}

export function useApiGatewayProvider(): ApiGatewayProviderBundle | null {
  return null
}
