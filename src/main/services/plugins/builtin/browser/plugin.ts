import { BROWSER_TOOL_GROUP } from '@shared/ai/browserTools'

export const browserPlugin = {
  id: 'builtin.browser',
  aiSdk: [],
  displayName: 'Browser',
  surface: 'browser',
  group: BROWSER_TOOL_GROUP,
  preference: 'app.browser.agent_control.enabled',
  skills: ['cherry-browser'],
  runtimeOnly: true,
  mcpServers: []
} as const
