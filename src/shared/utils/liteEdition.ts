/**
 * Lite edition feature flags — build-time constants for the personal trimmed build.
 * Retained services (kept registered to satisfy the DI graph) check these flags to stay dormant.
 */
export const LITE_EDITION = {
  /** Suppress agent session recovery, seeding, Claude Code auto-download, and agent scheduled jobs. */
  agentRuntimeDisabled: true,
  /** Suppress external IM channels (Telegram/Feishu/etc.) from connecting or running. */
  channelsDisabled: true,
  /** Suppress public Unified Gateway HTTP server and Cloud sign-in auto-start of gateway. */
  publicGatewayDisabled: true,
  /** Disable external skill installation and skill marketplace reconciliation. */
  skillsDisabled: true
} as const
