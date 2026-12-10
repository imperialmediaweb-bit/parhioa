/** Untyped JSON payload; every field must be narrowed before use. */
export type JsonObject = Record<string, unknown>;

/**
 * Parses a JSON request body. Malformed JSON, arrays and primitives all
 * resolve to an empty object so handlers can validate field by field.
 */
export async function readJsonBody(req: Request): Promise<JsonObject> {
  const data: unknown = await req.json().catch(() => null);
  return data && typeof data === 'object' && !Array.isArray(data) ? (data as JsonObject) : {};
}
