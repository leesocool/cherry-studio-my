import { createFileRoute } from '@tanstack/react-router'

import McpLiteListPage from '@renderer/pages/settings/McpLite/McpLitePage'

export const Route = createFileRoute('/settings/mcp/')({
  component: McpLiteListPage
})
