import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/settings/scheduled-tasks/')({
  beforeLoad: () => {
    throw redirect({ to: '/settings/general', replace: true })
  }
})
