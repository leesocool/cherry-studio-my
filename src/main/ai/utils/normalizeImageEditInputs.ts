export const MAX_IMAGE_EDIT_INPUT_PIXELS = 100_000_000

/** Prepare upload copies without changing stored originals or remote image URLs. */
export async function normalizeImageEditInputs(
  images: readonly string[],
  signal?: AbortSignal,
  flattenBaseImageAlpha = false
): Promise<string[]> {
  const normalized: string[] = []
  // Process sequentially so several full-resolution photos do not decode at once.
  for (const [index, image] of images.entries()) {
    signal?.throwIfAborted()
    const match = /^data:[^,]*;base64,/i.exec(image)
    if (!match) {
      normalized.push(image)
      continue
    }

    const bytes = Buffer.from(image.slice(match[0].length), 'base64')
    const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    const inspectAlpha = flattenBaseImageAlpha && index === 0 && !isJpeg
    if (!isJpeg && !inspectAlpha) {
      normalized.push(image)
      continue
    }

    const { nativeImage } = await import('electron')
    signal?.throwIfAborted()
    const img = nativeImage.createFromBuffer(bytes)
    if (img.isEmpty()) {
      normalized.push(image)
      continue
    }
    const { width, height } = img.getSize()
    if (!width || !height || width * height > MAX_IMAGE_EDIT_INPUT_PIXELS) {
      normalized.push(image)
      continue
    }
    if (inspectAlpha) {
      // Flatten alpha onto white for masked image edit (nativeImage has no alpha-compositing canvas).
      const bmp = img.toBitmap()
      let hasAlpha = false
      for (let i = 3; i < bmp.length; i += 4) {
        if (bmp[i] !== 255) { hasAlpha = true; break }
      }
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
        const flat = nativeImage.createFromBitmap(out, { width, height })
        const pngBuf = flat.toPNG()
        normalized.push('data:image/png;base64,' + pngBuf.toString('base64'))
        continue
      }
    }
    normalized.push(image)
  }
  return normalized
}
