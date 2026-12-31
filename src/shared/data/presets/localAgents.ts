import * as z from 'zod'

import type { AcpCliOptions } from '../../agentRuntimeLite/acp/profile.ts'
import { ampCli } from '../../agentRuntimeLite/amp-acp/cli.ts'
import { antigravityCli } from '../../agentRuntimeLite/antigravity-acp/cli.ts'
import { claudeCli } from '../../agentRuntimeLite/claude-code/cli.ts'
import { clineCli } from '../../agentRuntimeLite/cline-acp/cli.ts'
import { codeBuddyCli } from '../../agentRuntimeLite/codebuddy-acp/cli.ts'
import { codexCli } from '../../agentRuntimeLite/codex/cli.ts'
import { copilotCli } from '../../agentRuntimeLite/copilot-acp/cli.ts'
import { cursorPreset } from '../../agentRuntimeLite/cursor/cli.ts'
import { deepAgentsCli } from '../../agentRuntimeLite/deepagents-acp/cli.ts'
import { dshCli } from '../../agentRuntimeLite/deepseek-harness-acp/cli.ts'
import { dimcodeCli } from '../../agentRuntimeLite/dimcode-acp/cli.ts'
import { factoryCli } from '../../agentRuntimeLite/factory-acp/cli.ts'
import { glmCli } from '../../agentRuntimeLite/glm-acp/cli.ts'
import { gooseCli } from '../../agentRuntimeLite/goose-acp/cli.ts'
import { grokCli } from '../../agentRuntimeLite/grok-acp/cli.ts'
import { hermesCli } from '../../agentRuntimeLite/hermes-acp/cli.ts'
import { junieCli } from '../../agentRuntimeLite/junie-acp/cli.ts'
import { kimiCli } from '../../agentRuntimeLite/kimi-acp/cli.ts'
import { kiroCli } from '../../agentRuntimeLite/kiro-acp/cli.ts'
import { minimaxCli } from '../../agentRuntimeLite/minimax-acp/cli.ts'
import { museCodeCli } from '../../agentRuntimeLite/muse-code-acp/cli.ts'
import { ompCli } from '../../agentRuntimeLite/omp-acp/cli.ts'
import { openClawCli } from '../../agentRuntimeLite/openclaw-acp/cli.ts'
import { openCodeCli } from '../../agentRuntimeLite/opencode-acp/cli.ts'
import { piCli } from '../../agentRuntimeLite/pi-acp/cli.ts'
import { poolsideCli } from '../../agentRuntimeLite/poolside-acp/cli.ts'
import { qoderCli, qoderGlobalCli } from '../../agentRuntimeLite/qoder-acp/cli.ts'
import { qwenCli } from '../../agentRuntimeLite/qwen-acp/cli.ts'
import { snowCli } from '../../agentRuntimeLite/snow-acp/cli.ts'
import { traeCli } from '../../agentRuntimeLite/trae-acp/cli.ts'
import { vibeCli } from '../../agentRuntimeLite/vibe-acp/cli.ts'
import { zcodeCli } from '../../agentRuntimeLite/zcode-acp/cli.ts'
import {
  type CliAccountProbe,
  type CliPreset,
  type CliPresetOptions,
  parseBooleanLoginStatus,
  type RuntimePreset
} from '@cherrystudio/agent-runtime/cli'
import type { CompactionSummaryCapability } from '@shared/ai/compaction'
import type { PromptSuggestionCapability } from '@shared/ai/promptSuggestion'

import { CodeCli } from '../../types/codeCli'

export type LocalAgentProtocol = 'acp' | 'claude' | 'codex' | 'cursor'

export const LocalRuntimeModelPickerCapabilitiesSchema = z.strictObject({
  hideWhenCurrentOnly: z.boolean().optional(),
  ignoreLiveModelsInCatalogPicker: z.boolean().optional()
})

export const LocalRuntimeCapabilitiesSchema = z.strictObject({
  supportsSessionRestoreCheck: z.boolean(),
  requiresActiveModelForSubscriptionUsage: z.boolean().optional(),
  modelPicker: LocalRuntimeModelPickerCapabilitiesSchema.optional()
})
export type LocalRuntimeCapabilities = z.infer<typeof LocalRuntimeCapabilitiesSchema>

type LocalAgentCliOptions = CliPresetOptions & AcpCliOptions

export type LocalCliAgentPreset = CliPreset<Exclude<LocalAgentProtocol, 'cursor'>> & AcpCliOptions

type CursorPreset = RuntimePreset<'cursor'> & { id: 'cursor' } & {
  [K in keyof LocalAgentCliOptions]?: never
}

type LocalAgentSkillCommands =
  | { source: 'acp' | 'cli' | 'sdk' | 'workspace'; invocation: 'slash' | 'namespaced' | 'skill-tool' }
  | { source: 'unavailable' | 'retired'; reason: string }

export type LocalAgentPreset = (LocalCliAgentPreset | CursorPreset) & {
  skillCommands: LocalAgentSkillCommands
  compactionSummary: CompactionSummaryCapability
  promptSuggestion: PromptSuggestionCapability
  supportsSessionRestoreCheck?: boolean
  requiresActiveModelForSubscriptionUsage?: boolean
  modelPicker?: z.infer<typeof LocalRuntimeModelPickerCapabilitiesSchema>
}

const ACP_PROMPT_SUGGESTION_UNAVAILABLE = {
  source: 'unavailable',
  reason: 'ACP exposes no native prompt suggestion method'
} as const satisfies PromptSuggestionCapability

const RETIRED_PROMPT_SUGGESTION = {
  source: 'retired',
  reason: 'Retired preset'
} as const satisfies PromptSuggestionCapability

export const LOCAL_AGENT_PRESETS: readonly LocalAgentPreset[] = [
  {
    ...claudeCli,
    compactionSummary: 'available',
    skillCommands: { source: 'sdk', invocation: 'slash' },
    promptSuggestion: { source: 'sdk' },
    supportsSessionRestoreCheck: false
  },
  {
    ...codexCli,
    compactionSummary: 'unavailable',
    skillCommands: { source: 'sdk', invocation: 'slash' },
    promptSuggestion: {
      source: 'unavailable',
      reason: 'Codex App Server exposes no native prompt suggestion protocol'
    },
    supportsSessionRestoreCheck: false
  },
  {
    ...copilotCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'cli', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...minimaxCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'acp', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE,
    requiresActiveModelForSubscriptionUsage: true
  },
  {
    ...cursorPreset,
    compactionSummary: 'available',
    skillCommands: { source: 'workspace', invocation: 'namespaced' },
    promptSuggestion: { source: 'unavailable', reason: 'Cursor SDK exposes no native prompt suggestion API' },
    supportsSessionRestoreCheck: true
  },
  {
    ...kimiCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'acp', invocation: 'namespaced' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...qwenCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'acp', invocation: 'slash' },
    promptSuggestion: { source: 'acp' },
    modelPicker: { hideWhenCurrentOnly: true, ignoreLiveModelsInCatalogPicker: true }
  },
  {
    ...openCodeCli,
    compactionSummary: 'available',
    skillCommands: { source: 'cli', invocation: 'skill-tool' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...openClawCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'Gateway ACP exposes no verified Skill command identity' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...dshCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'ACP does not publish a verified Skill command catalog' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...kiroCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'acp', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...qoderGlobalCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'cli', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...qoderCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'cli', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...traeCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'ACP Skill identity requires an authenticated session to verify' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...hermesCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'ACP publishes controls without verified Skill command entries' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...clineCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'ACP did not publish a Skill command catalog' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    id: 'kilo',
    compactionSummary: 'if-reported',
    skillCommands: { source: 'cli', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE,
    modelConfig: { tool: 'kilo', target: 'kilo-config', overrides: ['KILO_CONFIG', 'KILO_CONFIG_CONTENT'] },
    modelSupport: {
      endpoints: ['anthropic-messages', 'google-generate-content', 'openai-chat-completions', 'openai-responses']
    },
    launchBinding: { kind: 'config-content', variable: 'KILO_CONFIG_CONTENT' },
    permissionMode: {
      values: { code: 'default', plan: 'plan' },
      workflowValues: { ask: 'read-only', debug: 'work', orchestrator: 'work' }
    },
    terminalArgs: [],
    name: 'Kilo',
    protocol: 'acp',
    executable: 'kilo',
    args: ['acp'],
    helpUrl: 'https://kilo.ai/'
  },
  {
    id: 'mimocode',
    compactionSummary: 'if-reported',
    skillCommands: { source: 'cli', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE,
    modelConfig: {
      tool: 'mimocode',
      target: 'mimocode-config',
      overrides: ['MIMOCODE_CONFIG', 'MIMOCODE_CONFIG_DIR', 'MIMOCODE_HOME', 'MIMOCODE_CONFIG_CONTENT']
    },
    modelSupport: {
      endpoints: ['anthropic-messages', 'google-generate-content', 'openai-chat-completions', 'openai-responses']
    },
    launchBinding: { kind: 'config-content', variable: 'MIMOCODE_CONFIG_CONTENT' },
    permissionMode: { values: { build: 'default', plan: 'plan' } },
    terminalArgs: [],
    loginArgs: ['auth', 'login'],
    externalCredentialMethods: ['mimocode-login'],
    name: 'MiMoCode',
    protocol: 'acp',
    executable: 'mimo',
    args: ['acp'],
    npmPackage: '@mimo-ai/cli',
    helpUrl: 'https://platform.xiaomimimo.com'
  },
  {
    ...gooseCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'ACP session creation did not expose a catalog' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...codeBuddyCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'acp', invocation: 'slash' },
    promptSuggestion: {
      source: 'unavailable',
      reason: 'CodeBuddy --acp uses the headless bundle where PromptSuggestionStopHook is not loaded'
    }
  },
  {
    id: 'auggie',
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'ACP did not publish a Skill command catalog' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE,
    terminalArgs: [],
    loginArgs: ['auth', 'login'],
    npmPackage: '@augmentcode/auggie',
    minimumAcpVersion: '1.0.0',
    name: 'Auggie CLI',
    protocol: 'acp',
    executable: 'auggie',
    args: ['--acp'],
    env: {
      AUGMENT_DISABLE_AUTO_UPDATE: '1'
    },
    helpUrl: 'https://www.augmentcode.com/'
  },
  {
    ...junieCli,
    compactionSummary: 'if-reported',
    skillCommands: {
      source: 'unavailable',
      reason: 'ACP interleaves Skills and custom commands without typed identity'
    },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...factoryCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'ACP did not publish a Skill command catalog' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    id: 'devin',
    compactionSummary: 'if-reported',
    skillCommands: { source: 'acp', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE,
    permissionMode: {
      values: { 'accept-edits': 'default', smart: 'auto', plan: 'plan', bypass: 'bypassPermissions' },
      workflowValues: { ask: 'read-only' },
      nativePermissionNames: true
    },
    terminalArgs: [],
    loginArgs: ['auth', 'login'],
    accountProbe: {
      args: ['auth', 'status'],
      signedOutExitCode: 1,
      parse(output) {
        if (/^Not logged in\b/im.test(output)) return { status: 'signed-out' }
        if (!/^Logged in\b/im.test(output)) return { status: 'unknown' }
        const email = /^\s*Email:[ \t]*(\S+)/im.exec(output)?.[1]
        const displayName = /^\s*Name:[ \t]*([^\r\n]+)/im.exec(output)?.[1]?.trim()
        return { status: 'signed-in', ...(email || displayName ? { account: { email, displayName } } : {}) }
      }
    } satisfies CliAccountProbe,
    name: 'Devin',
    protocol: 'acp',
    executable: 'devin',
    args: ['acp'],
    helpUrl: 'https://docs.devin.ai/cli'
  },
  {
    ...antigravityCli,
    compactionSummary: 'available',
    skillCommands: { source: 'acp', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...vibeCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'acp', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...ampCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'cli', invocation: 'skill-tool' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...piCli,
    compactionSummary: 'available',
    skillCommands: { source: 'acp', invocation: 'namespaced' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...ompCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'acp', invocation: 'namespaced' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...snowCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'ACP did not publish a Skill command catalog' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...zcodeCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'acp', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...deepAgentsCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'ACP publishes controls without verified Skill command entries' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...glmCli,
    retired: true,
    compactionSummary: 'unavailable',
    skillCommands: { source: 'retired', reason: 'Retired preset' },
    promptSuggestion: RETIRED_PROMPT_SUGGESTION
  },
  {
    ...grokCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'acp', invocation: 'slash' },
    promptSuggestion: { source: 'acp' }
  },
  {
    id: 'command-code',
    compactionSummary: 'if-reported',
    skillCommands: { source: 'cli', invocation: 'namespaced' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE,
    name: 'Command Code',
    protocol: 'acp',
    account: { methods: [] },
    accountProbe: {
      args: ['status', '--json'],
      signedOutExitCode: 1,
      parse: (output) => parseBooleanLoginStatus(output, 'authenticated')
    },
    executable: 'command-code',
    npmPackage: 'command-code',
    args: ['acp'],
    terminalArgs: [],
    loginArgs: ['login'],
    credentialEnvironment: ['COMMAND_CODE_API_KEY'],
    helpUrl: 'https://commandcode.ai/docs/acp'
  },
  {
    id: 'atomcode',
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'No verified runtime Skill catalog' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE,
    permissionMode: {
      values: {
        build: 'default',
        accept_edits: 'acceptEdits',
        bypass: 'bypassPermissions',
        plan: 'plan'
      }
    },
    name: 'AtomCode',
    protocol: 'acp',
    executable: 'atomcode',
    npmPackage: '@atomgit.com/atomcode',
    args: ['acp'],
    terminalArgs: [],
    loginArgs: ['login'],
    accountProbe: {
      args: ['status'],
      parse(output) {
        if (/^\s*Not logged in\b/im.test(output)) return { status: 'signed-out' }
        const loggedIn = /^\s*Logged in as:[ \t]*(\S+)(?:[ \t]+\(([^)\r\n]+)\))?/im.exec(output)
        if (!loggedIn) return { status: 'unknown' }
        const id = loggedIn[2]?.trim() || loggedIn[1]
        const email = /^\s*Email:[ \t]*(\S+)/im.exec(output)?.[1]
        const displayName = /^\s*Name:[ \t]*([^\r\n]+)/im.exec(output)?.[1]?.trim() || loggedIn[1]
        return {
          status: 'signed-in',
          account: { ...(id ? { id } : {}), ...(email ? { email } : {}), ...(displayName ? { displayName } : {}) }
        }
      }
    } satisfies CliAccountProbe,
    helpUrl: 'https://atomgit.com/atomgit_atomcode/atomcode'
  },
  {
    ...dimcodeCli,
    compactionSummary: 'if-reported',
    skillCommands: {
      source: 'unavailable',
      reason: 'ACP requires a configured session before Skill capabilities can be verified'
    },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    ...museCodeCli,
    compactionSummary: 'if-reported',
    skillCommands: { source: 'cli', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE
  },
  {
    id: 'cortex-code',
    compactionSummary: 'if-reported',
    skillCommands: { source: 'acp', invocation: 'slash' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE,
    permissionMode: { values: { standard: 'default', plan: 'plan', bypass: 'bypassPermissions' } },
    name: 'Cortex Code',
    protocol: 'acp',
    executable: 'cortex',
    args: ['acp', 'serve'],
    helpUrl: 'https://docs.snowflake.com/en/user-guide/cortex-code/cortex-code'
  },
  {
    id: 'maki',
    compactionSummary: 'if-reported',
    skillCommands: { source: 'unavailable', reason: 'ACP did not publish a Skill command catalog' },
    promptSuggestion: ACP_PROMPT_SUGGESTION_UNAVAILABLE,
    permissionMode: { values: { build: 'default', plan: 'plan' }, legacyPlan: true },
    name: 'Maki',
    protocol: 'acp',
    executable: 'maki',
    args: ['acp'],
    terminalArgs: [],
    loginArgs: ['auth', 'login'],
    helpUrl: 'https://maki.sh/docs/acp/'
  },
  {
    ...poolsideCli,
    retired: true,
    compactionSummary: 'unavailable',
    skillCommands: { source: 'retired', reason: 'Retired preset' },
    promptSuggestion: RETIRED_PROMPT_SUGGESTION
  }
]

export function getLocalAgentPreset(presetId: string | undefined): LocalAgentPreset | undefined {
  return LOCAL_AGENT_PRESETS.find((preset) => preset.id === presetId)
}

const CODE_CLI_VALUES: ReadonlySet<string> = new Set(Object.values(CodeCli))

export function getLocalAgentCliToolId(presetId: string | undefined): CodeCli | undefined {
  const preset = getLocalAgentPreset(presetId)
  if (!preset || !('legacyCliId' in preset) || typeof preset.legacyCliId !== 'string') return undefined
  return CODE_CLI_VALUES.has(preset.legacyCliId) ? (preset.legacyCliId as CodeCli) : undefined
}

export function resolveLocalAgentIconId(presetId: string | undefined): string | undefined {
  return getLocalAgentCliToolId(presetId) ?? getLocalAgentPreset(presetId)?.id
}
