// Lite edition stub: knowledge bases feature is removed; this hook preserves the original
// return shape so chat composer and profile panes compile unchanged without querying a removed API.
import type { KnowledgeBase } from '@shared/data/types/knowledge'
type KnowledgeBaseListItem = KnowledgeBase & { itemCount: number }
type UpdateKnowledgeBaseDto = Partial<Pick<KnowledgeBase, 'name' | 'embeddingModelId' | 'dimensions'>> & Record<string, unknown>

const EMPTY_BASES: KnowledgeBaseListItem[] = []

export type CreateKnowledgeBaseInput = {
  name: string
  groupId?: string
  embeddingModelId?: string
  dimensions?: number | null
}

export type RestoreKnowledgeBaseInput = {
  sourceBaseId: string
  name?: string
  embeddingModelId?: string
  dimensions?: number | null
}

const unavailable = () => Promise.reject(new Error('Knowledge base feature is disabled in this build'))

export const useKnowledgeBases = (_options: { enabled?: boolean; revalidateOnFocus?: boolean } = {}) => {
  return {
    bases: EMPTY_BASES as (KnowledgeBase & { itemCount: number })[],
    isLoading: false,
    error: undefined as Error | undefined,
    refetch: async () => undefined
  }
}

export const useKnowledgeBaseReorder = () => {
  return (_args: unknown) => Promise.reject(new Error('Knowledge base feature is disabled in this build'))
}

export const useCreateKnowledgeBase = () => ({
  createBase: (_input: CreateKnowledgeBaseInput) => unavailable(),
  isCreating: false,
  createError: undefined as Error | undefined
})

export const useRestoreKnowledgeBase = () => ({
  restoreBase: (_input: RestoreKnowledgeBaseInput) => unavailable(),
  isRestoring: false,
  restoreError: undefined as Error | undefined
})

export const useEnableKnowledgeBaseEmbedding = () => ({
  enableEmbedding: (_baseId: string, _patch: UpdateKnowledgeBaseDto) => unavailable(),
  isEnabling: false,
  enableError: undefined as Error | undefined
})

export const useUpdateKnowledgeBase = () => ({
  updateBase: (_baseId: string, _updates: UpdateKnowledgeBaseDto) => unavailable(),
  isUpdating: false,
  updateError: undefined as Error | undefined
})

export const useDeleteKnowledgeBase = () => ({
  deleteBase: (_baseId: string) => unavailable(),
  isDeleting: false,
  deleteError: undefined as Error | undefined
})
