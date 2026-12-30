import { type ReactNode, useLayoutEffect, useState } from 'react'

import { usePreference } from '@data/hooks/usePreference'
import { ContextKeyRegisterContext, ContextKeyStoreContext, rendererPlatform } from '@renderer/hooks/command'
import { ContextKeyStore } from '@renderer/services/command'

export function CommandContextKeyProvider({ children }: { children: ReactNode }) {
  const [selection] = usePreference('feature.selection.enabled')
  const [store] = useState(
    () =>
      new ContextKeyStore(
        new Map<string, string | boolean>([
          ['platform', rendererPlatform],
          ['feature.selection.enabled', selection]
        ])
      )
  )
  useLayoutEffect(() => {
    store.set('feature.selection.enabled', selection)
  }, [selection, store])
  return (
    <ContextKeyRegisterContext value={store.register}>
      <ContextKeyStoreContext value={store}>{children}</ContextKeyStoreContext>
    </ContextKeyRegisterContext>
  )
}
