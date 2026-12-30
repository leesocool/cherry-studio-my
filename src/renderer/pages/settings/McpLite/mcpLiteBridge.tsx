import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  useParams,
  useRouter
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import React, { createContext, useContext, useMemo, useRef } from 'react'

import {
  MCP_LITE_LIST_PATH,
  buildHref,
  extractServerIdFromPathname,
  isMcpListPath,
  normalizePathname,
  parseQueryString
} from './mcpLiteBridgePaths'

/**
 * Isolated in-memory TanStack router for MCP list/detail views.
 *
 * Why this exists:
 * - `McpServersList` and `McpSettings` hardcode `navigate({ to: '/app/marketplace/mcp...' })`
 *   for row clicks, quick-create, Back, Delete, and `autoEnable` URL cleanup.
 * - They also read `useSearch({ strict: false })` and `useParams({ strict: false })`.
 * - Hosting them in a dedicated bridge `RouterProvider` intercepts those navigations in memory
 *   (never routing the tab to `/app/marketplace/*`) while mirroring canonical `/settings/mcp...`
 *   URLs onto the host router when matching host routes exist.
 */

interface McpBridgeContentContextValue {
  renderList: () => ReactNode
  renderDetail: (serverId?: string) => ReactNode
}

const McpBridgeContentContext = createContext<McpBridgeContentContextValue>({
  renderList: () => null,
  renderDetail: () => null
})

function BridgeListSlot() {
  const { renderList } = useContext(McpBridgeContentContext)
  return <>{renderList()}</>
}

function BridgeDetailSlot() {
  const { renderDetail } = useContext(McpBridgeContentContext)
  const params = useParams({ strict: false }) as { serverId?: string }
  return <>{renderDetail(params.serverId)}</>
}

function searchValidator(search: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  if (typeof search.autoEnable === 'string') result.autoEnable = search.autoEnable
  if (typeof search.protocolInstallRequestId === 'string') {
    result.protocolInstallRequestId = search.protocolInstallRequestId
  }
  return result
}

function parseBridgeSearch(searchStr: string): Record<string, string> {
  return parseQueryString(searchStr)
}

function stringifyBridgeSearch(search: Record<string, unknown>): string {
  const result = buildHref('', search)
  return result.startsWith('?') ? result : ''
}

type BridgeRouter = ReturnType<typeof createBridgeRouter>

function createBridgeRouter(initialHref: string, hostRouter: any) {
  const root = createRootRoute({ component: Outlet })
  const mcpParent = createRoute({
    getParentRoute: () => root,
    path: '/settings/mcp',
    component: Outlet
  })
  const indexRoute = createRoute({
    getParentRoute: () => mcpParent,
    path: '/',
    validateSearch: searchValidator,
    component: BridgeListSlot
  })
  const detailRoute = createRoute({
    getParentRoute: () => mcpParent,
    path: '$serverId',
    validateSearch: searchValidator,
    component: BridgeDetailSlot
  })
  const routeTree = root.addChildren([mcpParent.addChildren([indexRoute, detailRoute])])

  const bridge = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialHref] }),
    parseSearch: parseBridgeSearch as never,
    stringifySearch: stringifyBridgeSearch as never,
    defaultPreload: false
  })

  const routesById: Record<string, unknown> = hostRouter?.routesById ?? {}
  const hostDetailTo = routesById['/settings/mcp/$serverId']
    ? '/settings/mcp/$serverId'
    : routesById['/settings/mcp/$']
      ? '/settings/mcp/$'
      : routesById['/settings/mcp/settings/$serverId']
        ? '/settings/mcp/settings/$serverId'
        : undefined
  const hostListTo =
    routesById['/settings/mcp/'] || routesById['/settings/mcp'] ? MCP_LITE_LIST_PATH : undefined

  let mirroringToHost = false

  const origNavigate = bridge.navigate.bind(bridge)
  bridge.navigate = (async (opts: any) => {
    const resolved = resolveBridgeTarget(bridge, opts)

    if (resolved.kind === 'external') {
      if (hostRouter && typeof hostRouter.navigate === 'function') {
        try {
          return await hostRouter.navigate(opts)
        } catch {
          return undefined
        }
      }
      return undefined
    }

    const targetSearch = cleanSearchForBridge(resolved.search)
    await origNavigate({
      to: resolved.pathname,
      search: targetSearch,
      replace: Boolean(opts.replace),
      ignoreBlocker: true
    } as never)

    if (!mirroringToHost && hostRouter && typeof hostRouter.navigate === 'function') {
      mirroringToHost = true
      try {
        const hostPath = normalizePathname(hostRouter.history.location.pathname)
        if (resolved.kind === 'list') {
          if (hostListTo && hostPath !== MCP_LITE_LIST_PATH) {
            await hostRouter.navigate({ to: hostListTo as never, replace: true })
          }
        } else if (hostDetailTo) {
          const hostServerId = extractServerIdFromPathname(hostPath)
          if (hostServerId !== resolved.serverId || isMcpListPath(hostPath)) {
            await hostRouter.navigate({
              to: hostDetailTo as never,
              params: (hostDetailTo === '/settings/mcp/$' ? { _splat: resolved.serverId } : { serverId: resolved.serverId }) as never,
              search: targetSearch as never,
              replace: !isMcpListPath(hostPath)
            })
          }
        }
      } catch {
        // Host route may not exist or may reject search; bridge state already switched correctly.
      } finally {
        mirroringToHost = false
      }
    }
    return undefined
  }) as typeof bridge.navigate

  return bridge
}

function cleanSearchForBridge(search: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(search)) {
    if (value !== undefined && value !== null && value !== '') result[key] = String(value)
  }
  return result
}

function resolveBridgeTarget(
  bridge: { history: { location: { pathname: string; search?: string } } },
  opts: Record<string, any>
):
  | { kind: 'list'; pathname: string; search: Record<string, unknown> }
  | { kind: 'detail'; pathname: string; serverId: string; search: Record<string, unknown> }
  | { kind: 'external'; pathname: string; search: Record<string, unknown> } {
  const currentPathname = bridge.history.location.pathname || MCP_LITE_LIST_PATH
  let raw = typeof opts.href === 'string' ? opts.href : typeof opts.to === 'string' ? opts.to : ''
  if (!raw) raw = currentPathname

  let pathname = ''
  let search: Record<string, unknown> = {}

  if (raw.startsWith('/')) {
    const [p, q] = raw.split('?')
    pathname = p
    if (q) search = { ...parseQueryString(q) }
  } else if (raw.startsWith('.') || raw.startsWith('?')) {
    const base = currentPathname.endsWith('/') ? currentPathname : `${currentPathname}/`
    const u = new URL(raw, `http://localhost${base}`)
    pathname = u.pathname
    for (const [k, v] of u.searchParams.entries()) search[k] = v
  } else {
    pathname = raw.split('?')[0]
  }

  if (pathname.includes('$')) {
    pathname = pathname.replace(/\$([A-Za-z0-9_]+)/g, (_m, key: string) => {
      const value = opts.params?.[key]
      return value !== undefined ? encodeURIComponent(String(value)) : ''
    })
  }

  if (opts.search !== undefined) {
    search =
      typeof opts.search === 'function'
        ? { ...(opts.search(search) as Record<string, unknown>) }
        : { ...(opts.search as Record<string, unknown>) }
  }

  if (isMcpListPath(pathname)) {
    return { kind: 'list', pathname: MCP_LITE_LIST_PATH, search }
  }

  const serverId = extractServerIdFromPathname(pathname)
  if (serverId !== null) {
    return {
      kind: 'detail',
      serverId,
      pathname: `${MCP_LITE_LIST_PATH}/${encodeURIComponent(serverId)}`,
      search
    }
  }

  return { kind: 'external', pathname: raw, search }
}

export interface McpBridgeRouterScopeProps {
  renderList: () => ReactNode
  renderDetail: (serverId?: string) => ReactNode
  initialServerId?: string
  /** Host route's current pathname, passed by parent (reactive). */
  hostPathname?: string
}

export function McpBridgeRouterScope({
  renderList,
  renderDetail,
  initialServerId,
  hostPathname
}: McpBridgeRouterScopeProps) {
  const hostRouter = useRouter()

  const initialHref = useMemo(() => {
    const initialSearch = parseQueryString(hostRouter.history.location.search || '')
    if (initialServerId) {
      return buildHref(`${MCP_LITE_LIST_PATH}/${encodeURIComponent(initialServerId)}`, initialSearch)
    }
    const effectivePath = hostPathname ?? hostRouter.history.location.pathname ?? MCP_LITE_LIST_PATH
    const sid = extractServerIdFromPathname(effectivePath)
    if (sid) {
      return buildHref(`${MCP_LITE_LIST_PATH}/${encodeURIComponent(sid)}`, initialSearch)
    }
    return buildHref(MCP_LITE_LIST_PATH, initialSearch)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const bridgeRef = useRef<BridgeRouter | null>(null)
  if (!bridgeRef.current) {
    bridgeRef.current = createBridgeRouter(initialHref, hostRouter)
  }
  const bridge = bridgeRef.current

  // Keep latest render callbacks in a ref-stable context value so RouterProvider does not remount unnecessarily.
  const contentValueRef = useRef<McpBridgeContentContextValue>({ renderList, renderDetail })
  contentValueRef.current = { renderList, renderDetail }

  const [contentVersion, setContentVersion] = React.useState(0)
  const prevCallbacksRef = useRef({ renderList, renderDetail })
  React.useEffect(() => {
    if (
      prevCallbacksRef.current.renderList !== renderList ||
      prevCallbacksRef.current.renderDetail !== renderDetail
    ) {
      prevCallbacksRef.current = { renderList, renderDetail }
      setContentVersion((v) => v + 1)
    }
  }, [renderList, renderDetail])

  const contentValue = useMemo(
    () => ({ renderList: () => contentValueRef.current.renderList(), renderDetail: (id?: string) => contentValueRef.current.renderDetail(id) }),
    [contentVersion]
  )

  // Sync external host path changes into bridge (e.g. clicking the MCP settings sidebar item while a detail is open).
  const isFirstHostSyncRef = useRef(true)
  const hostSearchStr = hostRouter.history.location.search || ''
  React.useEffect(() => {
    if (isFirstHostSyncRef.current) {
      isFirstHostSyncRef.current = false
      return
    }
    const effectiveHostPath = hostPathname ?? hostRouter.history.location.pathname
    const cleanHost = normalizePathname(effectiveHostPath)
    if (cleanHost !== MCP_LITE_LIST_PATH && !cleanHost.startsWith(`${MCP_LITE_LIST_PATH}/`)) {
      return
    }

    const hostServerId = extractServerIdFromPathname(cleanHost)
    const bridgePath = normalizePathname(bridge.history.location.pathname || MCP_LITE_LIST_PATH)
    const bridgeServerId = extractServerIdFromPathname(bridgePath)

    if (hostServerId !== bridgeServerId) {
      const target = hostServerId ? `${MCP_LITE_LIST_PATH}/${encodeURIComponent(hostServerId)}` : MCP_LITE_LIST_PATH
      void bridge.navigate({ to: target, search: parseQueryString(hostSearchStr), replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hostPathname])

  return (
    <McpBridgeContentContext.Provider value={contentValue}>
      <RouterProvider router={bridge as never} />
    </McpBridgeContentContext.Provider>
  )
}
