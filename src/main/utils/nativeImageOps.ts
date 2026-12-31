import { nativeImage } from 'electron'

export interface DecodedImage {
  image: Electron.NativeImage
  width: number
  height: number
}

/** Decode image bytes with Electron nativeImage (PNG/JPEG/WebP/BMP/ICO). Throws on undecodable input. */
export function decodeNativeImage(bytes: Uint8Array): DecodedImage {
  const image = nativeImage.createFromBuffer(Buffer.from(bytes))
  if (image.isEmpty()) throw new Error('could not decode image')
  const { width, height } = image.getSize()
  if (!width || !height) throw new Error('could not read image dimensions')
  return { image, width, height }
}

/** Proportionally fit inside maxEdge without upscaling. */
export function fitDimensions(width: number, height: number, maxEdge: number): { width: number; height: number } {
  if (maxEdge <= 0 || (width <= maxEdge && height <= maxEdge)) return { width, height }
  const scale = maxEdge / Math.max(width, height)
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale))
  }
}

/** Resize a nativeImage inside maxEdge preserving aspect ratio (never enlarges). */
export function resizeWithin(
  image: Electron.NativeImage,
  width: number,
  height: number,
  maxEdge: number
): Electron.NativeImage {
  const target = fitDimensions(width, height, maxEdge)
  if (target.width === width && target.height === height) return image
  return image.resize({ width: target.width, height: target.height, quality: 'good' })
}

/** Check whether any pixel has alpha < 255 (BGRA 32-bit bitmap). */
export function hasAlphaPixels(image: Electron.NativeImage): boolean {
  return hasTransparency(image)
}

export function hasTransparency(image: Electron.NativeImage): boolean {
  const bitmap = image.toBitmap()
  for (let i = 3; i < bitmap.length; i += 4) {
    if (bitmap[i] !== 255) return true
  }
  return false
}

/** Flatten transparent pixels onto solid white (exact BGRA alpha blend) to avoid black fringes in JPEG. */
export function flattenOnWhite(image: Electron.NativeImage): Electron.NativeImage {
  if (!hasTransparency(image)) return image
  const size = image.getSize()
  const src = image.toBitmap()
  const dst = Buffer.alloc(src.length)
  for (let i = 0; i < src.length; i += 4) {
    const a = src[i + 3] / 255
    const inv = 1 - a
    dst[i] = Math.round(src[i] * a + 255 * inv)
    dst[i + 1] = Math.round(src[i + 1] * a + 255 * inv)
    dst[i + 2] = Math.round(src[i + 2] * a + 255 * inv)
    dst[i + 3] = 255
  }
  return nativeImage.createFromBitmap(dst, { width: size.width, height: size.height })
}

/** Pad with solid white borders to at least minWidth x minHeight. */
export function padWithWhite(image: Electron.NativeImage, minWidth: number, minHeight: number): Electron.NativeImage {
  const { width, height } = image.getSize()
  const padW = Math.max(width, minWidth)
  const padH = Math.max(height, minHeight)
  if (padW === width && padH === height) return image
  const src = image.toBitmap()
  const dst = Buffer.alloc(padW * padH * 4, 255)
  const offX = Math.floor((padW - width) / 2)
  const offY = Math.floor((padH - height) / 2)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const si = (y * width + x) * 4
      const di = ((y + offY) * padW + (x + offX)) * 4
      const a = src[si + 3] / 255
      const inv = 1 - a
      dst[di] = Math.round(src[si] * a + 255 * inv)
      dst[di + 1] = Math.round(src[si + 1] * a + 255 * inv)
      dst[di + 2] = Math.round(src[si + 2] * a + 255 * inv)
      dst[di + 3] = 255
    }
  }
  return nativeImage.createFromBitmap(dst, { width: padW, height: padH })
}

export function toJpegBuffer(image: Electron.NativeImage, quality: number): Buffer {
  const q = Math.max(1, Math.min(100, Math.round(quality)))
  return flattenOnWhite(image).toJPEG(q)
}
