import { setupTestDatabase } from '@test-helpers/db'
import { and, eq } from 'drizzle-orm'
import { describe, expect, it } from 'vitest'

import { preferenceTable } from '@data/db/schemas/preference'
import { seeders } from '@data/db/seeding/seederRegistry'
import { SeedRunner } from '@data/db/seeding/SeedRunner'
import type { SelectionActionItem } from '@shared/data/preference/preferenceTypes'

const ACTION_ITEMS_KEY = 'feature.selection.action_items'
const ACTION_ITEM_SEEDERS = seeders.filter(({ name }) => name === 'selectionActionItemsUpgrade')

describe('SelectionActionItemsUpgradeSeeder', () => {
  const dbh = setupTestDatabase()

  const readActionItems = () =>
    dbh.db
      .select({ value: preferenceTable.value })
      .from(preferenceTable)
      .where(and(eq(preferenceTable.scope, 'default'), eq(preferenceTable.key, ACTION_ITEMS_KEY)))
      .get()?.value as SelectionActionItem[] | undefined

  const writeActionItems = (value: unknown[]) => {
    dbh.db
      .insert(preferenceTable)
      .values({ scope: 'default', key: ACTION_ITEMS_KEY, value })
      .onConflictDoUpdate({ target: [preferenceTable.scope, preferenceTable.key], set: { value } })
      .run()
  }

  it('does not seed a row on a fresh installation before PreferenceSeeder runs', () => {
    new SeedRunner(dbh.db).runAll(ACTION_ITEM_SEEDERS)

    expect(readActionItems()).toBeUndefined()
  })

  it('strips Ask Agent and agent-runner custom actions once and keeps normal actions in order', () => {
    const existing: SelectionActionItem[] = [
      { id: 'search', name: 'selection.action.builtin.search', enabled: true, isBuiltIn: true, icon: 'search' },
      { id: 'ask-agent', name: 'selection.action.builtin.ask_agent', enabled: false, isBuiltIn: true, icon: 'bot' },
      {
        id: 'user-research',
        name: 'Research',
        enabled: true,
        isBuiltIn: false,
        runner: 'agent',
        agentId: 'agent-1'
      },
      { id: 'translate', name: 'selection.action.builtin.translate', enabled: false, isBuiltIn: true }
    ]
    writeActionItems(existing)

    new SeedRunner(dbh.db).runAll(ACTION_ITEM_SEEDERS)
    const afterFirst = readActionItems()
    new SeedRunner(dbh.db).runAll(ACTION_ITEM_SEEDERS)

    expect(afterFirst).toEqual([existing[0], existing[3]])
    expect(readActionItems()).toEqual(afterFirst)
  })

  it('gives legacy custom actions the runner their assistant id implied and drops agent bindings', () => {
    writeActionItems([
      { id: 'user-1', name: 'Vocabulary', enabled: true, isBuiltIn: false, prompt: 'Add {{text}}', assistantId: 'a-1' },
      { id: 'user-2', name: 'Polish', enabled: true, isBuiltIn: false, assistantId: '' },
      {
        id: 'user-3',
        name: 'Polish assistant',
        enabled: true,
        isBuiltIn: false,
        runner: 'assistant',
        assistantId: 'a-2',
        agentId: 'agent-1',
        agentWorkspace: { type: 'system' }
      }
    ])

    new SeedRunner(dbh.db).runAll(ACTION_ITEM_SEEDERS)

    expect(readActionItems()).toEqual([
      {
        id: 'user-1',
        name: 'Vocabulary',
        enabled: true,
        isBuiltIn: false,
        prompt: 'Add {{text}}',
        assistantId: 'a-1',
        runner: 'assistant'
      },
      { id: 'user-2', name: 'Polish', enabled: true, isBuiltIn: false, assistantId: '', runner: 'default' },
      { id: 'user-3', name: 'Polish assistant', enabled: true, isBuiltIn: false, runner: 'assistant', assistantId: 'a-2' }
    ])
  })

  it('drops non-object entries and non-array values instead of failing startup', () => {
    writeActionItems([null, 'bad', { id: 'user-1', name: 'Polish', enabled: true, isBuiltIn: false, assistantId: 'a-1' }])

    new SeedRunner(dbh.db).runAll(ACTION_ITEM_SEEDERS)

    expect(readActionItems()?.map(({ id }) => id)).toEqual(['user-1'])
  })
})
