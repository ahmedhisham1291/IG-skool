// The one-time codes that let a kid sign in on a new device: made by device-code (shown in the
// parent's app) or sent to the parent's WhatsApp by register-session, and checked by
// register-session. Codes last 10 minutes, lock after 5 wrong tries, and only the newest works.
import { AppError } from '@ig-skool/shared';
import {
  CODE_MAX_TRIES,
  CODE_SEND_LIMITS,
  CODE_TTL_MS,
  generateCode,
  hashCode,
  timingSafeEqual,
  toE164,
} from './codes.ts';
import type { Deps } from './handler.ts';
import { enforceRateLimit } from './rate_limit.ts';

/** Makes a new app code for the kid, ending any older one. Returns the code to show once. */
export async function issueAppCode(
  ctx: Deps,
  kidId: string,
  parentId: string,
): Promise<{ code: string; expiresAt: string }> {
  await enforceRateLimit(ctx.store, `code-send:kid:${kidId}`, CODE_SEND_LIMITS);
  const now = ctx.now();
  const code = generateCode();
  const expiresAt = new Date(now.getTime() + CODE_TTL_MS).toISOString();
  await ctx.store.expireCodes(kidId, now);
  await ctx.store.insertCode({
    kid_id: kidId,
    created_by: parentId,
    code_hash: await hashCode(code, kidId, ctx.codeSecret),
    channel: 'app',
    expires_at: expiresAt,
  });
  return { code, expiresAt };
}

/** The parent's verified WhatsApp number (from their phone factor), or null. */
export async function parentWhatsApp(ctx: Deps, parentId: string): Promise<string | null> {
  if (!ctx.codeSender) return null;
  const factors = await ctx.auth.listFactors(parentId);
  const phone = factors.find(
    (f) => f.type === 'phone' && f.status === 'verified' && f.phone,
  )?.phone;
  return phone ? toE164(phone) : null;
}

/** Sends a WhatsApp code to the parent's number and records it. */
export async function sendWhatsAppCode(
  ctx: Deps,
  kidId: string,
  parentId: string,
  phone: string,
): Promise<void> {
  await enforceRateLimit(ctx.store, `code-send:parent:${parentId}`, CODE_SEND_LIMITS);
  await ctx.codeSender!.send(phone);
  const now = ctx.now();
  await ctx.store.expireCodes(kidId, now);
  await ctx.store.insertCode({
    kid_id: kidId,
    created_by: kidId,
    code_hash: null,
    channel: 'whatsapp',
    expires_at: new Date(now.getTime() + CODE_TTL_MS).toISOString(),
  });
}

/**
 * Checks a code against the kid's newest code and uses it up. Throws code_expired (none, expired
 * or already used), code_locked (5 wrong tries) or code_invalid (wrong, tries left).
 */
export async function consumeCode(
  ctx: Deps,
  kidId: string,
  parentId: string,
  code: string,
): Promise<void> {
  const now = ctx.now();
  const row = await ctx.store.latestCode(kidId);
  if (!row || row.used_at || new Date(row.expires_at).getTime() <= now.getTime()) {
    throw new AppError('code_expired');
  }
  // The try is taken before the check, so guesses sent in parallel cannot pass the lock.
  const tries = await ctx.store.claimCodeTry(row.id, CODE_MAX_TRIES);
  if (tries === null) throw new AppError('code_locked');

  let right: boolean;
  if (row.channel === 'app') {
    right = timingSafeEqual(await hashCode(code, kidId, ctx.codeSecret), row.code_hash ?? '');
  } else {
    const phone = await parentWhatsApp(ctx, parentId);
    right = phone !== null && (await ctx.codeSender!.check(phone, code));
  }
  if (!right) {
    throw new AppError(tries >= CODE_MAX_TRIES ? 'code_locked' : 'code_invalid');
  }
  if (!(await ctx.store.useCode(row.id, now))) throw new AppError('code_expired');
}
