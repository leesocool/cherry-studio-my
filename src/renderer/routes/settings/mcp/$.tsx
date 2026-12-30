import { createFileRoute } from '@tanstack/react-router'

import { McpLiteServerDetailPage } from '@renderer/pages/settings/McpLite/McpLitePage'

export const Route = createFileRoute('/settings/mcp/$')({
  component: McpLiteServerDetailPage
})
