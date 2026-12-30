import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/app/notes')({
  beforeLoad: () => {
    throw redirect({ to: '/app/chat', replace: true })
  }
})
