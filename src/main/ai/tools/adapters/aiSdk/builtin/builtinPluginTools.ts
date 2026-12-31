import type { ToolEntry } from '@main/ai/tools/adapters/aiSdk/types'

/**
 * Lite edition: built-in web search is removed; web search is provided via user-configured MCP servers.
 * File/MCP resource read tools are registered directly in registerBuiltinTools.
 */
export function createBuiltinPluginTools(): ToolEntry[] {
  return []
}
