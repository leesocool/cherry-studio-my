// Lite edition stub: preserves knowledge-item hook signatures for chat consumers without making requests.
type KnowledgeItemSort = { sortBy: string; sortOrder: 'asc' | 'desc' }
import type {
  KnowledgeAddConflictStrategy,
  KnowledgeAddItemInput,
  KnowledgeAddItemsResult,
  KnowledgeItem
} from '@shared/data/types/knowledge'

export const KNOWLEDGE_ITEMS_PAGE_SIZE = 50

export const useKnowledgeItems = (
  _baseId: string,
  _groupId: string | null = null,
  _sort: KnowledgeItemSort | null = null
) => ({
  items: [] as KnowledgeItem[],
  total: 0,
  isLoading: false,
  error: undefined as Error | undefined,
  hasMore: false,
  isLoadingMore: false,
  loadMore: () => {},
  refresh: async () => undefined
})

export const useAddKnowledgeItems = (_baseId: string) => ({
  submit: (_items: KnowledgeAddItemInput[], _conflictStrategy?: KnowledgeAddConflictStrategy): Promise<KnowledgeAddItemsResult> =>
    Promise.reject(new Error('Knowledge base feature is disabled in this build')),
  isSubmitting: false,
  error: undefined as Error | undefined
})

export const useDeleteKnowledgeItem = (_baseId: string) => ({
  deleteItems: (_itemIds: string[]) => Promise.reject(new Error('Knowledge base feature is disabled in this build')),
  deleteItem: (_item: KnowledgeItem) => Promise.reject(new Error('Knowledge base feature is disabled in this build')),
  isDeleting: false,
  error: undefined as Error | undefined
})

export const useReindexKnowledgeItem = (_baseId: string) => ({
  reindexItems: (_itemIds: string[], _options?: { force?: boolean }) =>
    Promise.reject(new Error('Knowledge base feature is disabled in this build')),
  reindexItem: (_item: KnowledgeItem, _options?: { force?: boolean }) =>
    Promise.reject(new Error('Knowledge base feature is disabled in this build')),
  isReindexing: false,
  error: undefined as Error | undefined
})
