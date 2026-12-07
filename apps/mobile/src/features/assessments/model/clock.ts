// The exam countdown runs on the server's clock. start-attempt returns `server_now`; from then
// the app adds the time that has passed on the device. Two device clocks measure that time: the
// monotonic one (immune to the user changing the time) and the wall clock (which keeps running
// while the phone sleeps). The larger of the two is used, so the timer never shows more time
// than the server will allow.

export interface DeviceTime {
  /** Monotonic milliseconds (performance.now()). */
  mono: number;
  /** Wall-clock milliseconds (Date.now()). */
  wall: number;
}

export interface ServerClock {
  serverAtMs: number;
  at: DeviceTime;
}

/** Ticks of the countdown come from here; tests pass their own. */
export function deviceTime(): DeviceTime {
  const mono = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return { mono, wall: Date.now() };
}

export function syncClock(serverNowIso: string, at: DeviceTime): ServerClock {
  const serverAtMs = Date.parse(serverNowIso);
  if (!Number.isFinite(serverAtMs)) throw new Error('server_now is not a time');
  return { serverAtMs, at };
}

/** The server's time now, as well as the app can know it. */
export function serverNow(clock: ServerClock, now: DeviceTime): number {
  const mono = now.mono - clock.at.mono;
  const wall = now.wall - clock.at.wall;
  return clock.serverAtMs + Math.max(mono, wall, 0);
}

/** Milliseconds left before the deadline; negative once it has passed. */
export function timeLeftMs(deadlineIso: string, clock: ServerClock, now: DeviceTime): number {
  return Date.parse(deadlineIso) - serverNow(clock, now);
}

/** The last minute turns the timer arc from sky to danger. */
export const LAST_MINUTE_MS = 60_000;

export function timerTone(leftMs: number): 'sky' | 'danger' {
  return leftMs <= LAST_MINUTE_MS ? 'danger' : 'sky';
}

/** Share of the time limit still left, 0 to 1: the arc empties as time runs. */
export function timeLeftShare(leftMs: number, totalMs: number): number {
  if (totalMs <= 0) return 0;
  return Math.min(1, Math.max(0, leftMs / totalMs));
}

/** "12:05", or "1:02:05" past an hour. Seconds round up, so 0:00 means time is up. */
export function formatClock(leftMs: number): string {
  const total = Math.max(0, Math.ceil(leftMs / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

/** Whole minutes for a time limit: "20 minutes". */
export function minutesOf(seconds: number): number {
  return Math.max(1, Math.round(seconds / 60));
}
