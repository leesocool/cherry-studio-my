import { useCallback, useMemo } from 'react'

import {
  useModelSelectorData,
  type ModelSelectorFilter,
  type UseModelSelectorDataOptions
} from '@renderer/components/ModelSelector'
import { useProviders } from '@renderer/hooks/useProvider'
import { isManagedCherryProviderId } from '@shared/data/presets/cherryai'
import type { Model } from '@shared/data/types/model'
import type { Provider } from '@shared/data/types/provider'
import type { CherryCloudPlanModel } from '@shared/ipc/schemas/cherryCloud'

export type CherryCloudOfferFilter = (offer: CherryCloudPlanModel) => boolean

export const CHERRY_CLOUD_SELECTOR_PROVIDER_IDS = [] as const
const NON_CHAT_CAPABILITIES = new Set<string>([
  'embedding',
  'rerank',
  'image_generation',
  'video_generation',
  'audio_generation',
  'audio_transcript'
])

export const isCherryCloudChatOffer: CherryCloudOfferFilter = (offer) =>
  !(offer.capabilities ?? []).some((capability) => NON_CHAT_CAPABILITIES.has(capability))

/**
 * Lite edition: never surface managed CherryAI / Cherry Cloud providers in the model selector
 * and never pin or prioritize them.
 */
export function useCherryCloudModelSelectorPolicy({
  enabled = true,
  includeAgentOnlyModels = false,
  filter,
  prioritizedProviderIds
}: Pick<UseModelSelectorDataOptions, 'enabled' | 'includeAgentOnlyModels' | 'filter' | 'prioritizedProviderIds'>) {
  useProviders({ enabled: true }, { enabled })
  const orderedProviderIds = useMemo(
    () => (prioritizedProviderIds ?? []).filter((id) => !isManagedCherryProviderId(id)),
    [prioritizedProviderIds]
  )
  const modelFilter = useCallback<ModelSelectorFilter>(
    (model: Model, provider: Provider) =>
      !isManagedCherryProviderId(provider.id) &&
      !isManagedCherryProviderId(model.providerId) &&
      (filter?.(model, provider) ?? true),
    [filter]
  )
  const getModelPresentation = useCallback((_model: Model, _provider: Provider) => ({ tags: [] }), [])
  void includeAgentOnlyModels
  return {
    availability: {
      isAvailabilityReady: true,
      availabilityError: undefined,
      isModelHidden: () => false,
      isModelFree: () => false,
      getModelDescription: () => undefined,
      isModelUnavailable: () => false
    },
    modelFilter,
    getModelPresentation,
    prioritizedProviderIds: orderedProviderIds,
    isCherryAIPinned: false,
    setCherryAIPinned: (_updater: boolean | ((prev: boolean) => boolean)) => {}
  }
}

/** Model-selector data restricted to user-configured providers only. */
export function useCherryCloudModelSelectorData(options: UseModelSelectorDataOptions) {
  const { modelFilter, prioritizedProviderIds } = useCherryCloudModelSelectorPolicy(options)
  const data = useModelSelectorData({
    ...options,
    filter: modelFilter,
    prioritizedProviderIds
  })
  return {
    ...data,
    cloudAvailabilityReady: true,
    cloudAvailabilityError: undefined
  }
}

export type CherryCloudOfferKind = 'sign_in' | 'subscription' | 'amd'

/**
 * Lite edition: never offer virtual subscription / sign-in / AMD models and never
 * fetch public subscription plans or read the cached plan model list.
 */
export function useCherryCloudModelSelectorOffers(
  _enabled: boolean,
  _includeAgentOnlyModels: boolean,
  _offerFilter: CherryCloudOfferFilter,
  _showOffers: boolean
) {
  const offers: {
    kind: CherryCloudOfferKind
    offer: CherryCloudPlanModel
    modelId: string
    tags: string[]
  }[] = []
  return {
    offers,
    paidPlan: null,
    activePaid: undefined,
    upcomingPaid: undefined,
    activePlanModelIds: new Set<string>(),
    canOfferSubscription: false,
    signedOut: false
  }
}
