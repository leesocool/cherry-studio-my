import { Globe } from 'lucide-react'
import { type FC, useState } from 'react'

import { Avatar, AvatarFallback, AvatarImage } from '@cherrystudio/ui'
import { AvatarGlyph } from '@renderer/components/Avatar/AssistantAvatarImage'
import { LocalAgentIcon } from '@renderer/components/icons/LocalAgentIcon'
import { PluginPageTabIcon } from '@renderer/components/plugins/PluginIcon'
import { parsePluginPagePathname } from '@renderer/components/plugins/pluginPageRoute'
import { parseAppRouteUrl } from '@renderer/utils/appRouteUrl'
import { cn } from '@renderer/utils/style'
import { TAB_ICON_CLI_PREFIX, TAB_ICON_EMOJI_PREFIX } from '@renderer/utils/tabIcons'
import { isCherryIpAvatar } from '@shared/utils/cherryIpAvatar'

import type { Tab } from '../../hooks/tab'
import { getTabIcon } from './tabIcons'

/**
 * Renders a tab's icon: a per-entity emoji, a CLI avatar, a mini-app logo,
 * an image url, or — when no icon is set — the route's default glyph.
 * Shared by the main tab strip (AppShellTabBar) and the sub-window title bar.
 */
export const TabIcon: FC<{ tab: Tab; size: number; className?: string }> = ({ tab, size, className }) => {
  const [failedIcon, setFailedIcon] = useState<string>()
  const icon = tab.icon && tab.icon === failedIcon ? tab.iconFallback : tab.icon
  if (tab.url === '/app/browser' || tab.url.startsWith('/app/browser?')) {
    return (
      <Avatar className={cn('rounded-[3px]', className)} style={{ width: size, height: size }}>
        <AvatarImage src={tab.icon} alt="" referrerPolicy="no-referrer" />
        <AvatarFallback className="rounded-none bg-transparent">
          <Globe size={size} strokeWidth={1.6} />
        </AvatarFallback>
      </Avatar>
    )
  }
  if (icon?.startsWith(TAB_ICON_CLI_PREFIX)) {
    return (
      <LocalAgentIcon cliId={icon.slice(TAB_ICON_CLI_PREFIX.length) || undefined} size={size} className={className} />
    )
  }
  if (icon) {
    // Per-entity emoji (chat assistant / agent avatar), stored as `emoji:<glyph>`.
    if (icon.startsWith(TAB_ICON_EMOJI_PREFIX)) {
      return (
        <span
          aria-hidden="true"
          className={cn('shrink-0 select-none leading-none', className)}
          style={{ fontSize: size }}>
          {icon.slice(TAB_ICON_EMOJI_PREFIX.length)}
        </span>
      )
    }
    if (isCherryIpAvatar(icon)) return <AvatarGlyph emoji={icon} size={size} className={className} />
    return (
      <img
        src={icon}
        alt=""
        draggable={false}
        className={cn('rounded-[3px] object-cover select-none', className)}
        style={{ width: size, height: size }}
        onError={() => setFailedIcon(icon)}
      />
    )
  }
  const pluginTarget = parsePluginPagePathname(parseAppRouteUrl(tab.url)?.pathname ?? '')
  if (pluginTarget) {
    return (
      <PluginPageTabIcon
        pluginId={pluginTarget.pluginId}
        pageId={pluginTarget.pageId}
        size={size}
        strokeWidth={1.6}
        className={className}
      />
    )
  }
  const Icon = getTabIcon(tab)
  return <Icon size={size} strokeWidth={1.6} className={className} />
}
