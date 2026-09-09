/**
 * Maps pi session IDs to the Claude CLI session IDs this provider created.
 *
 * Pi's session ID is NOT a Claude CLI session ID: the CLI mints its own on
 * first turn and reports it back on every NDJSON message. Passing pi's ID to
 * `--resume` fails whenever the CLI never created a session under that ID --
 * for example when the user switches to a Claude model partway through a pi
 * session that started on another provider.
 *
 * The registry is in-memory and per-process on purpose. A cold start simply
 * has no mapping, so the next turn opens a fresh CLI session and replays the
 * full history, which is correct if slightly more expensive.
 */
const claudeSessionIds = new Map<string, string>();

/** Look up the Claude CLI session this provider opened for a pi session. */
export function getClaudeSessionId(
  piSessionId: string | undefined,
): string | undefined {
  if (!piSessionId) return undefined;
  return claudeSessionIds.get(piSessionId);
}

/** Record the Claude CLI session ID reported by the subprocess. */
export function rememberClaudeSessionId(
  piSessionId: string | undefined,
  claudeSessionId: string | undefined,
): void {
  if (!piSessionId || !claudeSessionId) return;
  claudeSessionIds.set(piSessionId, claudeSessionId);
}

/**
 * Drop the mapping so the next turn starts a fresh CLI session.
 * Used when the CLI reports the conversation no longer exists.
 */
export function forgetClaudeSessionId(piSessionId: string | undefined): void {
  if (!piSessionId) return;
  claudeSessionIds.delete(piSessionId);
}

/** Reset all mappings. Intended for tests. */
export function clearSessionRegistry(): void {
  claudeSessionIds.clear();
}
