import { useCallback, useEffect, useState } from 'react'

import { ModelSelector, type ModelSelectorProps } from '@renderer/components/ModelSelector'

import type { CherryCloudOfferFilter } from './useCherryCloudModelSelectorData'
import { useCherryCloudModelSelectorPolicy } from './useCherryCloudModelSelectorData'

type WithoutComposition<T> = T extends unknown ? Omit<T, 'composition'> : never
export type CherryCloudModelSelectorProps = WithoutComposition<ModelSelectorProps> & {
  offerFilter?: CherryCloudOfferFilter
  showSubscriptionOffers?: boolean
  forUtilityTask?: boolean
}

/**
 * Lite edition model selector: renders only user-configured providers and models.
 * No Cherry Cloud pin button, subscribe entry, or locked promotional offer rows.
 */
export function CherryCloudModelSelector(props: CherryCloudModelSelectorProps) {
  const { filter, includeAgentOnlyModels } = props
  const [internalOpen, setInternalOpen] = useState(false)
  const open = props.open ?? internalOpen
  useEffect(() => {
    if (open) setInternalOpen(true)
  }, [open])

  const { modelFilter, prioritizedProviderIds } = useCherryCloudModelSelectorPolicy({
    enabled: open || Boolean(props.mountStrategy === 'lazy-keep'),
    includeAgentOnlyModels,
    filter,
    prioritizedProviderIds: props.prioritizedProviderIds
  })

  const propsOnOpenChange = props.onOpenChange
  const propsOpen = props.open
  const onOpenChange = useCallback(
    (next: boolean) => {
      if (propsOpen === undefined) setInternalOpen(next)
      propsOnOpenChange?.(next)
    },
    [propsOnOpenChange, propsOpen]
  )

  return (
    <ModelSelector
      {...props}
      open={open}
      onOpenChange={onOpenChange}
      filter={modelFilter}
      prioritizedProviderIds={prioritizedProviderIds}
      composition={undefined}
    />
  )
}
