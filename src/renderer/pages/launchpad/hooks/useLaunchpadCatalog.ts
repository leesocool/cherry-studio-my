import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { usePreference } from '@data/hooks/usePreference'
import { getSidebarIconLabelKey } from '@renderer/i18n/label'
import { LAUNCHPAD_APP_ICONS } from '@renderer/utils/launchpadApps'
import { getSidebarMenuPath } from '@renderer/utils/sidebar'

import { useLaunchpadAppOrder } from './useLaunchpadAppOrder'

export function useLaunchpadCatalog() {
  const { t } = useTranslation()
  const [provider] = usePreference('feature.paintings.default_provider')
  const { orderedAppIds, reorderApps } = useLaunchpadAppOrder()
  const apps = useMemo(
    () =>
      orderedAppIds.flatMap((id) => {
        if (id === 'mini_app') return []
        const url = getSidebarMenuPath(id, provider)
        return url
          ? [
              {
                id,
                url,
                label: t(id === 'api_gateway' ? 'launchpad.api_gateway' : getSidebarIconLabelKey(id)),
                iconSrc: LAUNCHPAD_APP_ICONS[id]
              }
            ]
          : []
      }),
    [orderedAppIds, provider, t]
  )
  return { apps, reorderApps }
}
