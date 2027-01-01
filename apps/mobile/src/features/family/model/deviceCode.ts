// The code for a new device: how long it has left, and how it is shown. The lifetime is the
// server's (adr 0005); the time that passed is counted from the code's arrival, so a phone whose
// clock is wrong shows it for as long as any other (docs/adr/0142).
import type { DeviceCodeResponse } from '@ig-skool/shared';
import { elapsedMs, type DeviceTime } from '@/lib/deviceTime';

export interface IssuedCode {
  code: string;
  /** How long the code lives, as of its arrival. */
  lifetimeMs: number;
  /** When the app received it. */
  issuedAt: DeviceTime;
  /** When the server made it, by the server's clock: a later sign-in of the child used it. */
  madeAt: number;
  /** The child has signed in since; the code is used up. */
  used?: boolean;
}

const LIFETIME_S = 600;
/** One more look for a sign-in of the last second, after the time is up. */
const LAST_LOOK_MS = 8_000;

/** The answer as it arrived at `at`. A server that names no lifetime yet: worked out from its time. */
export function toIssuedCode(answer: DeviceCodeResponse, at: DeviceTime): IssuedCode {
  const { code, expires_in_s: seconds, expires_at: expiresAt } = answer;
  const lifetimeMs = seconds === undefined ? Date.parse(expiresAt) - at.wall : seconds * 1000;
  const madeAt = Date.parse(expiresAt) - (seconds ?? LIFETIME_S) * 1000;
  return { code, lifetimeMs, issuedAt: at, madeAt };
}

function msLeft(issued: IssuedCode, now: DeviceTime): number {
  return Math.max(0, issued.lifetimeMs - elapsedMs(issued.issuedAt, now));
}

/** Whole seconds left, never below 0. */
export function secondsLeft(issued: IssuedCode, now: DeviceTime): number {
  return Math.ceil(msLeft(issued, now) / 1000);
}

/** The share of the lifetime left, 0 to 1. */
export function shareLeft(issued: IssuedCode, now: DeviceTime): number {
  return issued.lifetimeMs > 0 ? msLeft(issued, now) / issued.lifetimeMs : 0;
}

/** Whether the child's device, both times by the server's clock, signed in with this code. */
export function usedBy(issued: IssuedCode, device: { startedAt: string } | null | undefined) {
  return issued.used === true || (!!device && Date.parse(device.startedAt) > issued.madeAt);
}

/** Whether to go on counting and asking if the child has signed in. */
export function stillWatched(issued: IssuedCode, now: DeviceTime): boolean {
  return !issued.used && elapsedMs(issued.issuedAt, now) < issued.lifetimeMs + LAST_LOOK_MS;
}

export type CodeState = 'none' | 'live' | 'used' | 'expired';

export function codeState(issued: IssuedCode | null, now: DeviceTime): CodeState {
  if (!issued) return 'none';
  if (issued.used) return 'used';
  return secondsLeft(issued, now) > 0 ? 'live' : 'expired';
}

/** The digits one by one for a screen reader: "4 8 2 9 1 3". */
export function spokenCode(code: string): string {
  return code.split('').join(' ');
}
