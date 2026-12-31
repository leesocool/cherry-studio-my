export type WebSearchResult = Readonly<{
  title: string
  url: string
  content: string
  sourceInput: string
  truncated?: boolean
}>
