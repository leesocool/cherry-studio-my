import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/settings/plugins/')({
  beforeLoad: () => {
    throw redirect({ to: '/settings/general', replace: true })
  }
})
