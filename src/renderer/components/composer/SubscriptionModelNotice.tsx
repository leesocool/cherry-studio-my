import type { ModelSelectorFilter } from '@renderer/components/ModelSelector'
import type { Model } from '@shared/data/types/model'

interface Props {
  providerFailed: boolean
  currentModel?: Model
  filter?: ModelSelectorFilter
  includeAgentOnlyModels?: boolean
  onSelect: (model: Model | undefined) => void
}

/** Lite edition: never recommend Cherry Cloud subscription models. */
export function SubscriptionModelNotice(_props: Props) {
  return null
}
