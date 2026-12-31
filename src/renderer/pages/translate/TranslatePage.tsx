  const isTranslationRunningAlias = 0
import { isEmpty } from 'es-toolkit/compat'
import { CirclePause, History, Languages, SlidersHorizontal } from 'lucide-react'
import type { ClipboardEvent, DragEvent, FC } from 'react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Avatar, AvatarFallback, Button, Tooltip } from '@cherrystudio/ui'
import { useCache } from '@data/hooks/useCache'
import { usePreference } from '@data/hooks/usePreference'
import { loggerService } from '@logger'
import {
  CherryCloudModelSelector as ModelSelector
} from '@renderer/components/cherryCloud/CherryCloudModelSelector'
import { useModelLogo } from '@renderer/components/icons/useModelLogo'
import { type ModelSelectorFilter } from '@renderer/components/ModelSelector'
import { ModelSpeedControl } from '@renderer/components/ModelSpeedControl'
import { Navbar } from '@renderer/components/Navbar'
import TranslateSettings from '@renderer/components/translate/TranslateSettings'
import { useTranslateReasoningEffort } from '@renderer/components/translate/useTranslateReasoningEffort'
import { workspaceToolClassName } from '@renderer/components/workspaceLayoutStyles'
import {
  detectLanguageOrUnknown,
  useDetectLang,
  useTranslate,
  useTranslateHistory
} from '@renderer/hooks/translate'
import { useDrag } from '@renderer/hooks/useDrag'
import { useFiles } from '@renderer/hooks/useFiles'
import { useModels } from '@renderer/hooks/useModel'
import { useProviders } from '@renderer/hooks/useProvider'
import { useSmoothStream } from '@renderer/hooks/useSmoothStream'
import { useTemporaryValue } from '@renderer/hooks/useTemporaryValue'
import { useTimer } from '@renderer/hooks/useTimer'
import { ipcApi } from '@renderer/ipc'
import { toast } from '@renderer/services/toast'
import type { FileMetadata } from '@renderer/types/file'
import { formatErrorMessageWithPrefix } from '@renderer/utils/error'
import { getFileExtension, getFileMetadataByPath, isTextFile, readTextFile } from '@renderer/utils/file'
import { getFilesFromDropEvent, getTextFromDropEvent } from '@renderer/utils/input'
import {
  createInputScrollHandler,
  createOutputScrollHandler,
  determineTargetLanguage,
  UNKNOWN_LANG_CODE
} from '@renderer/utils/translate'
import type { TranslateLangCode } from '@shared/data/preference/preferenceTypes'
import { BUILTIN_LANGUAGE } from '@shared/data/presets/translateLanguages'
import { isUniqueModelId, type Model as SelectorModel, type UniqueModelId } from '@shared/data/types/model'
import type { TranslateHistory } from '@shared/data/types/translate'
import { AbsoluteFilePathSchema } from '@shared/types/file'
import { MB } from '@shared/utils/constants'
import { createFilePathHandle } from '@shared/utils/file'
import { documentExts, textExts } from '@shared/utils/file'
import { isNonChatModel } from '@shared/utils/model'
import { isAgentOnlyProvider } from '@shared/utils/provider'
import { clampSurrogateBoundary } from '@shared/utils/text'

import TranslateHistoryList from './components/TranslateHistory'
import TranslateInputPane from './components/TranslateInputPane'
import TranslateLanguageBar from './components/TranslateLanguageBar'
import TranslateOutputPane from './components/TranslateOutputPane'
import type { TranslationFiles } from './translationFiles'

const logger = loggerService.withContext('TranslatePage')
const PRIORITIZED_PROVIDER_IDS = ['openai', 'anthropic', 'google', 'gemini', 'openrouter']
const TRANSLATION_RESULT_TITLE_MAX_LENGTH = 80

const getModelInitial = (model: SelectorModel) => model.name.trim().charAt(0) || 'M'

const getTitleFromTranslationResult = (translationResult: string) => {
  const firstLine = translationResult.trim().split(/\r?\n/, 1)[0]
  return firstLine.slice(0, clampSurrogateBoundary(firstLine, TRANSLATION_RESULT_TITLE_MAX_LENGTH))
}

const TranslatePage: FC = () => {
  const { t } = useTranslation()
  const [translateModelId, setTranslateModelId] = usePreference('feature.translate.model_id')
  const { models } = useModels({ enabled: true })
  const { providers: enabledProviders } = useProviders({ enabled: true })
  const enabledProviderIds = useMemo(
    () => new Set(enabledProviders.filter((provider) => !isAgentOnlyProvider(provider)).map((provider) => provider.id)),
    [enabledProviders]
  )
  const detectLanguage = useDetectLang()
  const { add: addHistory, update: updateHistory } = useTranslateHistory({
    update: { showErrorToast: false, rethrowError: false }
  })
  const { onSelectFile, selecting, clearFiles } = useFiles({ extensions: [...textExts, ...documentExts.filter((ext) => ext !== '.pdf')] })
  const { setTimeoutTimer } = useTimer()
  const [sourceLanguage, setSourceLanguage] = usePreference('feature.translate.page.source_language')
  const [targetLanguage, setTargetLanguage] = usePreference('feature.translate.page.target_language')
  const [autoCopy] = usePreference('feature.translate.page.auto_copy')
  const [bidirectionalPair] = usePreference('feature.translate.page.bidirectional_pair')
  const [isScrollSyncEnabled] = usePreference('feature.translate.page.scroll_sync')
  const [isBidirectional] = usePreference('feature.translate.page.bidirectional_enabled')
  const [enableMarkdown] = usePreference('feature.translate.page.enable_markdown')

  const [translateInput, setTranslateInput] = useCache('translate.input')
  const [cachedOutput, setCachedOutput] = useCache('translate.output')
  const [translateOutput, setTranslateOutput] = useState(cachedOutput)
  const receivedOutput = useRef(cachedOutput)
  const [isDetecting, setIsDetecting] = useCache('translate.detecting')

  const {
    translate: runTranslate,
    isTranslating,
    cancel
  } = useTranslate({
    loggerContext: 'TranslatePage',
    onResponse: (text, isComplete) => {
      receivedOutput.current = text
      if (isComplete) setCachedOutput(text)
      smoothUpdate(text, isComplete)
    }
  })

  // Stop and unmount can interrupt a phrase without a final provider callback.
  useEffect(() => {
    if (!isTranslating) return
    return () => setCachedOutput(receivedOutput.current)
  }, [isTranslating, setCachedOutput])

  const {
    reset: resetOutputStream,
    update: smoothUpdate,
    pending: displayPending
  } = useSmoothStream({
    onUpdate: setTranslateOutput,
    streamDone: !isTranslating,
    initialText: translateOutput,
    unit: 'phrase',
    markdown: enableMarkdown
  })
  const [outputRevision, setOutputRevision] = useState(0)
  const smoothReset = useCallback(
    (text = '') => {
      setOutputRevision((revision) => revision + 1)
      receivedOutput.current = text
      setCachedOutput(text)
      resetOutputStream(text)
    },
    [resetOutputStream, setCachedOutput]
  )
  const [inputCopied, setInputCopied] = useTemporaryValue(false, 2000)
  const [outputCopied, setOutputCopied] = useTemporaryValue(false, 2000)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [detectedLanguage, setDetectedLanguage] = useState<TranslateLangCode | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const isTranslationRunning = isTranslating

  const inputScrollRef = useRef<HTMLDivElement>(null)
  const outputTextRef = useRef<HTMLDivElement>(null)
  const isProgrammaticScroll = useRef(false)
  const textRequestIdRef = useRef(0)

  const selectedModelId = useMemo(
    () => (translateModelId && isUniqueModelId(translateModelId) ? translateModelId : undefined),
    [translateModelId]
  )

  const modelsById = useMemo(() => new Map(models.map((model) => [model.id, model])), [models])
  const candidateModel = selectedModelId ? modelsById.get(selectedModelId) : undefined
  const selectedModel =
    candidateModel && enabledProviderIds.has(candidateModel.providerId) && !isNonChatModel(candidateModel)
      ? candidateModel
      : undefined
  const selectedModelIcon = useModelLogo(selectedModel)

  const safePersist = useCallback(
    async (persistPromise: Promise<unknown>, actionName: string) => {
      try {
        await persistPromise
      } catch (error) {
        logger.error(`Failed to persist ${actionName}`, error as Error)
        toast.error(t('common.save_failed'))
      }
    },
    [t]
  )

  const appendTranslateInput = useCallback(
    (text: string) => {
      if (isEmpty(text)) return
      // Functional update resolves against the latest stored value, so a prior
      // synchronous setTranslateInput(value) is reflected here without a ref.
      setTranslateInput((prev) => prev + text)
    },
    [setTranslateInput]
  )

  const handleInputChange = useCallback(
    (value: string) => {
      setTranslateInput(value)
      if (isEmpty(value)) {
        smoothReset('')
      }
    },
    [setTranslateInput, smoothReset]
  )

  const onCopyInput = useCallback(async () => {
    if (!translateInput) return
    try {
      await navigator.clipboard.writeText(translateInput)
      setInputCopied(true)
    } catch (error) {
      logger.error('Failed to copy source text:', error as Error)
      toast.error(t('common.copy_failed'))
    }
  }, [setInputCopied, t, translateInput])

  const onCopyOutput = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(receivedOutput.current)
      setOutputCopied(true)
    } catch (error) {
      logger.error('Failed to copy text to clipboard:', error as Error)
      toast.error(t('common.copy_failed'))
    }
  }, [setOutputCopied, t])


  const translate = useCallback(
    async (
      rawText: string,
      actualSourceLanguage: TranslateLangCode | null,
      actualTargetLanguage: TranslateLangCode
    ): Promise<TranslateHistory | undefined> => {
      if (isTranslating) return

      smoothReset('')
      const translated = await runTranslate(rawText, actualTargetLanguage)
      if (!translated) {
        return
      }
      toast.success(t('translate.complete'))

      if (autoCopy) {
        setTimeoutTimer(
          'auto-copy',
          async () => {
            try {
              await navigator.clipboard.writeText(translated)
              setOutputCopied(true)
            } catch (error) {
              logger.error('Failed to auto copy translated text', error as Error)
              toast.error(t('translate.error.auto_copy_failed'))
            }
          },
          100
        )
      }

      return addHistory({
        sourceText: rawText,
        targetText: translated,
        sourceLanguage: actualSourceLanguage,
        targetLanguage: actualTargetLanguage
      })
    },
    [addHistory, autoCopy, isTranslating, runTranslate, setOutputCopied, setTimeoutTimer, smoothReset, t]
  )

  // Off the translation critical path: a failed detection or patch just leaves
  // the stored source language unset, so every outcome stays silent.
  //
  // Backfills for different history ids can overlap on this one template-path
  // mutation, which shares `isMutating`/`error` across them (see
  // docs/dev/references/data/data-api-in-renderer.md). Harmless today because
  // nothing here reads that state — revisit if this call site ever does.
  const backfillHistorySourceLanguage = useCallback(
    (historyId: string, rawText: string) => {
      void detectLanguageOrUnknown(rawText, detectLanguage, () => undefined)
        .then((language) => {
          if (language === UNKNOWN_LANG_CODE) return
          return updateHistory(historyId, { sourceLanguage: language })
        })
        .catch(() => undefined)
    },
    [detectLanguage, updateHistory]
  )

  const translateTextContent = useCallback(
    async (rawText: string, allowBidirectional: boolean, isCurrent?: () => boolean): Promise<void> => {
      if (!rawText.trim() || isDetecting || isTranslating) return
      if (!selectedModel) {
        toast.warning(t('translate.settings.model_placeholder'))
        return
      }

      if (allowBidirectional && !isBidirectional) {
        setDetectedLanguage(null)
        const history = await translate(rawText, null, targetLanguage)
        if (history) backfillHistorySourceLanguage(history.id, rawText)
        return
      }

      let actualSourceLanguage = sourceLanguage
      if ((allowBidirectional && isBidirectional) || sourceLanguage === 'auto') {
        setIsDetecting(true)
        try {
          actualSourceLanguage = await detectLanguageOrUnknown(rawText, detectLanguage, (error) => {
            logger.error('Failed to detect language', error as Error)
          })
          if (isCurrent && !isCurrent()) return
          setDetectedLanguage(actualSourceLanguage)
        } finally {
          setIsDetecting(false)
        }
      } else {
        setDetectedLanguage(null)
      }

      const shouldUseBidirectionalTarget =
        allowBidirectional && isBidirectional && actualSourceLanguage !== UNKNOWN_LANG_CODE
      const targetResult = determineTargetLanguage(
        actualSourceLanguage,
        targetLanguage,
        shouldUseBidirectionalTarget,
        bidirectionalPair
      )

      if (!targetResult.success) {
        toast.warning(
          targetResult.errorType === 'same_language' ? t('translate.language.same') : t('translate.language.not_pair')
        )
        return
      }

      await translate(rawText, actualSourceLanguage, targetResult.language)
    },
    [
      backfillHistorySourceLanguage,
      bidirectionalPair,
      detectLanguage,
      isBidirectional,
      isDetecting,
      isTranslating,
      selectedModel,
      setIsDetecting,
      sourceLanguage,
      t,
      targetLanguage,
      translate
    ]
  )

  const onTranslate = useCallback(async () => {
    const requestId = ++textRequestIdRef.current
    await translateTextContent(translateInput, true, () => textRequestIdRef.current === requestId)
  }, [translateInput, translateTextContent])

  const onAbort = useCallback(() => {
    if (isTranslating) cancel()
    else return
    toast.info(t('translate.info.aborted'))
  }, [cancel, isTranslating, t])

  const onHistoryItemClick = useCallback(
    (history: TranslateHistory) => {
      if (history.kind === 'file') {
        toast.info(t('translate.history.file.unavailable'))
        return
      }
      const nextTargetLanguage =
        history.targetLanguage ??
        (targetLanguage === UNKNOWN_LANG_CODE ? BUILTIN_LANGUAGE.enUS.langCode : targetLanguage)
      textRequestIdRef.current += 1
      if (isTranslating) cancel()
      setTranslateInput(history.sourceText)
      smoothReset(history.targetText)
      if (history.sourceLanguage) {
        void safePersist(setSourceLanguage(history.sourceLanguage ?? 'auto'), 'translate source language')
      }
      void safePersist(setTargetLanguage(nextTargetLanguage), 'translate target language')
      setHistoryOpen(false)
    },
    [
      cancel,
      isTranslating,
      safePersist,
      setSourceLanguage,
      setTargetLanguage,
      setTranslateInput,
      smoothReset,
      t,
      targetLanguage
    ]
  )

  const inputScrollHandler = useMemo(
    () => createInputScrollHandler(inputScrollRef, outputTextRef, isProgrammaticScroll, isScrollSyncEnabled),
    [isScrollSyncEnabled]
  )

  const outputScrollHandler = useMemo(
    () => createOutputScrollHandler(outputTextRef, inputScrollRef, isProgrammaticScroll, isScrollSyncEnabled),
    [isScrollSyncEnabled]
  )

  const translateReasoning = useTranslateReasoningEffort()

  const modelSelectorFilter = useCallback<ModelSelectorFilter>(
    (model) => !isNonChatModel(model),
    []
  )

  const handleModelIdSelect = useCallback(
    (modelId: UniqueModelId | undefined) => {
      void safePersist(setTranslateModelId(modelId ?? null), 'translate model id')
    },
    [safePersist, setTranslateModelId]
  )

  const readFile = useCallback(
    async (file: FileMetadata) => {
      const read = async () => {
            const fileExtension = getFileExtension(file.path)
        const isDocument = documentExts.includes(fileExtension) && fileExtension !== '.pdf'
        let isText = false

        if (!isDocument) {
          try {
            isText = await isTextFile(file.path)
          } catch (error) {
            logger.error('Failed to check file type.', error as Error)
            toast.error(formatErrorMessageWithPrefix(error, t('translate.files.error.check_type')))
            return
          }
        }

        if (!isText && !isDocument) {
          toast.error(t('common.file.not_supported', { type: fileExtension }))
          logger.error('Unsupported file type.')
          return
        }

        const maxSize = isDocument ? 20 * MB : 5 * MB
        if (file.size > maxSize) {
          toast.error(t('translate.files.error.too_large') + ` (0 ~ ${maxSize / MB} MB)`)
          return
        }

        try {
          const result = isDocument
            ? await ipcApi.request('file.extract_text', { path: AbsoluteFilePathSchema.parse(file.path) })
            : await readTextFile(file.path, { detectEncoding: true })
          appendTranslateInput(result)
        } catch (error) {
          logger.error('Failed to read file.', error as Error)
          toast.error(formatErrorMessageWithPrefix(error, t('translate.files.error.unknown')))
        }
      }

      const promise = read()
      toast.loading({ title: t('translate.files.reading'), promise })
    },
    [appendTranslateInput, t]
  )

  const processFile = useCallback(
    async (file: FileMetadata) => {
      const ext = getFileExtension(file.path).toLowerCase()
      if (ext === '.pdf') {
        toast.error('PDF translation is not supported in Lite edition. Please translate plain text.')
        return
      }
      await readFile(file)
    },
    [readFile]
  )

  const handleSelectFile = useCallback(async () => {
    if (selecting || isTranslationRunning ) return
    setIsProcessing(true)
    try {
      const [file] = await onSelectFile({ multipleSelections: false })
      if (file) {
        await processFile(file)
      }
    } catch (error) {
      logger.error('Unknown error when selecting file.', error as Error)
      toast.error(formatErrorMessageWithPrefix(error, t('translate.files.error.unknown')))
    } finally {
      clearFiles()
      setIsProcessing(false)
    }
  }, [clearFiles, isTranslationRunning, onSelectFile, processFile, selecting, t])

  const getSingleFile = useCallback(
    (files: FileMetadata[] | FileList): FileMetadata | File | null => {
      if (files.length === 0) return null
      if (files.length > 1) {
        toast.error(t('translate.files.error.multiple'))
        return null
      }
      return files[0]
    },
    [t]
  )

  const { handleDragEnter, handleDragLeave, handleDragOver, handleDrop: preventDrop } = useDrag<HTMLDivElement>()

  const onDrop = useCallback(
    async (e: DragEvent<HTMLDivElement>) => {
      if (isProcessing  || isTranslationRunning) return
      setIsProcessing(true)
      try {
        const data = await getTextFromDropEvent(e).catch((error) => {
          logger.error('getTextFromDropEvent', error as Error)
          toast.error(t('translate.files.error.unknown'))
          return null
        })
        if (data) {
          appendTranslateInput(data)
        }

        const droppedFiles = await getFilesFromDropEvent(e).catch((error) => {
          logger.error('handleDrop:', error as Error)
          toast.error(t('translate.files.error.unknown'))
          return null
        })

        if (droppedFiles) {
          const file = getSingleFile(droppedFiles) as FileMetadata
          if (file) {
            await processFile(file)
          }
        }
      } catch (error) {
        logger.error('Drop processing failed', error as Error)
        toast.error(formatErrorMessageWithPrefix(error, t('translate.files.error.unknown')))
      } finally {
        setIsProcessing(false)
      }
    },
    [appendTranslateInput, getSingleFile, isProcessing, isTranslationRunning, processFile, t]
  )

  const onPaste = useCallback(
    async (event: ClipboardEvent<HTMLTextAreaElement>) => {
      if (isProcessing  || isTranslationRunning) return
      const hasFiles = !!event.clipboardData.files && event.clipboardData.files.length > 0
      if (!hasFiles) return
      setIsProcessing(true)
      try {
        const clipboardText = event.clipboardData.getData('text')
        if (!isEmpty(clipboardText)) {
          return
        }

        event.preventDefault()
        const file = getSingleFile(event.clipboardData.files) as File
        if (!file) return

        const filePath = window.api.file.getPathForFile(file)
        let selectedFile: FileMetadata | null

        if (!filePath) {
          if (!file.type.startsWith('image/')) {
            toast.info(t('common.file.not_supported', { type: getFileExtension(file.name) }))
            return
          }
          const tempFilePath = await window.api.file.createTempFile(file.name)
          const arrayBuffer = await file.arrayBuffer()
          const uint8Array = new Uint8Array(arrayBuffer)
          await window.api.file.write(tempFilePath, uint8Array)
          selectedFile = await getFileMetadataByPath(tempFilePath)
        } else {
          selectedFile = await getFileMetadataByPath(filePath)
        }

        if (!selectedFile) {
          toast.error(t('translate.files.error.unknown'))
          return
        }
        await processFile(selectedFile)
      } catch (error) {
        logger.error('onPaste:', error as Error)
        toast.error(t('chat.input.file_error'))
      } finally {
        setIsProcessing(false)
      }
    },
    [getSingleFile, isProcessing, isTranslationRunning, processFile, t]
  )

  const needsModel = !selectedModel
  const couldTranslate = !isEmpty(translateInput) && !!selectedModel && !isTranslating && !isDetecting && !isProcessing

  return (
    <div
      data-ui="translate.view"
      className="relative flex h-full flex-col overflow-hidden"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={preventDrop}>
      <Navbar />

      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="flex min-h-(--navbar-height) min-w-0 shrink-0 flex-wrap items-center gap-x-2 gap-y-1.5 border-border border-b-[0.5px] px-3 py-1">
          <TranslateLanguageBar
            className="max-w-full min-w-0 flex-wrap gap-2 px-0 py-0 lg:px-0"
            sourceLanguage={sourceLanguage}
            onSourceChange={(language) => void safePersist(setSourceLanguage(language), 'translate source language')}
            targetLanguage={targetLanguage}
            onTargetChange={(language) => void safePersist(setTargetLanguage(language), 'translate target language')}
            detectedLanguage={detectedLanguage}
            isBidirectional={isBidirectional}
            showSourceControls
            bidirectionalPair={bidirectionalPair}
          />
          {isTranslationRunning ? (
            <Button type="button" variant="secondary" onClick={onAbort}>
              <CirclePause size={14} className="lucide-custom" />
              <span>{t('common.stop')}</span>
            </Button>
          ) : (
            <Tooltip
              content={needsModel ? t('translate.settings.model_placeholder') : undefined}
              placement="bottom"
              asChild>
              <span className="inline-flex">
                <Button
                  type="button"
                  variant="emphasis"
                  onClick={onTranslate}
                  disabled={!couldTranslate}
                  className="disabled:bg-muted disabled:text-foreground-disabled disabled:opacity-100 dark:disabled:bg-muted dark:disabled:text-foreground-disabled">
                  <Languages size={14} className="lucide-custom" />
                  <span>{t('translate.button.translate')}</span>
                </Button>
              </span>
            </Tooltip>
          )}
          <div className="ml-auto flex items-center gap-1">
            <ModelSelector
              multiple={false}
              selectionType="id"
              value={selectedModel?.id}
              onSelect={handleModelIdSelect}
              filter={modelSelectorFilter}
              forUtilityTask
              showTagFilter={false}
              showPinnedModels
              prioritizedProviderIds={PRIORITIZED_PROVIDER_IDS}
              align="end"
              trigger={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={selectedModel?.name ?? t('translate.settings.model_placeholder')}
                  title={selectedModel?.name ?? t('translate.settings.model_placeholder')}
                  className="size-8 rounded-full p-0 shadow-none hover:bg-accent">
                  {selectedModel ? (
                    selectedModelIcon ? (
                      <span className="flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full">
                        <selectedModelIcon.Avatar size={24} />
                      </span>
                    ) : (
                      <Avatar className="size-6 rounded-full">
                        <AvatarFallback className="text-[11px]">{getModelInitial(selectedModel)}</AvatarFallback>
                      </Avatar>
                    )
                  ) : (
                    <Avatar className="size-6 rounded-full">
                      <AvatarFallback className="text-[11px]">M</AvatarFallback>
                    </Avatar>
                  )}
                </Button>
              }
            />
            {selectedModel && translateReasoning.supportsReasoning && translateReasoning.model && (
              <ModelSpeedControl
                side="bottom"
                model={translateReasoning.model}
                reasoningEffort={translateReasoning.effort}
                onReasoningEffortChange={translateReasoning.selectEffort}
              />
            )}
            <Button
              variant="ghost"
              size="icon-navbar"
              className={workspaceToolClassName}
              onClick={() =>
                setHistoryOpen((open) => {
                  const next = !open
                  if (next) setSettingsOpen(false)
                  return next
                })
              }
              aria-label={t('translate.history.title')}
              aria-pressed={historyOpen}>
              <History size={14} />
            </Button>
            <Button
              variant="ghost"
              size="icon-navbar"
              className={workspaceToolClassName}
              onClick={() =>
                setSettingsOpen((open) => {
                  const next = !open
                  if (next) setHistoryOpen(false)
                  return next
                })
              }
              aria-label={t('translate.settings.title')}
              aria-pressed={settingsOpen}>
              <SlidersHorizontal size={14} />
            </Button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-1">
            <section className="flex min-h-0 min-w-0 flex-col">
              <TranslateInputPane
                ref={inputScrollRef}
                text={translateInput}
                onTextChange={handleInputChange}
                onKeyDown={(event) => {
                  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                    event.preventDefault()
                    void onTranslate()
                  }
                }}
                onScroll={inputScrollHandler}
                onPaste={onPaste}
                onDrop={onDrop}
                onSelectFile={handleSelectFile}
                copied={inputCopied}
                onCopy={onCopyInput}
                disabled={isTranslating || isDetecting || isProcessing }
                selecting={selecting}
              />
            </section>
            <section className="flex min-h-0 min-w-0 flex-col border-border border-l-[0.5px]">
              <TranslateOutputPane
                scrollGuard={isProgrammaticScroll}
                key={outputRevision}
                ref={outputTextRef}
                translatedContent={translateOutput}
                enableMarkdown={enableMarkdown}
                translating={displayPending || isTranslating || isDetecting}
                copied={outputCopied}
                onCopy={onCopyOutput}
                onScroll={outputScrollHandler}
              />
            </section>
          </div>
        <TranslateHistoryList
          isOpen={historyOpen}
          onClose={() => setHistoryOpen(false)}
          onHistoryItemClick={onHistoryItemClick}
        />
        <TranslateSettings visible={settingsOpen} onClose={() => setSettingsOpen(false)} />
      </div>
    </div>
  )
}

export default TranslatePage
