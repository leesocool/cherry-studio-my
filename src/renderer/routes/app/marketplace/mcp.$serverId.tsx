import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/app/marketplace/mcp/$serverId')({
  beforeLoad: ({ params }) => {
    throw redirect({ to: '/settings/mcp/$serverId', params: { serverId: params.serverId }, replace: true })
  }
})
