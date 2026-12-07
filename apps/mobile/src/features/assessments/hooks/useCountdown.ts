import { useEffect, useState } from 'react';
import { deviceTime, timeLeftMs, type DeviceTime, type ServerClock } from '../model/clock';

const TICK_MS = 250;

/** Milliseconds left before `deadlineAt` on the server's clock, updated four times a second. */
export function useCountdown(
  deadlineAt: string,
  clock: ServerClock,
  now: () => DeviceTime = deviceTime,
): number {
  const [left, setLeft] = useState(() => timeLeftMs(deadlineAt, clock, now()));
  useEffect(() => {
    const id = setInterval(() => setLeft(timeLeftMs(deadlineAt, clock, now())), TICK_MS);
    return () => clearInterval(id);
  }, [deadlineAt, clock, now]);
  return left;
}
