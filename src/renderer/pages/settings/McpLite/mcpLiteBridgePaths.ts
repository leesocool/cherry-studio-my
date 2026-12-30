export const MCP_LITE_LIST_PATH = '/settings/mcp'

const RESERVED_LIST_SEGMENTS = new Set([
  'servers',
  'builtin',
  'marketplaces',
  'mcp-install',
  'npx-search'
])

export function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

export function normalizePathname(pathname: string): string {
  return pathname.split(/[?#]/)[0].replace(/\/+$/, '') || '/'
}

export function parseQueryString(query: string): Record<string, string> {
  const result: Record<string, string> = {}
  const clean = query.replace(/^\?/, '')
  if (!clean) return result
  for (const [key, value] of new URLSearchParams(clean).entries()) {
    result[key] = value
  }
  return result
}

export function buildHref(pathname: string, search?: Record<string, unknown>): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(search ?? {})) {
    if (value !== undefined && value !== null) params.set(key, String(value))
  }
  const query = params.toString()
  return `${pathname}${query ? `?${query}` : ''}`
}

export function mcpListHref(search?: Record<string, unknown>): string {
  return buildHref(MCP_LITE_LIST_PATH, search)
}

export function mcpDetailHref(
  serverId: string,
  options?: { nestedSettings?: boolean; search?: Record<string, unknown> }
): string {
  const base = options?.nestedSettings
    ? `${MCP_LITE_LIST_PATH}/settings`
    : MCP_LITE_LIST_PATH
  return buildHref(`${base}/${encodeURIComponent(serverId)}`, options?.search)
}

export function isMcpListPath(pathname: string): boolean {
  const clean = normalizePathname(pathname)
  return (
    clean === MCP_LITE_LIST_PATH ||
    clean === '/app/marketplace/mcp' ||
    clean === `${MCP_LITE_LIST_PATH}/servers`
  )
}

export function extractServerIdFromPathname(pathname: string): string | null {
  const clean = normalizePathname(pathname)
  if (isMcpListPath(clean)) return null

  const nested = /^\/settings\/mcp\/settings\/([^/]+)$/.exec(clean)
  if (nested) return safeDecode(nested[1])

  const marketplace = /^\/app\/marketplace\/mcp\/([^/]+)$/.exec(clean)
  if (marketplace) return safeDecode(marketplace[1])

  const direct = /^\/settings\/mcp\/([^/]+)$/.exec(clean)
  if (direct && !RESERVED_LIST_SEGMENTS.has(direct[1])) {
    return safeDecode(direct[1])
  }
  return null
}

export function resolveDetailServerId(input: {
  explicitServerId?: string
  routeParams?: { serverId?: string; _splat?: string; ['*']?: string }
  pathname?: string
}): string | undefined {
  if (input.explicitServerId) return input.explicitServerId
  const rp = input.routeParams
  if (rp?.serverId) return rp.serverId

  const splat = rp?._splat ?? rp?.['*']
  if (splat) {
    const clean = splat.replace(/^\/+|\/+$/g, '')
    const sub = clean.startsWith('settings/') ? clean.slice('settings/'.length) : clean
    if (sub && !sub.includes('/') && !RESERVED_LIST_SEGMENTS.has(sub)) return safeDecode(sub)
  }

  if (input.pathname) {
    const fromPath = extractServerIdFromPathname(input.pathname)
    if (fromPath) return fromPath
  }
  return undefined
}
