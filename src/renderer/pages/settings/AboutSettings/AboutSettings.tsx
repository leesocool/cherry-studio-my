import { useLocation, useNavigate, useSearch } from '@tanstack/react-router'
import {
  ArrowUpRight,
  BookOpen,
  Download,
  Github,
  Globe,
  type LucideIcon,
  MessageSquareText,
  Scale
} from 'lucide-react'
import type { FC } from 'react'
import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Badge, Button } from '@cherrystudio/ui'
import AppLogo from '@renderer/assets/images/logo.png'
import { DoctorPopup } from '@renderer/components/doctor'
import FeedbackDialog from '@renderer/components/feedback/FeedbackDialog'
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
import i18n from '@renderer/i18n/resolver'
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
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const { t } = useTranslation()
  const { theme } = useTheme()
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

      <SettingGroup theme={theme} variant="plain" className={settingsFlatGroupClassName}>
        <SettingRow className="py-2">
          <span className="text-sm font-medium">{t('common.help')}</span>
        </SettingRow>
        <SettingDivider className={settingsFlatDividerClassName} />
        <AboutLinkRow icon={Github} title="开源仓库 (GitHub)" onAction={() => onOpenWebsite(LITE_REPO_URL)} />
        <AboutLinkRow
          icon={BookOpen}
          title={t('docs.title')}
          onAction={() =>
            onOpenWebsite(i18n.language.startsWith('zh') ? 'https://cherryai.com.cn/docs' : 'https://cherryai.com/docs')
          }
        />
        <AboutLinkRow
          icon={Globe}
          title={t('settings.about.website.title')}
          onAction={() =>
            onOpenWebsite(i18n.language.startsWith('zh') ? 'https://cherryai.com.cn' : 'https://cherryai.com')
          }
        />
        <AboutActionRow
          icon={Scale}
          title={t('settings.about.feedback.diagnostics.title')}
          actionLabel={t('settings.doctor.title')}
          onAction={() => void DoctorPopup.show({ initialPanel: 'checks', settingsLayout: true })}
        />
        <AboutActionRow
          icon={MessageSquareText}
          title={t('settings.about.feedback.title')}
          actionLabel={t('settings.about.feedback.button')}
          onAction={() => setFeedbackOpen(true)}
        />
      </SettingGroup>

      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} settingsLayout />
    </SettingsContentColumn>
  )
}

function AboutLinkRow({
  icon: Icon,
  onAction,
  title
}: {
  icon: LucideIcon
  internal?: boolean
  onAction: () => void | Promise<void>
  title: string
}) {
  return (
    <>
      <Button
        variant="ghost"
        className="min-h-8 w-full cursor-pointer justify-between gap-3 px-0 text-start whitespace-normal hover:bg-transparent focus-visible:bg-transparent"
        onClick={() => void onAction()}>
        <span className="flex min-w-0 items-center gap-2.5 text-[13.5px] leading-5">
          <Icon aria-hidden="true" className="lucide-custom size-4 text-muted-foreground" />
          {title}
        </span>
        <ArrowUpRight aria-hidden="true" className="lucide-custom size-4 text-muted-foreground" />
      </Button>
      <SettingDivider className={settingsFlatDividerClassName} />
    </>
  )
}

function AboutActionRow({
  actionLabel,
  icon: Icon,
  onAction,
  title
}: {
  actionLabel: string
  icon: LucideIcon
  onAction: () => void | Promise<void>
  title: string
}) {
  const titleId = useId()
  return (
    <>
      <SettingRow>
        <SettingRowTitle id={titleId} className="gap-2.5">
          <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
          {title}
        </SettingRowTitle>
        <Button size="sm" variant="outline" onClick={onAction} className="ml-auto shrink-0">
          {actionLabel}
        </Button>
      </SettingRow>
      <SettingDivider className={settingsFlatDividerClassName} />
    </>
  )
}

export default AboutSettings
