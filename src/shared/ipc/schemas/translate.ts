import * as z from 'zod'

import { type TranslateLangCode } from '@shared/data/preference/preferenceTypes'

import { defineRoute } from '../define'

/**
 * Translate IPC schema — text streaming only (BabelDOC PDF sidecar removed in Lite edition;
 * PDF files in the translate page use local text extraction + normal text translation).
 * Streamed chunks/done/error ride the shared `ai.stream_*` events keyed by `streamId`.
 */
export const translateRequestSchemas = {
  'translate.open': defineRoute({
    input: z.object({
      streamId: z.string(),
      text: z.string(),
      targetLangCode: z.custom<TranslateLangCode>()
    }),
    output: z.object({ streamId: z.string() })
  })
}

export type TranslateEventSchemas = Record<string, never>
