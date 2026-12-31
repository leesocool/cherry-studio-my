import { loggerService } from '@logger'
import i18n from '@renderer/i18n/resolver'
import { toast } from '@renderer/services/toast'
import { getErrorMessage } from '@renderer/utils/error'
import { isDataApiNotFoundError } from '@shared/data/api/errors'

const logger = loggerService.withContext('recycleBinFeedback')

/**
 * Lite edition has no Recycle Bin / Archive page: deletions are permanent and confirmed
 * beforehand, so feedback is a plain toast without "View archive" or restore-undo actions.
 */
export function showRecycleBinUndo(input: {
  itemName: string
  title?: string
  description?: string
  onUndo?: () => Promise<void>
}): void {
  toast.success({
    title: input.title ?? i18n.t('common.delete'),
    description: input.description,
    timeout: input.description ? 6000 : 3000
  })
}

export interface BatchUndoResult {
  restored: string[]
  failed: Array<{ id: string; error: string }>
}

interface RestoreRecycleBinItemsInput {
  ids: readonly string[]
  restore: (id: string) => Promise<unknown>
  getActive: (id: string) => Promise<unknown>
  isNotFound?: (error: unknown) => boolean
  refresh: () => Promise<unknown>
}

interface RestoreRecycleBinItemTarget {
  id: string
  restore: RestoreRecycleBinItemsInput['restore']
  getActive: RestoreRecycleBinItemsInput['getActive']
  isNotFound?: RestoreRecycleBinItemsInput['isNotFound']
}

interface RestoreRecycleBinUndoGroupInput {
  primary: RestoreRecycleBinItemTarget
  related: Omit<RestoreRecycleBinItemsInput, 'refresh'>
  refresh: RestoreRecycleBinItemsInput['refresh']
}

async function restoreOrConfirmActive(
  id: string,
  restore: RestoreRecycleBinItemsInput['restore'],
  getActive: RestoreRecycleBinItemsInput['getActive'],
  isNotFound: NonNullable<RestoreRecycleBinItemsInput['isNotFound']> = isDataApiNotFoundError
): Promise<void> {
  try {
    await restore(id)
  } catch (error) {
    if (!isNotFound(error)) throw error
    try {
      await getActive(id)
    } catch {
      throw error
    }
  }
}

export async function restoreRecycleBinItems(input: RestoreRecycleBinItemsInput): Promise<BatchUndoResult> {
  const outcomes = await Promise.allSettled(
    input.ids.map((id) =>
      restoreOrConfirmActive(id, input.restore, input.getActive, input.isNotFound)
    )
  )
  await input.refresh().catch(() => undefined)
  const result: BatchUndoResult = { restored: [], failed: [] }
  outcomes.forEach((outcome, index) => {
    const id = input.ids[index]
    if (outcome.status === 'fulfilled') result.restored.push(id)
    else result.failed.push({ id, error: getErrorMessage(outcome.reason) })
  })
  return result
}

export async function restoreRecycleBinItem(input: Omit<RestoreRecycleBinItemsInput, 'ids'> & { id: string }) {
  const result = await restoreRecycleBinItems({ ...input, ids: [input.id] })
  const failure = result.failed[0]
  if (failure) throw new Error(failure.error)
}

export async function restoreRecycleBinUndoGroup(input: RestoreRecycleBinUndoGroupInput): Promise<void> {
  await input.primary.restore(input.primary.id)
  await input.refresh()
}

export function showRecycleBinBatchUndo(input: { itemCount: number; onUndo?: () => Promise<BatchUndoResult> }): void {
  logger.debug('Batch permanently deleted items', { count: input.itemCount })
  toast.success({
    title: i18n.t('common.delete'),
    timeout: 3000
  })
}
