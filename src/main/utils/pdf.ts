export async function getPdfPageCount(_filePath: string): Promise<number> {
  throw new Error('PDF parsing is not supported in Lite edition')
}

export async function extractPdfText(_data: Uint8Array | ArrayBuffer | string | URL): Promise<string> {
  throw new Error('PDF text extraction is not supported in Lite edition')
}

export async function createPdfParser(_options: unknown): Promise<never> {
  throw new Error('PDF parsing is not supported in Lite edition')
}
