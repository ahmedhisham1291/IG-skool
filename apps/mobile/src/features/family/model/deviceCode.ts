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
}

/** The answer as it arrived at `at`. A server that names no lifetime yet: worked out from its time. */
export function toIssuedCode(answer: DeviceCodeResponse, at: DeviceTime): IssuedCode {
  const { code, expires_in_s: seconds, expires_at: expiresAt } = answer;
  const lifetimeMs = seconds === undefined ? Date.parse(expiresAt) - at.wall : seconds * 1000;
  return { code, lifetimeMs, issuedAt: at };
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

/** The digits one by one for a screen reader: "4 8 2 9 1 3". */
export function spokenCode(code: string): string {
  return code.split('').join(' ');
}
