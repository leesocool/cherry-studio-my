import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { FileText, FolderCog, FolderInput, Import } from 'lucide-react'
import type { ReactNode } from 'react'
import { type FC, lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'

import { MenuDivider, RowFlex } from '@cherrystudio/ui'
import { SettingsContentColumn } from '@renderer/components/SettingsPrimitives'
import { useTheme } from '@renderer/hooks/useTheme'
import {
  settingsSubmenuDividerClassName,
  settingsSubmenuSectionTitleClassName
} from '@renderer/pages/settings/settingsStyles'
import type { AppRouter } from '@renderer/types/router'

import { SettingsSubmenu, SettingsSubmenuItem } from '../SettingsSubmenu'
import BasicDataSettings from './BasicDataSettings'
import { DATA_PANEL_KEYS, type DataPanelKey, DEFAULT_DATA_PANEL } from './dataPanels'

const dataRouteApi = getRouteApi('/settings/data')

const ExportMenuOptions = lazy(() => import('./ExportMenuSettings'))
const LocalBackupSettings = lazy(() => import('./LocalBackupSettings'))
const MarkdownExportSettings = lazy(() => import('./MarkdownExportSettings'))
const ImportMenuOptions = lazy(() => import('./ImportMenuSettings'))

type DataMenuItem =
  | { key: DataPanelKey; title: string; icon: ReactNode; isDivider?: undefined }
  | { key: string; isDivider: true; text: string; title?: undefined; icon?: undefined }

const DataSettings: FC = () => {
  const { t } = useTranslation()
  const { theme } = useTheme()
  const navigate = useNavigate()
  const search = dataRouteApi.useSearch<AppRouter>()
  const rawPanel = typeof search.panel === 'string' ? search.panel : undefined
  const panelParam = rawPanel && (DATA_PANEL_KEYS as readonly string[]).includes(rawPanel) ? rawPanel : undefined
  const menu = panelParam ?? DEFAULT_DATA_PANEL

  const menuItems: DataMenuItem[] = [
    { key: 'data', title: t('settings.data.data.title'), icon: <FolderCog size={16} /> },
    { key: 'local_backup', title: t('settings.data.local.title'), icon: <FolderCog size={16} /> },
    { key: 'divider_2', isDivider: true, text: t('settings.data.divider.import_settings') },
    { key: 'import_settings', title: t('settings.data.import_settings.title'), icon: <Import size={16} /> },
    { key: 'divider_3', isDivider: true, text: t('settings.data.divider.export_settings') },
    { key: 'export_menu', title: t('settings.data.export_menu.title'), icon: <FolderInput size={16} /> },
    { key: 'markdown_export', title: t('settings.data.markdown_export.title'), icon: <FileText size={16} /> }
  ]

  return (
    <RowFlex className="flex-1">
      <SettingsSubmenu label={t('settings.data.title')}>
        {menuItems.map((item, index) =>
          item.isDivider ? (
            <div key={item.key}>
              {index > 0 && <MenuDivider className={settingsSubmenuDividerClassName} />}
              <div className={settingsSubmenuSectionTitleClassName}>{item.text}</div>
            </div>
          ) : (
            <SettingsSubmenuItem
              key={item.key}
              label={item.title}
              active={menu === item.key}
              onClick={() => void navigate({ to: '/settings/data', search: { panel: item.key }, replace: true })}
              icon={item.icon}
            />
          )
        )}
      </SettingsSubmenu>
      <SettingsContentColumn theme={theme}>
        {menu === 'data' ? (
          <BasicDataSettings />
        ) : (
          <Suspense fallback={null}>
            {menu === 'import_settings' && <ImportMenuOptions />}
            {menu === 'export_menu' && <ExportMenuOptions />}
            {menu === 'markdown_export' && <MarkdownExportSettings />}
            {menu === 'local_backup' && <LocalBackupSettings />}
          </Suspense>
        )}
      </SettingsContentColumn>
    </RowFlex>
  )
}

export default DataSettings
