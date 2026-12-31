import { app } from 'electron'

import { parseBuiltinAgentDefaults } from '@data/services/builtinAgentDefaults'
import { BUILTIN_AGENT_ROLE } from '@shared/ai/builtinAgent'

// Inlined minimal seed metadata so resources/builtin-agents can be removed cleanly in Lite.
const seedDefinitions = {
  [BUILTIN_AGENT_ROLE.ASSISTANT]: {
    name: { 'en-US': 'Cherry Assistant', 'zh-CN': 'Cherry 小助手' },
    type: 'pi-durable',
    configuration: {
      avatar: 'cherry-ip:sprout',
      permission_mode: 'auto',
      bootstrap_completed: true,
      builtin_role: 'assistant',
      env_vars: {}
    }
  },
  [BUILTIN_AGENT_ROLE.SUPPORT]: {
    name: { 'en-US': 'Cherry Support', 'zh-CN': '产品反馈' },
    type: 'pi-durable',
    configuration: {
      avatar: 'cherry-ip:visor:cobalt',
      permission_mode: 'auto',
      bootstrap_completed: true,
      builtin_role: 'support',
      env_vars: {}
    }
  }
}

function getSeedLocale(): 'en-US' | 'zh-CN' {
  try {
    return app.getPreferredSystemLanguages()[0]?.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en-US'
  } catch {
    return 'en-US'
  }
}

export function loadBuiltinAgentSeedDefaults(role: keyof typeof seedDefinitions, locale = getSeedLocale()) {
  const {
    name,
    type,
    configuration,
    disabled_tools: disabledTools
  }: {
    name: Record<typeof locale, string>
    type: string
    configuration: unknown
    disabled_tools?: string[]
  } = seedDefinitions[role]
  return parseBuiltinAgentDefaults(role, { name: name[locale], type, configuration, disabledTools })
}
