import type { FetchFunction } from '@ai-sdk/provider-utils'

import { t } from '@main/i18n'
import { createPaintingGenerateError } from '@shared/ai/paintingGenerateError'

import { MAX_IMAGE_EDIT_INPUT_PIXELS } from './normalizeImageEditInputs'

export const GOOGLE_INLINE_REQUEST_MAX_BYTES = 20_000_000
const GOOGLE_INLINE_FALLBACK_JPEG_QUALITY = 85

type ImagePart = {
  imageMetadata?: { referenceType?: string }
  inlineData?: { mimeType?: string; data?: unknown }
  fileData?: unknown
}

function failInlineLimit() {
  return createPaintingGenerateError('REMOTE_ERROR', { message: t('paintings.generate_failed') })
}

function parseRequest(body: string): { contents?: Array<{ parts?: ImagePart[] }> } {
  try {
    return JSON.parse(body)
  } catch {
    throw failInlineLimit()
  }
}

export function withMaskedGoogleInlineLimit(next: FetchFunction): FetchFunction {
  return async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase()
    if (
      method !== 'POST' ||
      !/:generateContent(?:$|\?)/.test(url) ||
      typeof init?.body !== 'string' ||
      Buffer.byteLength(init.body, 'utf8') <= GOOGLE_INLINE_REQUEST_MAX_BYTES
    ) {
      return next(input, init)
    }

    const parsed = parseRequest(init.body)
    const base = Array.isArray(parsed?.contents)
      ? parsed.contents
          .flatMap((content) => (Array.isArray(content?.parts) ? content.parts : []))
          .find((part) => part?.imageMetadata?.referenceType === 'BASE_IMAGE')
      : undefined
    const data = base?.inlineData?.data
    if (!base || base.fileData || typeof data !== 'string' || !data) throw failInlineLimit()

    init.signal?.throwIfAborted()
    const bytes = Buffer.from(data, 'base64')
    let output: Buffer
    try {
      const { nativeImage } = await import('electron')
      init.signal?.throwIfAborted()
      const img = nativeImage.createFromBuffer(bytes)
      if (img.isEmpty()) throw failInlineLimit()
      const { width, height } = img.getSize()
      if (!width || !height || width * height > MAX_IMAGE_EDIT_INPUT_PIXELS) throw failInlineLimit()
      const bmp = img.toBitmap()
      const hasAlpha = (() => {
        for (let i = 3; i < bmp.length; i += 4) if (bmp[i] !== 255) return true
        return false
      })()
      let flat = img
      if (hasAlpha) {
        const out = Buffer.alloc(bmp.length)
        for (let i = 0; i < bmp.length; i += 4) {
          const a = bmp[i + 3] / 255
          const inv = 1 - a
          out[i] = Math.round(bmp[i] * a + 255 * inv)
          out[i + 1] = Math.round(bmp[i + 1] * a + 255 * inv)
          out[i + 2] = Math.round(bmp[i + 2] * a + 255 * inv)
          out[i + 3] = 255
        }
        flat = nativeImage.createFromBitmap(out, { width, height })
      }
      output = flat.toJPEG(GOOGLE_INLINE_FALLBACK_JPEG_QUALITY)
    } catch {
      init.signal?.throwIfAborted()
      throw failInlineLimit()
    }
    init.signal?.throwIfAborted()

    base.inlineData = { mimeType: 'image/jpeg', data: output.toString('base64') }
    const nextBody = JSON.stringify(parsed)
    if (Buffer.byteLength(nextBody, 'utf8') > GOOGLE_INLINE_REQUEST_MAX_BYTES) throw failInlineLimit()
    return next(input, { ...init, body: nextBody })
  }
}
