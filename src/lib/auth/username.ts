/**
 * Normalize usernames across client + server.
 *
 * Policy: case-insensitive usernames, stored/queried in lowercase.
 */
export function normalizeUsername(input: string): string {
  return (input ?? '').trim().toLowerCase();
}
