// Route parameters arrive from deep links and are untrusted: only a well-formed id is used.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A route parameter as an id in lower case, or null when it is not a well-formed one. */
export function idParam(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value;
  return v && UUID.test(v) ? v.toLowerCase() : null;
}
