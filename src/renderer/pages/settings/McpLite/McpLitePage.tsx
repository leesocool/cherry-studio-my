import { Outlet, useNavigate, useParams, useRouterState, useSearch } from '@tanstack/react-router'
import { ChevronDown, Filter, Plus } from 'lucide-react'
import type { FC } from 'react'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import * as z from 'zod'

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  EmptyState,
  ScrollArea,
  Sortable,
  useDndReorder
} from '@cherrystudio/ui'
import { loggerService } from '@logger'
import CollapsibleSearchBar from '@renderer/components/CollapsibleSearchBar'
import EnvironmentDependencies from '@renderer/components/dependencies/EnvironmentDependencies'
import AddMcpServerModal from '@renderer/components/mcp/AddMcpServerModal'
import QuickCreateMcpServerDialog from '@renderer/components/mcp/QuickCreateMcpServerDialog'
import { settingsFlatDividerClassName, settingsFlatGroupClassName } from '@renderer/components/settingsLayoutStyles'
import {
  SettingDivider,
  SettingGroup,
  SettingsContentBody,
  SettingsPageHeader,
  SettingTitle
} from '@renderer/components/SettingsPrimitives'
import { useExitPresence } from '@renderer/hooks/useExitPresence'
import { useMcpServers } from '@renderer/hooks/useMcpServer'
import { ipcApi } from '@renderer/ipc'
import McpProtocolInstallDialog from '@renderer/pages/extensions/mcp/McpProtocolInstallDialog'
import McpServerCard from '@renderer/pages/extensions/mcp/McpServerCard'
import McpSettings from '@renderer/pages/extensions/mcp/McpSettings'
import { toast } from '@renderer/services/toast'
import { matchKeywordsInString } from '@renderer/utils/match'
import { isExportableMcpServer, serializeMcpServersForExport } from '@renderer/utils/mcpTransfer'
import { cn } from '@renderer/utils/style'
import type { CreateMcpServerDto } from '@shared/data/api/schemas/mcpServers'
import type { ProtocolMcpInstallRequest } from '@shared/data/types/mcpProtocolInstall'
import type { McpServer } from '@shared/data/types/mcpServer'
import { isBrowserMcpServer } from '@shared/utils/mcp'

import { McpBridgeRouterScope } from './mcpLiteBridge'
import { mcpDetailHref, resolveDetailServerId } from './mcpLiteBridgePaths'

export { MCP_LITE_LIST_PATH, mcpDetailHref, mcpListHref } from './mcpLiteBridgePaths'

export const mcpLiteServersSearchSchema = z.object({
  protocolInstallRequestId: z.uuid().optional()
})

export const mcpLiteSettingsSearchSchema = z.object({
  autoEnable: z.preprocess((value) => (value === true ? 'true' : value), z.literal('true').optional())
})

const logger = loggerService.withContext('McpLitePage')

type ImportMethod = 'json' | 'dxt' | 'mcpb'
type McpServerFilter = 'all' | 'enabled' | 'disabled' | 'stdio' | 'sse' | 'streamableHttp' | 'builtin'

const FILTER_OPTIONS: { value: McpServerFilter; labelKey?: string; label?: string }[] = [
  { value: 'all', labelKey: 'models.all' },
  { value: 'enabled', labelKey: 'common.enabled' },
  { value: 'disabled', labelKey: 'common.disabled' },
  { value: 'stdio', label: 'STDIO' },
  { value: 'sse', label: 'SSE' },
  { value: 'streamableHttp', labelKey: 'settings.mcp.types.streamableHttp' },
  { value: 'builtin', labelKey: 'settings.mcp.builtinServers' }
]

/**
 * Default export for the index route (`/settings/mcp`).
 *
 * Mount directly:
 *   `export const Route = createFileRoute('/settings/mcp/')({ component: McpLitePage })`
 */
export function McpLiteListPage() {
  return <McpLiteBridgeScope fallbackServerId={undefined} mode="list" />
}

export default McpLiteListPage

export const McpLitePage = McpLiteListPage

/**
 * Detail component for `/settings/mcp/$serverId` (or `/settings/mcp/settings/$serverId`).
 *
 * `serverId` is resolved from (in priority order):
 * 1. `serverId` prop, when supplied: `<McpLiteServerDetail serverId={params.serverId} />`
 * 2. Route params via `useParams({ strict: false })` (`params.serverId` or `params._splat`)
 * 3. Host pathname (`/settings/mcp/<id>` or `/settings/mcp/settings/<id>`)
 */
export function McpLiteServerDetail({
  serverId
}: {
  serverId?: string
} = {}) {
  return <McpLiteBridgeScope fallbackServerId={serverId} mode="detail" />
}

/**
 * Route-ready detail component that needs no wrapper props:
 * `export const Route = createFileRoute('/settings/mcp/$serverId')({ component: McpLiteServerDetailPage })`
 */
export function McpLiteServerDetailPage() {
  return <McpLiteServerDetail />
}

/** Passthrough `<Outlet />` component for the `/settings/mcp` parent layout route. */
export function McpLiteLayout() {
  return <Outlet />
}

function McpLiteBridgeScope({
  fallbackServerId,
  mode
}: {
  fallbackServerId?: string
  mode: 'list' | 'detail'
}) {
  const params = useParams({ strict: false }) as { serverId?: string; _splat?: string; ['*']?: string }
  const hostPathname = useRouterState({ select: (s) => s.location.pathname })

  const resolvedServerId = resolveDetailServerId({
    explicitServerId: fallbackServerId,
    routeParams: params,
    pathname: hostPathname
  })

  const initialServerId = mode === 'detail' ? resolvedServerId : undefined

  const handleRenderDetail = useCallback((serverId?: string) => {
    return <McpSettings key={serverId ?? 'none'} serverId={serverId} />
  }, [])

  const handleRenderList = useCallback(() => <McpLiteServersContent />, [])

  return (
    <McpBridgeRouterScope
      initialServerId={initialServerId}
      hostPathname={hostPathname}
      renderList={handleRenderList}
      renderDetail={handleRenderDetail}
    />
  )
}

export const McpLiteServersContent: FC = () => {
  const { mcpServers, addMcpServer, importMcpServers, reorderMcpServers, refetch } = useMcpServers()
  const { t } = useTranslation()
  const search = useSearch({ strict: false }) as { protocolInstallRequestId?: string }
  const [isAddModalVisible, setIsAddModalVisible] = useState(false)
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false)
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false)
  const [modalType, setModalType] = useState<ImportMethod>('json')
  const [filter, setFilter] = useState<McpServerFilter>('all')
  const [protocolInstallQueue, setProtocolInstallQueue] = useState<ProtocolMcpInstallRequest[]>([])
  const protocolInstallQueueRef = useRef<ProtocolMcpInstallRequest[]>([])
  const pendingAutoEnableServerIdRef = useRef<string | null>(null)
  const protocolInstallRequest = protocolInstallQueue[0]
  const [displayedProtocolRequestId, setDisplayedProtocolRequestId] = useState<string | null>(null)
  const displayedProtocolRequest = protocolInstallQueue.find(
    (request) => request.requestId === displayedProtocolRequestId
  )
  const protocolDialog = useExitPresence(displayedProtocolRequest ?? null)

  const [searchText, setSearchText] = useState('')
  const deferredSearchText = useDeferredValue(searchText)

  const updateProtocolInstallQueue = useCallback(
    (update: (queue: ProtocolMcpInstallRequest[]) => ProtocolMcpInstallRequest[]) => {
      const nextQueue = update(protocolInstallQueueRef.current)
      protocolInstallQueueRef.current = nextQueue
      setProtocolInstallQueue(nextQueue)
      return nextQueue
    },
    []
  )

  useEffect(() => {
    void ipcApi.request('mcp.protocol_install.list_pending').then(
      (requests) => updateProtocolInstallQueue(() => requests),
      (error) => logger.error('Failed to list MCP protocol install requests', error as Error)
    )
  }, [search.protocolInstallRequestId, updateProtocolInstallQueue])

  const removeProtocolInstallRequest = useCallback(
    (requestId: string) => {
      return updateProtocolInstallQueue((queue) => queue.filter((request) => request.requestId !== requestId))
    },
    [updateProtocolInstallQueue]
  )

  // Navigate via bridge router context (`useNavigate` below resolves to bridge router inside
  // `McpBridgeRouterScope`). Use `to: '/settings/mcp/$serverId'` which matches bridge's detail route
  // directly AND is rewritten cleanly by bridge's target resolver.
  const navigate = useNavigate()

  const openServerDetail = useCallback(
    (serverId: string, options?: { autoEnable?: boolean }) => {
      void navigate({
        href: mcpDetailHref(serverId, {
          search: options?.autoEnable ? { autoEnable: 'true' } : undefined
        })
      } as Parameters<typeof navigate>[0])
    },
    [navigate]
  )

  const openProtocolServer = useCallback(
    (serverId: string) => {
      openServerDetail(serverId, { autoEnable: true })
    },
    [openServerDetail]
  )

  useEffect(() => {
    if (protocolDialog.isPresent) return
    setDisplayedProtocolRequestId(protocolInstallRequest?.requestId ?? null)
    if (protocolInstallRequest || !pendingAutoEnableServerIdRef.current) return
    const serverId = pendingAutoEnableServerIdRef.current
    pendingAutoEnableServerIdRef.current = null
    openProtocolServer(serverId)
  }, [openProtocolServer, protocolDialog.isPresent, protocolInstallRequest])

  const handleProtocolInstallClose = useCallback(async () => {
    if (!displayedProtocolRequest) return

    try {
      await ipcApi.request('mcp.protocol_install.cancel', { requestId: displayedProtocolRequest.requestId })
    } catch (error) {
      logger.error('Failed to cancel MCP protocol install request', error as Error)
      return
    }

    removeProtocolInstallRequest(displayedProtocolRequest.requestId)
  }, [displayedProtocolRequest, removeProtocolInstallRequest])

  const filteredMcpServers = useMemo(() => {
    const keywords = deferredSearchText.toLowerCase().split(/\s+/).filter(Boolean)

    return mcpServers.filter((server) => {
      if (isBrowserMcpServer(server)) return false
      if (filter === 'enabled' && !server.isActive) return false
      if (filter === 'disabled' && server.isActive) return false
      if (filter === 'stdio' && server.type !== 'stdio') return false
      if (filter === 'sse' && server.type !== 'sse') return false
      if (filter === 'streamableHttp' && server.type !== 'streamableHttp') return false
      if (filter === 'builtin' && server.installSource !== 'builtin') return false

      if (keywords.length === 0) return true

      const searchTarget = `${server.name} ${server.description} ${server.tags?.join(' ')} ${server.provider ?? ''}`
      return matchKeywordsInString(keywords, searchTarget)
    })
  }, [deferredSearchText, filter, mcpServers])

  const { primaryServers, pluginServers } = useMemo(() => {
    const primary: McpServer[] = []
    const plugins: McpServer[] = []
    for (const server of filteredMcpServers) {
      if (server.sourcePluginId) plugins.push(server)
      else primary.push(server)
    }
    return { primaryServers: primary, pluginServers: plugins }
  }, [filteredMcpServers])

  const { onSortEnd } = useDndReorder({
    originalList: mcpServers,
    filteredList: primaryServers,
    onUpdate: reorderMcpServers,
    itemKey: 'id'
  })

  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const savedScroll = sessionStorage.getItem('mcp-lite-list-scroll')
    if (savedScroll && scrollRef.current) {
      scrollRef.current.scrollTop = Number(savedScroll)
    }

    const handleScroll = () => {
      if (scrollRef.current) {
        sessionStorage.setItem('mcp-lite-list-scroll', String(scrollRef.current.scrollTop))
      }
    }

    const container = scrollRef.current
    container?.addEventListener('scroll', handleScroll)
    return () => container?.removeEventListener('scroll', handleScroll)
  }, [])

  const handleQuickCreate = useCallback(
    async (dto: CreateMcpServerDto) => {
      const newServer = await addMcpServer(dto)
      openServerDetail(newServer.id)
      toast.success(t('settings.mcp.addSuccess'))
    },
    [addMcpServer, openServerDetail, t]
  )

  const handleAddServerSuccess = useCallback(
    async (dtos: CreateMcpServerDto[]): Promise<McpServer[]> => {
      const created = await importMcpServers(dtos)
      setIsAddModalVisible(false)
      toast.success(t('settings.mcp.addSuccess'))
      return created
    },
    [importMcpServers, t]
  )

  const handleProtocolInstall = useCallback(async () => {
    if (!displayedProtocolRequest) return

    let createdServers: McpServer[]
    try {
      createdServers = await ipcApi.request('mcp.protocol_install.install', {
        requestId: displayedProtocolRequest.requestId
      })
    } catch (error) {
      logger.error('Failed to install MCP servers from protocol', error as Error)
      toast.error(t('settings.mcp.addError'))
      return
    }

    const lastCreatedServer = createdServers.at(-1)
    if (!lastCreatedServer) return

    void refetch().catch((error) =>
      logger.error('Failed to refresh MCP servers after protocol install', error as Error)
    )
    pendingAutoEnableServerIdRef.current = lastCreatedServer.id
    removeProtocolInstallRequest(displayedProtocolRequest.requestId)
    toast.success(t('settings.mcp.addSuccess'))
  }, [displayedProtocolRequest, refetch, removeProtocolInstallRequest, t])

  const handleManualAdd = useCallback(() => {
    setIsAddMenuOpen(false)
    setIsQuickCreateOpen(true)
  }, [])

  const handleImport = useCallback((importMethod: ImportMethod) => {
    setIsAddMenuOpen(false)
    setModalType(importMethod)
    setIsAddModalVisible(true)
  }, [])

  const handleExport = useCallback(async () => {
    setIsAddMenuOpen(false)
    if (exporting) return
    setExporting(true)
    try {
      const content = serializeMcpServersForExport(mcpServers)
      await window.api.file.save('mcp-servers.json', new TextEncoder().encode(content), {
        filters: [{ name: t('assistants.presets.import.file_filter'), extensions: ['json'] }]
      })
    } catch {
      toast.error(t('settings.mcp.exportFailed'))
    } finally {
      setExporting(false)
    }
  }, [exporting, mcpServers, t])

  return (
    <SettingsContentBody
      width="wide"
      className="min-h-0 flex-1 overflow-hidden"
      innerClassName="flex min-h-0 flex-1 flex-col">
      <SettingsPageHeader
        title={t('settings.mcp.shortTitle')}
        help={t('settings.mcp.subtitle')}
        className="mb-0"
        actionLayout="toolbar"
        action={
          <>
            <EnvironmentDependencies mini />
            <DropdownMenu open={isFilterMenuOpen} onOpenChange={setIsFilterMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={t('settings.mcp.filter.label')}
                  className={cn('size-8', filter === 'all' ? 'text-muted-foreground' : 'text-primary')}>
                  <Filter className="size-3.25" aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-36">
                <DropdownMenuRadioGroup
                  value={filter}
                  onValueChange={(value) => {
                    setFilter(value as McpServerFilter)
                    setIsFilterMenuOpen(false)
                  }}>
                  {FILTER_OPTIONS.map((option) => (
                    <DropdownMenuRadioItem key={option.value} value={option.value}>
                      {option.label ?? t(option.labelKey!)}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <CollapsibleSearchBar
              onSearch={setSearchText}
              value={searchText}
              placeholder={t('common.search')}
              label={t('settings.mcp.search.tooltip')}
              variant="settings"
            />
            <DropdownMenu open={isAddMenuOpen} onOpenChange={setIsAddMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="default" size="sm" className="h-8">
                  <Plus size={12} className="lucide-custom" />
                  <span>{t('common.add')}</span>
                  <ChevronDown size={12} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-40">
                <DropdownMenuItem onSelect={handleManualAdd}>{t('settings.mcp.addServer.create')}</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleImport('json')}>
                  {t('settings.mcp.addServer.importFrom.json')}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleImport('dxt')}>
                  {t('settings.mcp.addServer.importFrom.dxt')}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => handleImport('mcpb')}>
                  {t('settings.mcp.addServer.importFrom.mcpb')}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => void handleExport()}
                  disabled={exporting || !mcpServers.some(isExportableMcpServer)}>
                  {t('settings.mcp.exportAsJson')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />
      <div className="shrink-0 px-4">
        <SettingDivider className={settingsFlatDividerClassName} />
      </div>
      <ScrollArea
        viewportProps={{ ref: scrollRef }}
        className="-mt-[3px] min-h-0 flex-1"
        contentProps={{ className: 'pt-[3px]' }}>
        {filteredMcpServers.length === 0 ? (
          <SettingGroup variant="plain" className={cn(settingsFlatGroupClassName, 'mt-0')}>
            <EmptyState
              compact
              description={mcpServers.length === 0 ? t('settings.mcp.noServers') : t('common.no_results')}
              className="py-12"
            />
          </SettingGroup>
        ) : (
          <>
            {primaryServers.length > 0 && (
              <SettingGroup variant="plain" className={cn(settingsFlatGroupClassName, 'mt-0')}>
                <Sortable
                  items={primaryServers}
                  itemKey="id"
                  onSortEnd={onSortEnd}
                  layout="list"
                  horizontal={false}
                  listStyle={{ gap: 0 }}
                  itemStyle={{ transition: 'none', borderRadius: 'var(--radius-md)' }}
                  gap={0}
                  restrictions={{ scrollableAncestor: true }}
                  useDragOverlay
                  showGhost
                  renderItem={(server) => (
                    <McpServerCard server={server} onEdit={() => openServerDetail(server.id)} />
                  )}
                />
              </SettingGroup>
            )}
            {pluginServers.length > 0 && (
              <SettingGroup
                variant="plain"
                className={cn(settingsFlatGroupClassName, primaryServers.length > 0 ? 'mt-6' : 'mt-0')}>
                <SettingTitle>{t('extensions.from_plugins_section')}</SettingTitle>
                <SettingDivider className={settingsFlatDividerClassName} />
                {pluginServers.map((server) => (
                  <McpServerCard
                    key={server.id}
                    server={server}
                    onEdit={() => openServerDetail(server.id)}
                  />
                ))}
              </SettingGroup>
            )}
          </>
        )}
      </ScrollArea>

      <QuickCreateMcpServerDialog
        open={isQuickCreateOpen}
        onOpenChange={setIsQuickCreateOpen}
        onCreate={handleQuickCreate}
      />

      <AddMcpServerModal
        visible={isAddModalVisible}
        onClose={() => setIsAddModalVisible(false)}
        onSuccess={handleAddServerSuccess}
        initialImportMethod={modalType}
      />

      {protocolDialog.value && (
        <McpProtocolInstallDialog
          key={protocolDialog.value.requestId}
          open={displayedProtocolRequest !== undefined}
          servers={protocolDialog.value.servers}
          onClose={handleProtocolInstallClose}
          onInstall={handleProtocolInstall}
        />
      )}
    </SettingsContentBody>
  )
}
