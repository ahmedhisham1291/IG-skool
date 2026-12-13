// create-kid: a parent adds a kid account, with no password: the kid signs in with a one-time
// code from the parent (adr 0025). The parent's acceptance of the guardian consent text is
// stored in `consents`, linked to the new kid; without it no kid is made. Only the current
// version of `consent.guardian`, read here, is accepted (adr 0033).
import { AppError, MAX_KIDS_PER_FAMILY, kidAuthEmail } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import type { Store } from '../_shared/ports.ts';
import { input, type output } from './schema.ts';

/** Most kids one family may have; the rule lives in packages/shared so the app shows it too. */
export const MAX_KIDS = MAX_KIDS_PER_FAMILY;

/** n random bytes as hex, from the platform's secure source. */
function randomHex(n: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}

async function familyIsFull(store: Store, parentId: string): Promise<boolean> {
  return (await store.listKids(parentId)).length >= MAX_KIDS;
}

function familyFull(): AppError {
  return new AppError('conflict', `A family can have at most ${MAX_KIDS} kids.`);
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'create-kid',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 10, windowS: 3600 }],
  async run(ctx, body) {
    const { store, auth, caller } = ctx;
    if (body.consent_text_version === '') throw new AppError('consent_required');
    const current = await store.currentConsentVersion();
    if (current === null) throw new AppError('not_configured', 'No guardian consent text.');
    if (body.consent_text_version !== current) throw new AppError('consent_outdated');

    if (await familyIsFull(ctx.store, caller.id)) throw familyFull();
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
      if (await familyIsFull(ctx.store, caller.id)) throw familyFull();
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
    } catch (error) {
      // No year or no consent stored, so no kid either.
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
