// The 6-digit codes our functions send by email (docs/adr/0136): how one is made, what is stored of
// it, how often one is sent, and the lock after 3 wrong ones (email-code, change-email).
import { AppError } from '@ig-skool/shared';
import type { Deps } from './handler.ts';
import { safeFailure } from './log_safe.ts';

/** Codes sent per address: the limits of the WhatsApp codes (CLAUDE.md). */
export const EMAIL_SENDS = [
  { max: 1, windowS: 60 },
  { max: 3, windowS: 15 * 60 },
  { max: 10, windowS: 24 * 60 * 60 },
] as const;

/**
 * Emails of email-code to all addresses together, as Auth was capped before (`rate_limit_email_sent`
 * in scripts/prod-env/configure.sh): a flood cannot use up the month's emails or the good name of
 * the sending domain.
 */
export const TOTAL_EMAIL_SENDS = { max: 500, windowS: 60 * 60 } as const;

/** HMAC-SHA-256 with a server secret that is not in the database, so a leaked table has no codes. */
export async function keyed(secret: string, text: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(text));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function newEmailCode(): string {
  // Values above the last full million are drawn again, so every code is equally likely.
  const limit = 4_294_000_000;
  let value: number;
  do value = crypto.getRandomValues(new Uint32Array(1))[0]!;
  while (value >= limit);
  return String(value % 1_000_000).padStart(6, '0');
}

function locked(seconds: number): AppError {
  return new AppError('email_code_locked', 'email_code_locked', { retryAfterS: seconds });
}

type StepDeps = Pick<Deps, 'steps'>;

/** Refuses while the account's email codes are locked. Asked before anything is counted or sent. */
export async function refuseWhileLocked(ctx: StepDeps, account: string): Promise<void> {
  const seconds = await ctx.steps.emailCodeLockedFor(account);
  if (seconds > 0) throw locked(seconds);
}

/** Keeps a new code. A lock that came in between wins. */
export async function keepEmailCode(
  ctx: StepDeps,
  account: string,
  codeHash: string,
  expiresAt: string,
): Promise<void> {
  if (!(await ctx.steps.saveEmailCode(account, codeHash, expiresAt)))
    await refuseWhileLocked(ctx, account);
}

/**
 * Passes for the right code only, which is then spent. `onLock` runs at the 3rd wrong try. Answers
 * how this try gives the code back when what follows fails; a newer code or a lock since then wins.
 */
export async function checkEmailCode(
  ctx: Pick<Deps, 'steps' | 'log'>,
  account: string,
  codeHash: string,
  onLock: () => Promise<void>,
): Promise<() => Promise<void>> {
  const tryId = crypto.randomUUID();
  const giveBack = async () => {
    try {
      await ctx.steps.restoreEmailCode(account, codeHash, tryId);
    } catch (error) {
      ctx.log.error('email-code.restore_failed', { ...safeFailure(error) });
    }
  };
  let tried;
  try {
    tried = await ctx.steps.tryEmailCode(account, codeHash, tryId);
  } catch (error) {
    // The code may have been right and only the answer lost. A wrong try gives nothing back, and
    // neither does a repeat of a code that another try used: the database knows this one's id.
    await giveBack();
    throw error;
  }
  if (tried.justLocked) await onLock();
  if (tried.result === 'locked') throw locked(tried.lockedForS);
  if (tried.result === 'expired') throw new AppError('code_expired');
  if (tried.result === 'wrong') throw new AppError('code_invalid');
  return giveBack;
}
