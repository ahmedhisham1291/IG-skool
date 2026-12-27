// What the functions a signed-out parent calls with a WhatsApp number share (docs/adr/0131): the
// switch, the bot check, the limits per client address, and answers that take the same time
// whether or not the number belongs to an account.
import { AppError } from '@ig-skool/shared';
import { passHolds } from './captcha.ts';
import { addressNetwork } from './client_address.ts';
import type { PublicCtx } from './public_handler.ts';
import { enforceRateLimit } from './rate_limit.ts';
import { parentWhatsappOn } from './second_step.ts';

/**
 * Calls per client address and network. Wide, because the website calls from its own server and
 * all its visitors share that address; the limits per number and the bot check are the narrow ones.
 */
export const PUBLIC_CALLS = {
  address: { max: 300, windowS: 3600 },
  network: { max: 1000, windowS: 3600 },
} as const;

/** Refuses while WhatsApp is not offered. */
export async function openPublicCall(ctx: PublicCtx): Promise<void> {
  if (!(await parentWhatsappOn(ctx))) throw new AppError('not_configured');
}

/**
 * Counts the call. Where a robot pass is asked for, call this after requireCaptcha(): all visitors
 * of the website share one address, and calls with a made-up pass must not use up their limit.
 */
export async function countPublicCall(ctx: PublicCtx, name: string): Promise<void> {
  await enforceRateLimit(ctx.store, `${name}:addr:${ctx.clientAddress}`, [PUBLIC_CALLS.address]);
  await enforceRateLimit(ctx.store, `${name}:net:${addressNetwork(ctx.clientAddress)}`, [
    PUBLIC_CALLS.network,
  ]);
}

export async function requireCaptcha(ctx: PublicCtx, token: string | undefined): Promise<void> {
  if (!ctx.captcha) return;
  if (!token || !(await passHolds(ctx.captcha, token))) throw new AppError('captcha_failed');
}

/**
 * Runs `work` and answers no sooner than `floorMs` after the start, a failure included: what a
 * known number costs more (Auth's password check, a send) does not show in the answer's time.
 */
export async function atLeast<T>(
  floorMs: number,
  work: () => Promise<T>,
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((done) => setTimeout(done, ms)),
): Promise<T> {
  const floor = sleep(floorMs);
  try {
    return await work();
  } finally {
    await floor;
  }
}
