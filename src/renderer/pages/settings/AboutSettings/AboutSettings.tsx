import { useLocation, useNavigate, useSearch } from '@tanstack/react-router'
import { Download } from 'lucide-react'
import type { FC } from 'react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Badge, Button } from '@cherrystudio/ui'
import AppLogo from '@renderer/assets/images/logo.png'
import { DoctorPopup } from '@renderer/components/doctor'
import LogoAvatar from '@renderer/components/icons/LogoAvatar'
import {
  SettingDivider,
  SettingGroup,
  SettingRow,
  SettingRowTitle,
  SettingsContentColumn,
  SettingsPageHeader
} from '@renderer/components/SettingsPrimitives'
import { useTheme } from '@renderer/hooks/useTheme'
import { ipcApi } from '@renderer/ipc'
import { openExternalWebsite } from '@renderer/services/website'
import { cn } from '@renderer/utils/style'
import { DOCTOR_OPEN_QUERY_PARAM, type DoctorPanel } from '@shared/utils/doctor'

import { settingsFlatDividerClassName, settingsFlatGroupClassName } from '../settingsStyles'

const APP_LOGO_SIZE = 64
const LITE_REPO_URL = 'https://github.com/leesocool/cherry-studio-my'
const LITE_RELEASES_URL = `${LITE_REPO_URL}/releases`

const AboutSettings: FC = () => {
  const [version, setVersion] = useState('')
  const { t } = useTranslation()
  const { theme } = useTheme()
  // Keep native menu / deep-link `?doctor=<panel>` working without rendering any help buttons on this page.
  const location = useLocation()
  const navigate = useNavigate()
  const search: Partial<Record<typeof DOCTOR_OPEN_QUERY_PARAM, DoctorPanel>> = useSearch({ strict: false })
  const consumedDoctorPanelRef = useRef<DoctorPanel | undefined>(undefined)

  useEffect(() => {
    const initialPanel = search[DOCTOR_OPEN_QUERY_PARAM]
    if (!initialPanel) {
      consumedDoctorPanelRef.current = undefined
      return
    }
    if (consumedDoctorPanelRef.current === initialPanel) return
    consumedDoctorPanelRef.current = initialPanel

    void navigate({
      to: location.pathname,
      search: (previous: Record<string, unknown>) => {
        const remaining = { ...previous }
        delete remaining[DOCTOR_OPEN_QUERY_PARAM]
        return remaining
      },
      replace: true
    })
    void DoctorPopup.show({ initialPanel, settingsLayout: true })
  }, [location.pathname, navigate, search])

  useEffect(() => {
    void (async () => {
      const appInfo = await ipcApi.request('app.get_info')
      setVersion(appInfo.version)
    })()
  }, [])

  const onOpenWebsite = (url: string) => {
    void openExternalWebsite(url)
  }

  return (
    <SettingsContentColumn theme={theme}>
      <SettingsPageHeader title={t('settings.about.label')} className="sr-only" />
      <SettingGroup theme={theme} variant="plain" className={cn(settingsFlatGroupClassName, 'mt-0 py-2')}>
        <SettingRow className="gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('settings.about.repository')}
              onClick={() => onOpenWebsite(LITE_REPO_URL)}
              className="size-auto rounded-full p-0">
              <LogoAvatar logo={AppLogo} size={APP_LOGO_SIZE} shape="circle" alt="" />
            </Button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2">
                <span className="text-lg leading-6 font-semibold text-foreground">Cherry Studio Lite</span>
                {version && (
                  <Badge className="rounded-md bg-muted px-1.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                    v{version}
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">精简版（普通对话 / 翻译 / 划词 / MCP），不含自动更新</p>
            </div>
          </div>
        </SettingRow>
      </SettingGroup>

      <SettingGroup theme={theme} variant="plain" className={cn(settingsFlatGroupClassName, 'mt-6')}>
        <SettingRow>
          <SettingRowTitle>下载与安装</SettingRowTitle>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onOpenWebsite(LITE_RELEASES_URL)}
            className="ml-auto shrink-0 gap-1.5">
            <Download className="size-3.5" />
            前往 GitHub Releases 手动下载
          </Button>
        </SettingRow>
        <SettingDivider className={settingsFlatDividerClassName} />
        <SettingRow>
          <p className="text-xs leading-5 text-muted-foreground">
            本版本已禁用自动更新检查与后台下载。需要更新时，请前往 Releases 页面手动下载安装包覆盖安装。
          </p>
        </SettingRow>
      </SettingGroup>
    </SettingsContentColumn>
  )
}

export default AboutSettings
