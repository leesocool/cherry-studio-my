import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/app/marketplace')({
  // Keep Outlet here so child redirects (e.g. /app/marketplace/mcp -> /settings/mcp)
  // run before reaching leaf routes. Other leaf routes redirect to /app/chat themselves.
  component: () => <Outlet />
})
