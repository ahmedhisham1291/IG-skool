// Which books and chapters of the Learn page are open (docs/adr/0112). Everything starts
// collapsed; what the kid opens is remembered on the device, per kid, and nowhere else. Pure.

/** The open parts, by key; a part not listed is closed. */
export type OpenState = Readonly<Record<string, true>>;

/** At most this many keys are kept: far more than the books and chapters of every year. */
export const OPEN_KEYS_MAX = 400;

export const bookKey = (subjectId: string, book: string | null) => `b:${subjectId}:${book ?? ''}`;
export const chapterKey = (sectionId: string) => `c:${sectionId}`;

export function isOpen(state: OpenState, key: string): boolean {
  return state[key] === true;
}

/** The state with `key` opened or closed. */
export function toggled(state: OpenState, key: string): OpenState {
  if (isOpen(state, key)) {
    const next: Record<string, true> = { ...state };
    delete next[key];
    return next;
  }
  const keys = Object.keys(state);
  if (keys.length >= OPEN_KEYS_MAX) return state;
  return { ...state, [key]: true };
}

/** The stored text read back; anything unexpected gives the all-collapsed start. */
export function parseOpenState(text: string | null): OpenState {
  if (!text) return {};
  try {
    const value: unknown = JSON.parse(text);
    if (!Array.isArray(value)) return {};
    const keys = value
      .filter((k): k is string => typeof k === 'string' && /^[bc]:[\w: -]{1,200}$/.test(k))
      .slice(0, OPEN_KEYS_MAX);
    return Object.fromEntries(keys.map((k) => [k, true as const]));
  } catch {
    return {};
  }
}

export function serializeOpenState(state: OpenState): string {
  return JSON.stringify(Object.keys(state));
}
