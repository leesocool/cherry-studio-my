import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/settings/mcp/builtin')({
  beforeLoad: () => {
    throw redirect({ to: '/settings/mcp', replace: true })
  }
})
