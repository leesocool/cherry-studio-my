import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, PageHeader, ScrollArea } from '@cherrystudio/ui'
import { ReleaseNotes } from '@renderer/components/ReleaseNotes'
import { ipcApi } from '@renderer/ipc'
import { localizeReleaseNotes, mergeReleaseNotes } from '@shared/utils/releaseNotes'

export default function ReleaseNotesPage() {
  const { t, i18n } = useTranslation()
  const language = i18n.resolvedLanguage ?? i18n.language
  const [version, setVersion] = useState('')
  useEffect(() => {
    void ipcApi.request('app.get_info').then((info) => setVersion(info.version))
  }, [])

  const bundledReleases = useMemo(
    () =>
      version
        ? mergeReleaseNotes(
            { releaseNotes: __APP_RELEASE_NOTES__, version },
            __APP_RELEASE_HISTORY__
          )
        : [],
    [version]
  )
  const [expandedVersions, setExpandedVersions] = useState<string[]>([])

  useEffect(() => {
    if (version) setExpandedVersions([version])
  }, [version])

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader
        bordered
        className="my-0 h-10.5"
        title={t('settings.about.releases.title')}
        action={<span className="text-foreground-tertiary text-xs">v{version}</span>}
      />
      <ScrollArea viewportProps={{ className: 'overflow-x-hidden' }} className="min-h-0 flex-1">
        <main className="mx-auto w-full min-w-0 max-w-3xl px-6 py-6">
          <Accordion type="multiple" value={expandedVersions} onValueChange={setExpandedVersions} className="min-w-0">
            {bundledReleases.map(({ releaseNotes, version: v }) => (
              <AccordionItem key={v} value={v} className="min-w-0 border-border-subtle first:border-t-0">
                <AccordionTrigger className="min-w-0 py-3 focus-visible:bg-transparent focus-visible:[&>span]:underline focus-visible:[&>span]:underline-offset-4">
                  <span className="min-w-0 [overflow-wrap:anywhere]">v{v}</span>
                </AccordionTrigger>
                <AccordionContent className="min-w-0 overflow-hidden pb-5">
                  <ReleaseNotes
                    className="min-w-0 max-w-full break-words [overflow-wrap:anywhere]"
                    content={localizeReleaseNotes(releaseNotes, language)}
                  />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </main>
      </ScrollArea>
    </div>
  )
}
