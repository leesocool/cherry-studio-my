/**
 * Lite edition: never fetch remote community config from api.cherry-ai.com.
 */
export function getCommunityConfigs(): Promise<Record<string, unknown>> {
  return Promise.resolve({})
}
