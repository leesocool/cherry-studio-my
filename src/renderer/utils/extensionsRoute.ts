export const EXTENSIONS_ROUTE_PREFIX = '/app/marketplace'

/** True when `url` points at the retired marketplace path (redirected to chat in Lite). */
export function isExtensionsPath(url: string): boolean {
  const pathname = url.split(/[?#]/)[0]
  return pathname === EXTENSIONS_ROUTE_PREFIX || pathname.startsWith(`${EXTENSIONS_ROUTE_PREFIX}/`)
}

/**
 * Lite edition keeps `/settings/mcp` inside Settings and redirects retired plugin/skill
 * settings routes to `/settings/general`.
 */
export function redirectLegacyExtensionsPath(path: string): string {
  const match = /^([^?#]+)(.*)$/.exec(path)
  if (!match) return path
  const [, pathname] = match

  if (pathname === '/settings/skills' || pathname.startsWith('/settings/skills/')) return '/settings/general'
  if (pathname === '/settings/plugins' || pathname.startsWith('/settings/plugins/')) return '/settings/general'
  if (pathname.startsWith('/app/marketplace/mcp/settings/')) {
    const serverId = pathname.slice('/app/marketplace/mcp/settings/'.length)
    return serverId ? `/settings/mcp/${serverId}` : '/settings/mcp'
  }
  if (pathname === '/app/marketplace/mcp') return '/settings/mcp'
  if (pathname.startsWith('/app/marketplace/mcp/')) {
    const serverId = pathname.slice('/app/marketplace/mcp/'.length)
    return serverId ? `/settings/mcp/${serverId}` : '/settings/mcp'
  }

  return path
}
