import { useEffect, useState } from 'react';
import { deviceTime, timeLeftMs, type DeviceTime, type ServerClock } from '../model/clock';

const TICK_MS = 250;

/**
 * Milliseconds left before `deadlineAt` on the server's clock, updated four times a second.
 * `onTick` runs with each update (the exam checks there that its clock can still be trusted).
 * A new clock counts at once, not from the next tick.
 */
export function useCountdown(
  deadlineAt: string,
  clock: ServerClock,
  now: () => DeviceTime = deviceTime,
  onTick?: () => void,
): number {
  const [tick, setTick] = useState(() => ({ clock, left: timeLeftMs(deadlineAt, clock, now()) }));
  useEffect(() => {
    const id = setInterval(() => {
      setTick({ clock, left: timeLeftMs(deadlineAt, clock, now()) });
      onTick?.();
    }, TICK_MS);
    return () => clearInterval(id);
  }, [deadlineAt, clock, now, onTick]);
  return tick.clock === clock ? tick.left : timeLeftMs(deadlineAt, clock, now());
}
