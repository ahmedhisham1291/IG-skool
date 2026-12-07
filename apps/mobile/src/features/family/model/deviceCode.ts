// The code for a new device: how long it has left, and how it is shown. The lifetime is the
// server's (adr 0005): the app reads it from `expires_at` and never assumes it.

export interface IssuedCode {
  code: string;
  expiresAt: string;
  /** When the app received it: with expiresAt, the code's whole lifetime for the arc. */
  issuedAt: number;
}

/** Whole seconds left, never below 0. */
export function secondsLeft(expiresAt: string, now: number): number {
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000));
}

/** The share of the lifetime left, 0 to 1. */
export function shareLeft(issued: IssuedCode, now: number): number {
  const total = Date.parse(issued.expiresAt) - issued.issuedAt;
  if (!(total > 0)) return 0;
  return Math.min(1, Math.max(0, (Date.parse(issued.expiresAt) - now) / total));
}

/** "482 913": two groups of three, easier to read aloud. */
export function groupCode(code: string): string {
  return code.length === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : code;
}

/** The digits one by one for a screen reader: "4 8 2 9 1 3". */
export function spokenCode(code: string): string {
  return code.split('').join(' ');
}
