import type { FileHandle } from '@shared/data/types/file'

/** Lite edition: local OCR is removed; vision models read images directly. */
export async function ocrImageToText(_file: FileHandle, _signal?: AbortSignal): Promise<string> {
  return ''
}
