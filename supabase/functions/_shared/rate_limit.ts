// Rate limits on check_rate_limit() in SQL. Every window counts the call.
import { AppError } from '@ig-skool/shared';
import type { Store } from './ports.ts';

export interface Limit {
  max: number;
  windowS: number;
}

/** Throws rate_limited when any of the limits for the key is exceeded. */
export async function enforceRateLimit(
  store: Store,
  key: string,
  limits: readonly Limit[],
): Promise<void> {
  for (const limit of limits) {
    const ok = await store.rateLimit(`${key}:${limit.windowS}`, limit.max, limit.windowS);
    if (!ok) throw new AppError('rate_limited');
  }
}
