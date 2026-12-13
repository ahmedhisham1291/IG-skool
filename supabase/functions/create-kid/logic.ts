// create-kid: a parent adds a kid account, with no password: the kid signs in with a one-time
// code from the parent (adr 0025). The parent's acceptance of the guardian consent text is
// stored in `consents`, linked to the new kid; without it no kid is made.
import { AppError, MAX_KIDS_PER_FAMILY, kidAuthEmail } from '@ig-skool/shared';
import type { z } from 'zod';
import { audit } from '../_shared/audit.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

/** Most kids one family may have; the rule lives in packages/shared so the app shows it too. */
export const MAX_KIDS = MAX_KIDS_PER_FAMILY;

/** n random bytes as hex, from the platform's secure source. */
function randomHex(n: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'create-kid',
  guard: { roles: ['parent'] },
  input,
  rateLimit: [{ max: 10, windowS: 3600 }],
  async run(ctx, body) {
    const { store, auth, caller } = ctx;
    if (body.consent_text_version === '') throw new AppError('consent_required');

    const kids = await store.listKids(caller.id);
    if (kids.length >= MAX_KIDS)
      throw new AppError('conflict', `A family can have at most ${MAX_KIDS} kids.`);
    if (await store.usernameExists(body.username)) throw new AppError('username_taken');

    const created = await auth.createUser({
      email: kidAuthEmail(randomHex(16)),
      appMetadata: {
        role: 'kid',
        username: body.username,
        parent_id: caller.id,
        display_name: body.first_name,
      },
    });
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
