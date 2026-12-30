import { bindBuiltinChatTool } from '@main/ai/toolApproval/chatGate'
import { createWebFetchToolEntry } from '@main/ai/tools/adapters/aiSdk/builtin/WebFetchTool'
import { createWebSearchToolEntry } from '@main/ai/tools/adapters/aiSdk/builtin/WebSearchTool'
import type { ToolApplyScope, ToolEntry } from '@main/ai/tools/adapters/aiSdk/types'
import { isPluginToolEnabled, webPlugin } from '@main/services/plugins/builtinAgentPlugins'

// Lite edition only enables WebSearch / WebFetch as plugin-owned chat tools.
// Knowledge, painting, GenUI, and automation tools are removed from the chat tool registry.
const factories = {
  createWebFetchToolEntry,
  createWebSearchToolEntry
}

export function createBuiltinPluginTools() {
  const entries: ToolEntry[] = []
  const serverName = webPlugin.mcpServers[0]?.name
  if (!serverName) return entries
  for (const key of webPlugin.aiSdk) {
    const produced = factories[key]()
    const list = Array.isArray(produced) ? produced : [produced]
    entries.push(...list.map((entry) => withPreferences(entry, serverName)))
  }
  return entries
}

function withPreferences(entry: ToolEntry, serverName: string): ToolEntry {
  const available = (scope: ToolApplyScope) =>
    isPluginToolEnabled(webPlugin, entry.name) && (entry.applies?.(scope) ?? true)
  return {
    ...entry,
    applies: available,
    buildTool(scope) {
      const tool = entry.buildTool?.(scope) ?? entry.tool
      return bindBuiltinChatTool(serverName, entry.name, entry.name, tool, () => available(scope))
    }
  }
}
