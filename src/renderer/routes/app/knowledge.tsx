import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/app/knowledge')({
  beforeLoad: () => {
    throw redirect({ to: '/app/chat', replace: true })
  }
})
