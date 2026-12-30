import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/app/marketplace/plugins/$pluginId')({
  beforeLoad: () => {
    throw redirect({ to: '/app/chat', replace: true })
  }
})
