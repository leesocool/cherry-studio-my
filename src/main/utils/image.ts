import { decodeNativeImage, hasAlphaPixels, resizeWithin, toJpegBuffer } from './nativeImageOps'

const ENTITY_IMAGE_DIMENSION = 128
const MODEL_IMAGE_MAX_EDGE = 2000

export type EncodedImage = { data: Buffer; mimeType: 'image/jpeg' | 'image/png' }

/**
 * Normalize arbitrary image bytes to a 128x128 cover-cropped PNG buffer using Electron nativeImage.
 */
export async function transcodeToEntityPng(bytes: Uint8Array): Promise<Buffer> {
  const { image, width, height } = decodeNativeImage(bytes)
  const side = Math.min(width, height)
  const left = Math.floor((width - side) / 2)
  const top = Math.floor((height - side) / 2)
  const cropped = image.crop({ x: left, y: top, width: side, height: side })
  return cropped.resize({ width: ENTITY_IMAGE_DIMENSION, height: ENTITY_IMAGE_DIMENSION, quality: 'good' }).toPNG()
}

/** Legacy alias retained for any imports; returns PNG bytes. */
export async function transcodeToEntityWebp(bytes: Uint8Array): Promise<Buffer> {
  return transcodeToEntityPng(bytes)
}

function sniffFormat(bytes: Uint8Array): 'png' | 'jpeg' | 'other' {
  if (
    bytes.length > 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return 'png'
  }
  if (bytes.length > 2 && bytes[0] === 0xff && bytes[1] === 0xd8) return 'jpeg'
  return 'other'
}

/** Convert to PNG (passes PNG through when maxEdge is omitted), optionally downscaling to maxEdge. */
export async function transcodeToPng(bytes: Uint8Array, maxEdge?: number): Promise<Uint8Array> {
  if (sniffFormat(bytes) === 'png' && maxEdge === undefined) return bytes
  const { image, width, height } = decodeNativeImage(bytes)
  const out = maxEdge !== undefined ? resizeWithin(image, width, height, maxEdge) : image
  return out.toPNG()
}

/**
 * Shrink an image so neither edge exceeds maxEdge.
 * CRITICAL: output encoding matches input format (PNG -> PNG, JPEG -> JPEG).
 * For WebP/GIF/other inputs (which nativeImage cannot encode back to WebP), returns null so
 * callers pass through the original bytes with their original mimeType untouched.
 */
export async function clampImageForModel(
  bytes: Uint8Array,
  maxEdge: number = MODEL_IMAGE_MAX_EDGE
): Promise<Uint8Array | null> {
  const { image, width, height } = decodeNativeImage(bytes)
  if (width <= maxEdge && height <= maxEdge) return null
  const fmt = sniffFormat(bytes)
  if (fmt !== 'png' && fmt !== 'jpeg') return null
  const resized = resizeWithin(image, width, height, maxEdge)
  return fmt === 'png' ? resized.toPNG() : toJpegBuffer(resized, 85)
}

/** Re-encode as JPEG flattening alpha onto white. */
export async function reencodeAsJpeg(bytes: Uint8Array, quality = 80): Promise<Buffer> {
  const { image } = decodeNativeImage(bytes)
  return toJpegBuffer(image, quality)
}

/** Re-encode at the same pixel dimensions: PNG for alpha images, JPEG otherwise. */
export async function reencodeImageSameDimensions(
  bytes: Uint8Array,
  quality = 80
): Promise<EncodedImage | null> {
  const { image } = decodeNativeImage(bytes)
  if (hasAlphaPixels(image)) return { data: image.toPNG(), mimeType: 'image/png' }
  return { data: toJpegBuffer(image, quality), mimeType: 'image/jpeg' }
}

function base64WireLength(byteLength: number): number {
  return Math.ceil(byteLength / 3) * 4
}

/** Downscale a historical image inside maxEdge using alpha-aware encoding and quality ladder. */
export async function compactHistoricalImage(
  bytes: Uint8Array,
  options?: { maxEdge?: number; targetWireBytes?: number }
): Promise<EncodedImage | null> {
  const maxEdge = options?.maxEdge ?? 1568
  const targetWireBytes = options?.targetWireBytes ?? 384 * 1024
  const { image, width, height } = decodeNativeImage(bytes)
  const alpha = hasAlphaPixels(image)
  const renderAt = (quality: number): EncodedImage => {
    const resized = resizeWithin(image, width, height, maxEdge)
    return alpha
      ? { data: resized.toPNG(), mimeType: 'image/png' }
      : { data: toJpegBuffer(resized, quality), mimeType: 'image/jpeg' }
  }
  const first = renderAt(75)
  if (base64WireLength(first.data.byteLength) <= targetWireBytes) return first
  return renderAt(60)
}

const FIT_WIRE_BUDGET_LADDER: ReadonlyArray<{ maxEdge: number; quality: number }> = [
  { maxEdge: 2048, quality: 75 },
  { maxEdge: 1568, quality: 75 },
  { maxEdge: 1568, quality: 60 },
  { maxEdge: 1280, quality: 60 },
  { maxEdge: 1024, quality: 60 },
  { maxEdge: 1024, quality: 50 },
  { maxEdge: 768, quality: 50 },
  { maxEdge: 512, quality: 45 }
]

/** Step down dimensions/quality until an image fits targetWireBytes. */
export async function fitImageToWireBudget(
  bytes: Uint8Array,
  targetWireBytes: number
): Promise<EncodedImage | null> {
  const { image, width, height } = decodeNativeImage(bytes)
  const alpha = hasAlphaPixels(image)
  const sourceMaxEdge = Math.max(width, height)
  let smallest: EncodedImage | undefined
  let lastKey = ''
  for (const rung of FIT_WIRE_BUDGET_LADDER) {
    const eff = Math.min(rung.maxEdge, sourceMaxEdge)
    const key = eff + ':' + rung.quality
    if (key === lastKey) continue
    lastKey = key
    const resized = resizeWithin(image, width, height, rung.maxEdge)
    const candidate: EncodedImage = alpha
      ? { data: resized.toPNG(), mimeType: 'image/png' }
      : { data: toJpegBuffer(resized, rung.quality), mimeType: 'image/jpeg' }
    if (!smallest || candidate.data.byteLength < smallest.data.byteLength) {
      smallest = candidate
    }
    if (base64WireLength(candidate.data.byteLength) <= targetWireBytes) return candidate
  }
  return smallest ?? null
}

/** Crop a PNG region (strict bounds). */
export async function cropPng(
  bytes: Uint8Array,
  region: { x: number; y: number; width: number; height: number }
): Promise<Uint8Array> {
  const { image, width, height } = decodeNativeImage(bytes)
  if (
    region.x < 0 ||
    region.y < 0 ||
    region.width <= 0 ||
    region.height <= 0 ||
    region.x + region.width > width ||
    region.y + region.height > height
  ) {
    throw new Error('crop region out of bounds')
  }
  return image.crop(region).toPNG()
}
