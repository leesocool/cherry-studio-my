import type { RuntimeCommand } from '@cherrystudio/agent-runtime'

export const piBuiltinCommands = [
  { name: 'clear', description: 'Start a new conversation with empty context', argumentHint: '', builtin: true, requiresIdle: true },
  { name: 'compact', description: 'Compact conversation with optional focus instructions', argumentHint: '', builtin: true },
  { name: 'goal', description: 'Set a goal to work toward until it is completed', argumentHint: '', builtin: true, goalStatus: true, subcommands: ['pause', 'resume', 'clear', 'edit', 'rounds', 'budget'] }
] as const satisfies readonly RuntimeCommand[]
