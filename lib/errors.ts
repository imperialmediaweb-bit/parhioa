/** Human-readable message for any thrown value (Error, provider error object, or unknown). */
export function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (e && typeof e === 'object' && 'message' in e && typeof e.message === 'string') return e.message;
  return '';
}

/** Reads a string or numeric property (e.g. `code`, `statusCode`) from a thrown value. */
export function errorField(e: unknown, key: string): string | number | undefined {
  if (!e || typeof e !== 'object' || !(key in e)) return undefined;
  const v = (e as Record<string, unknown>)[key];
  return typeof v === 'string' || typeof v === 'number' ? v : undefined;
}
