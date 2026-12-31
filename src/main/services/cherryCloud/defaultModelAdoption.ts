import type { UniqueModelId } from '@shared/data/types/model'

/**
 * Lite edition: never adopt Cherry Cloud models as chat/quick/translate defaults.
 */
export async function adoptCloudDefaultModel(_defaultModelId: UniqueModelId): Promise<boolean> {
  return false
}
