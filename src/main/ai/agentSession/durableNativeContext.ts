import type { LookupInput } from '@cherrystudio/agent-runtime'

export class DurableStoreMigrationRequiredError extends Error {}
export class DurableStoreIdentityMismatchError extends Error {}
export type DurableStoreMigrationPolicy = 'allow' | 'forbid'
export type DurableStoreFileState = 'present' | 'missing' | 'non-file' | 'inaccessible'

export function isDurableStoreDefect(_error: unknown): boolean {
  return false
}

export function probeDurableStoreFile(_store: unknown): DurableStoreFileState {
  return 'missing'
}

export const lookupStoredDurableInput: LookupInput = async () => undefined
