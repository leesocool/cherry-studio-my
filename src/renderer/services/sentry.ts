/**
 * Lite edition: Sentry crash reporting is completely removed.
 */
export function initSentry(): void {}

export function captureException(_error: unknown, _context?: unknown): void {}
export function captureEvent(_event: unknown, _hint?: unknown): void {}
export function captureMessage(_message: string, _context?: unknown): void {}
