import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/app/marketplace/mcp/')({
  beforeLoad: () => {
    throw redirect({ to: '/settings/mcp', replace: true })
  }
})
