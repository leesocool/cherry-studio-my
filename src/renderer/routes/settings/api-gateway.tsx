import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/settings/api-gateway')({
  beforeLoad: () => {
    throw redirect({ to: '/settings/general', replace: true })
  }
})
