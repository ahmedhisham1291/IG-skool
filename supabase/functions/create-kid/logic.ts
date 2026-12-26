// create-kid: a parent adds a kid account, with no password: the kid signs in with a one-time
// code from the parent (adr 0025). The parent's acceptance of the guardian consent text is
// stored in `consents`, linked to the new kid; without it no kid is made. Only the current
// version of `consent.guardian`, read here, is accepted (adr 0033).
//
// The family limit is the `family.max_kids` setting (10, adr 0127). A new kid gets no free week:
// without Pro it has the free lessons.
import {
  AppError,
  type FamilyBillingFacts,
  MAX_KIDS_PER_FAMILY,
  kidAuthEmail,
} from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import type { BillingStore } from '../_shared/billing_ports.ts';
import { input, type output } from './schema.ts';

/** Most kids one family may have while `family.max_kids` is not set (packages/shared). */
export const MAX_KIDS = MAX_KIDS_PER_FAMILY;

/** n random bytes as hex, from the platform's secure source. */
function randomHex(n: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}

async function familyFacts(billing: BillingStore, parentId: string): Promise<FamilyBillingFacts> {
  const facts = await billing.familyFacts(parentId);
  if (!facts) throw new AppError('forbidden');
  return facts;
}

function isFull(facts: FamilyBillingFacts): boolean {
  return facts.kids.length >= facts.max_kids;
}

function familyFull(facts: FamilyBillingFacts): AppError {
  return new AppError('conflict', `A family can have at most ${facts.max_kids} kids.`);
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'create-kid',
  guard: { roles: ['parent'] },
  input,
  // Room for a whole family of 10 in one sitting, with some mistakes.
  rateLimit: [{ max: 20, windowS: 3600 }],
  async run(ctx, body) {
    const { store, auth, caller } = ctx;
    if (body.consent_text_version === '') throw new AppError('consent_required');
    const current = await store.currentConsentVersion();
    if (current === null) throw new AppError('not_configured', 'No guardian consent text.');
    if (body.consent_text_version !== current) throw new AppError('consent_outdated');

    const facts = await familyFacts(ctx.billing, caller.id);
    if (isFull(facts)) throw familyFull(facts);
    if (await store.usernameExists(body.username)) throw new AppError('username_taken');

    let created: { id: string } | null;
    try {
      created = await auth.createUser({
        email: kidAuthEmail(randomHex(16)),
        appMetadata: {
          role: 'kid',
          username: body.username,
          parent_id: caller.id,
          display_name: body.first_name,
        },
      });
    } catch (error) {
      // check_family_kid_limit() refuses a kid that a concurrent call made one too many.
      const now = await familyFacts(ctx.billing, caller.id);
      if (isFull(now)) throw familyFull(now);
      throw error;
    }
    if (!created) throw new AppError('username_taken');

    try {
      await store.updateProfile(created.id, { school_year: body.school_year });
      await store.insertConsent({
        parent_id: caller.id,
        kid_id: created.id,
        text_version: body.consent_text_version,
      });
      await ctx.billing.recomputeFamily(caller.id);
    } catch (error) {
      // No year or consent stored, or the family's places not settled, so no kid either.
      await auth.deleteUser(created.id);
      throw error;
    }
    await audit(store, caller, 'kid.create', 'profiles', created.id, {
      consent_text_version: body.consent_text_version,
      school_year: body.school_year,
    });
    return { kid: { id: created.id, username: body.username, first_name: body.first_name } };
  },
};
