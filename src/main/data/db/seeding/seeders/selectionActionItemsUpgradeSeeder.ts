import { and, eq } from 'drizzle-orm'

import { preferenceTable } from '@data/db/schemas/preference'
import { SELECTION_ACTION_RUNNER, type SelectionActionItem } from '@shared/data/preference/preferenceTypes'

import type { DbType, ISeeder } from '../../types'
import { hashObject } from '../hashObject'

const STRIP_AGENT_SELECTION_ACTIONS = {
  removedBuiltinId: 'ask-agent',
  removedRunner: 'agent'
} as const

export class SelectionActionItemsUpgradeSeeder implements ISeeder {
  readonly name = 'selectionActionItemsUpgrade'
  readonly description = 'Remove agent selection actions and assign non-agent runners'
  readonly version = hashObject(STRIP_AGENT_SELECTION_ACTIONS)

  run(db: DbType): void {
    const isActionItems = and(
      eq(preferenceTable.scope, 'default'),
      eq(preferenceTable.key, 'feature.selection.action_items')
    )
    const row = db.select({ value: preferenceTable.value }).from(preferenceTable).where(isActionItems).get()
    if (!row || !Array.isArray(row.value)) return

    const items = (row.value as unknown[])
      // An entry that is not an object holds no action, and reading its fields would fail every launch.
      .filter((item): item is SelectionActionItem => {
        if (typeof item !== 'object' || item === null) return false
        const stored = item as SelectionActionItem
        return (
          stored.id !== STRIP_AGENT_SELECTION_ACTIONS.removedBuiltinId &&
          (stored.runner as string | undefined) !== STRIP_AGENT_SELECTION_ACTIONS.removedRunner
        )
      })
      .map((item) => {
        const {
          agentId: _agentId,
          agentWorkspace: _agentWorkspace,
          ...rest
        } = item as SelectionActionItem & Record<string, unknown>
        return item.isBuiltIn || item.runner
          ? rest
          : { ...rest, runner: rest.assistantId ? SELECTION_ACTION_RUNNER.ASSISTANT : SELECTION_ACTION_RUNNER.DEFAULT }
      })

    db.update(preferenceTable).set({ value: items }).where(isActionItems).run()
  }
}
