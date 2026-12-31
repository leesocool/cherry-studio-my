export function isScannedPdfError(_error: unknown): boolean {
  return false
}

export function isMalformedPdfError(_error: unknown): boolean {
  return false
}

export async function inspectPdfText(_pdfBytes: Uint8Array): Promise<{ pageCount: number; hasTextlessPages: boolean }> {
  return { pageCount: 0, hasTextlessPages: true }
}

export async function extractPdfTextLayerMarkdown(_pdfBytes: Uint8Array): Promise<string> {
  return ''
}
