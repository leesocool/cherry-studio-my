/**
 * Local-only web search provider id catalog, kept so historical SQLite preferences
 * that mention built-in web search providers still pass Zod enum validation.
 * Lite edition does not execute built-in web search (MCP servers only).
 */
export const REMOTE_PROVIDER_IDS = [
  'zhipu',
  'tavily',
  'searxng',
  'exa',
  'exa-mcp',
  'yuanbao',
  'stepfun',
  'bocha',
  'querit',
  'jina',
  'firecrawl',
  'crawl4ai',
  'parallel',
  'serply',
  'deepseek',
  'desearch',
  'searchapi',
  'serpapi',
  'serpkite'
] as const

export type RemoteProviderId = (typeof REMOTE_PROVIDER_IDS)[number]
export type LocalWebSearchCapability = 'searchKeywords' | 'fetchUrls' | 'searchImages'

type CapabilityMeta = Readonly<{
  capability: LocalWebSearchCapability
  apiKey: 'required' | 'optional' | 'unused'
  requiresApiHost: boolean
  defaultApiHost?: string
}>

type ProviderMeta = Readonly<{
  id: RemoteProviderId
  name: string
  type: 'api' | 'mcp'
  capabilities: readonly CapabilityMeta[]
}>

export const WEB_SEARCH_PROVIDER_CATALOG: Readonly<Record<RemoteProviderId, ProviderMeta>> = {
  zhipu: { id: 'zhipu', name: 'Zhipu', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://open.bigmodel.cn/api/paas/v4/web_search' }] },
  tavily: { id: 'tavily', name: 'Tavily', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.tavily.com' }] },
  searxng: { id: 'searxng', name: 'Searxng', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'unused', requiresApiHost: true }] },
  exa: { id: 'exa', name: 'Exa', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.exa.ai' }, { capability: 'fetchUrls', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.exa.ai' }] },
  'exa-mcp': { id: 'exa-mcp', name: 'ExaMCP', type: 'mcp', capabilities: [{ capability: 'searchKeywords', apiKey: 'optional', requiresApiHost: true, defaultApiHost: 'https://mcp.exa.ai/mcp' }, { capability: 'fetchUrls', apiKey: 'optional', requiresApiHost: true, defaultApiHost: 'https://mcp.exa.ai/mcp' }] },
  yuanbao: { id: 'yuanbao', name: 'Yuanbao', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.wsa.cloud.tencent.com' }] },
  stepfun: { id: 'stepfun', name: 'StepFun', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.stepfun.com' }, { capability: 'searchImages', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.stepfun.com' }] },
  bocha: { id: 'bocha', name: 'Bocha', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.bochaai.com' }] },
  querit: { id: 'querit', name: 'Querit', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.querit.ai' }, { capability: 'fetchUrls', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.querit.ai' }] },
  jina: { id: 'jina', name: 'Jina', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://s.jina.ai' }, { capability: 'fetchUrls', apiKey: 'optional', requiresApiHost: true, defaultApiHost: 'https://r.jina.ai' }] },
  firecrawl: { id: 'firecrawl', name: 'Firecrawl', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'optional', requiresApiHost: true, defaultApiHost: 'https://api.firecrawl.dev' }, { capability: 'fetchUrls', apiKey: 'optional', requiresApiHost: true, defaultApiHost: 'https://api.firecrawl.dev' }] },
  crawl4ai: { id: 'crawl4ai', name: 'Crawl4AI', type: 'api', capabilities: [{ capability: 'fetchUrls', apiKey: 'optional', requiresApiHost: true, defaultApiHost: 'https://api.crawl4ai.com' }] },
  parallel: { id: 'parallel', name: 'Parallel', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.parallel.ai' }] },
  serply: { id: 'serply', name: 'Serply', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.serply.io' }] },
  deepseek: { id: 'deepseek', name: 'DeepSeek', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.deepseek.com' }, { capability: 'fetchUrls', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.deepseek.com' }] },
  desearch: { id: 'desearch', name: 'Desearch', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.desearch.ai' }] },
  searchapi: { id: 'searchapi', name: 'SearchApi', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://www.searchapi.io' }] },
  serpapi: { id: 'serpapi', name: 'SerpApi', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: false, defaultApiHost: 'https://serpapi.com/search' }] },
  serpkite: { id: 'serpkite', name: 'SerpKite', type: 'api', capabilities: [{ capability: 'searchKeywords', apiKey: 'required', requiresApiHost: true, defaultApiHost: 'https://api.serpkite.com' }] }
}
