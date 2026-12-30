import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/settings/mcp/settings/$serverId')({
  beforeLoad: ({ params }) => {
    throw redirect({ to: '/settings/mcp/$', params: { _splat: params.serverId }, replace: true })
  }
})
