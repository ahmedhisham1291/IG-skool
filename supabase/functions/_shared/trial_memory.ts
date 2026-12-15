// The free-week memory of deleted families (adr 0083, design 5.5): HMAC-SHA-256 hashes, with
// TRIAL_MEMORY_KEY, of a parent's normalised email, Apple or Google account subject and verified
// WhatsApp number. Only the hashes are stored (trial_memory, 12 months); no raw value is kept.
// Without the key nothing is hashed, remembered or looked up.
import type { Ctx } from './handler.ts';
import { verifiedNumber } from './second_step.ts';

export interface SignInFacts {
  email: string | null;
  /** Apple or Google identities: provider and the account's subject. */
  identities: { provider: string; subject: string }[];
  /** The verified WhatsApp number in E.164. */
  phone: string | null;
}

export async function importTrialMemoryKey(base64: string): Promise<CryptoKey> {
  const raw = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
}

function hex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** The labelled values that identify a parent across accounts. */
export function memoryValues(facts: SignInFacts): string[] {
  const values = new Set<string>();
  const email = facts.email?.trim().toLowerCase();
  if (email) values.add(`email:${email}`);
  for (const { provider, subject } of facts.identities) {
    if ((provider === 'apple' || provider === 'google') && subject) {
      values.add(`${provider}:${subject}`);
    }
  }
  if (facts.phone) values.add(`phone:${facts.phone}`);
  return [...values];
}

export async function memoryHashes(key: CryptoKey, facts: SignInFacts): Promise<string[]> {
  const encoder = new TextEncoder();
  return await Promise.all(
    memoryValues(facts).map(async (v) =>
      hex(await crypto.subtle.sign('HMAC', key, encoder.encode(v))),
    ),
  );
}

/** The caller's hashes, or none while TRIAL_MEMORY_KEY is not set. */
export async function callerMemoryHashes(ctx: Ctx): Promise<string[]> {
  if (!ctx.trialMemoryKey) return [];
  const [account, whatsapp] = await Promise.all([
    ctx.auth.getSignInFacts(ctx.caller.id),
    ctx.steps.getWhatsapp(ctx.caller.id),
  ]);
  return await memoryHashes(await ctx.trialMemoryKey, {
    ...account,
    phone: verifiedNumber(whatsapp),
  });
}
