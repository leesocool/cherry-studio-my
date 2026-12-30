import { describe, expect, it } from 'vitest'

import type { SelectionActionItem } from '@shared/data/preference/preferenceTypes'

import { expandSelectionPrompt, parseSelectionActions } from '../selectionAction'

describe('parseSelectionActions', () => {
  it('keeps valid actions when one stored item is broken', () => {
    const items: SelectionActionItem[] = [
      { id: 'copy', name: 'selection.action.builtin.copy', enabled: true, isBuiltIn: true },
      { id: 'user-1', name: 'No runner', enabled: true, isBuiltIn: false },
      { id: 'user-2', name: 'Polish', enabled: true, isBuiltIn: false, runner: 'default', prompt: 'Polish {{text}}' }
    ]

    expect(parseSelectionActions(items).map((item) => item.id)).toEqual(['copy', 'user-2'])
  })

  it('drops ask-agent and custom agent-runner actions from stored lists', () => {
    const items = [
      { id: 'ask-agent', name: 'Ask Agent', enabled: true, isBuiltIn: true },
      { id: 'user-agent', name: 'Research', enabled: true, isBuiltIn: false, runner: 'agent' },
      { id: 'explain', name: 'Explain', enabled: true, isBuiltIn: true },
      { id: 'user-1', name: 'Polish', enabled: true, isBuiltIn: false, runner: 'assistant', assistantId: 'a-1' }
    ] as SelectionActionItem[]

    expect(parseSelectionActions(items).map((item) => item.id)).toEqual(['explain', 'user-1'])
  })

  it('drops fields a built-in action does not own', () => {
    const [search] = parseSelectionActions([
      { id: 'search', name: 'Search', enabled: true, isBuiltIn: true, searchEngine: 'G|u', assistantId: 'a-1' }
    ])

    expect(search).toEqual({ id: 'search', name: 'Search', enabled: true, isBuiltIn: true, searchEngine: 'G|u' })
  })
})

describe('expandSelectionPrompt', () => {
  it('replaces {{text}} placeholders and otherwise appends the selection', () => {
    expect(expandSelectionPrompt('Translate {{text}} to EN', '你好')).toBe('Translate 你好 to EN')
    expect(expandSelectionPrompt('Polish', 'draft')).toBe('Polish\n\ndraft')
    expect(expandSelectionPrompt(undefined, 'plain')).toBe('plain')
  })
})
