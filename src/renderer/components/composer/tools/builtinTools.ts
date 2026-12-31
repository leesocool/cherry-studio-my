import attachmentTool from './definitions/attachmentTool'
import mcpPromptTool from './definitions/mcpPromptTool'
import mcpResourceTool from './definitions/mcpResourceTool'
import mcpStatusTool from './definitions/mcpStatusTool'
import quickPhrasesTool from './definitions/quickPhrasesTool'
import slashCommandsTool from './definitions/slashCommandsTool'
import webSearchTool from './definitions/webSearchTool'
import type { ComposerToolScope, ToolContext, ToolDefinition } from './types'

/**
 * Lite edition composer tools: attachments, quick phrases, web search, slash commands, and MCP tools.
 * Knowledge base, painting/image generation, note references, and agent permission-mode tools are removed.
 */
export const BUILTIN_COMPOSER_TOOLS: ToolDefinition<any, any>[] = [
  attachmentTool,
  quickPhrasesTool,
  webSearchTool,
  slashCommandsTool,
  mcpStatusTool,
  mcpPromptTool,
  mcpResourceTool
]

export const getAllTools = (): ToolDefinition<any, any>[] => BUILTIN_COMPOSER_TOOLS

export const getToolsForScope = (
  scope: ComposerToolScope,
  context: Omit<ToolContext, 'scope'>
): ToolDefinition<any, any>[] => {
  const fullContext: ToolContext = { ...context, scope }

  return BUILTIN_COMPOSER_TOOLS.filter((tool) => {
    if (tool.visibleInScopes && !tool.visibleInScopes.includes(scope)) return false
    if (tool.condition && !tool.condition(fullContext)) return false
    return true
  })
}
