import type { FailureFacts } from '@shared/types/errorReporting'

import { classifyAiSdkFailure } from './aiSdk'

export function classifyStreamFailure(error: unknown): FailureFacts {
  return classifyAiSdkFailure(error)
}
