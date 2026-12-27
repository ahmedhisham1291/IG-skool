import { useEffect, useState } from 'react';
import { deviceTime, type DeviceTime } from '@/lib/deviceTime';

/** The phone's time now, updated every `ms` while `active`: for countdowns. */
export function useNow(active: boolean, ms = 1000): DeviceTime {
  const [now, setNow] = useState(deviceTime);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setNow(deviceTime()), ms);
    return () => clearInterval(timer);
  }, [active, ms]);
  return now;
}
