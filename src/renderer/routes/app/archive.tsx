import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/app/archive')({
  beforeLoad: () => {
    throw redirect({ to: '/app/chat' })
  }
})
