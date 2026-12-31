import { useCallback, useMemo } from 'react'

import { cacheService } from '@data/CacheService'
import { useCache, useSharedCacheValue } from '@data/hooks/useCache'
import { openExternalWebsite } from '@renderer/services/website'
import { DefaultSharedCache } from '@shared/data/cache/cacheSchemas'
import type { CacheAppUpdateState } from '@shared/data/cache/cacheValueTypes'

/**
 * Lite edition has no auto-updater: manual checks open the GitHub Releases page in
 * the system browser so the user downloads and runs the installer themselves.
 */
export const useAppUpdateState = (_showDownloadedUpdate?: unknown) => {
  const [intent, setIntent] = useCache('app.dist.update_state')
  const status = useSharedCacheValue('app.dist.update_status') ?? DefaultSharedCache['app.dist.update_status']
  const appUpdateState = useMemo(() => ({ ...status, ...intent }), [status, intent])

  const updateAppUpdateState = useCallback(
    (state: Partial<CacheAppUpdateState>) => {
      const { manualCheck, ignore, ...statusPatch } = state
      if (manualCheck !== undefined || ignore !== undefined) {
        setIntent((previous) => ({
          manualCheck: manualCheck ?? previous.manualCheck,
          ignore: ignore ?? previous.ignore
        }))
      }
      if (Object.keys(statusPatch).length > 0) {
        const previous =
          cacheService.getShared('app.dist.update_status') ?? DefaultSharedCache['app.dist.update_status']
        cacheService.setShared('app.dist.update_status', {
          ...previous,
          ...statusPatch,
          available: false,
          downloading: false,
          downloaded: false
        })
      }
    },
    [setIntent]
  )

  const checkForUpdate = useCallback(async (): Promise<void> => {
    await openExternalWebsite('https://github.com/leesocool/cherry-studio-my/releases')
  }, [])

  return {
    appUpdateState,
    updateAppUpdateState,
    checkForUpdate
  }
}
