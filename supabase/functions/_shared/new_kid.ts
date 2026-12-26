// Making a kid account, the one path for create-kid (a parent, or an admin for the admin's own
// account) and admin-create-kid (an admin, under a parent; adr 0128). The caller has passed its
// guard; the parent's id comes from the session or was checked by the function. No kid is left
// without a consent row: when a step after the auth user fails, the user is deleted again.
import {
  AppError,
  type CreateKidRequest,
  type FamilyBillingFacts,
  kidAuthEmail,
} from '@ig-skool/shared';
import type { Ctx } from './handler.ts';
import type { Consent } from './ports.ts';

/** n random bytes as hex, from the platform's secure source. */
function randomHex(n: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}

/** Only the current guardian consent version is accepted (adr 0033). */
export async function requireCurrentConsent(ctx: Ctx, version: string): Promise<void> {
  if (version === '') throw new AppError('consent_required');
  const current = await ctx.store.currentConsentVersion();
  if (current === null) throw new AppError('not_configured', 'No guardian consent text.');
  if (version !== current) throw new AppError('consent_outdated');
}

function familyFull(facts: FamilyBillingFacts): AppError | null {
  return facts.kids.length >= facts.max_kids
    ? new AppError('conflict', `A family can have at most ${facts.max_kids} kids.`)
    : null;
}

/** Throws when the parent's family has no place left. */
async function requireRoom(ctx: Ctx, parentId: string): Promise<void> {
  const facts = await ctx.billing.familyFacts(parentId);
  if (!facts) throw new AppError('forbidden');
  const full = familyFull(facts);
  if (full) throw full;
}

export interface NewKid {
  parentId: string;
  /** False for an admin's own kids: no family limit and no paid places (adr 0128). */
  family: boolean;
  body: CreateKidRequest;
  /** How the consent was given; its parent is always `parentId`. */
  consent: Pick<Consent, 'method' | 'recorded_by'>;
}

export async function makeKid(ctx: Ctx, kid: NewKid): Promise<{ id: string }> {
  const { store, auth } = ctx;
  const { parentId, family, body } = kid;
  await requireCurrentConsent(ctx, body.consent_text_version);
  if (family) await requireRoom(ctx, parentId);
  if (await store.usernameExists(body.username)) throw new AppError('username_taken');

  let created: { id: string } | null;
  try {
    created = await auth.createUser({
      email: kidAuthEmail(randomHex(16)),
      appMetadata: {
        role: 'kid',
        username: body.username,
        parent_id: parentId,
        display_name: body.first_name,
      },
    });
  } catch (error) {
    // check_family_kid_limit() refuses a kid that a concurrent call made one too many.
    if (family) await requireRoom(ctx, parentId);
    throw error;
  }
  if (!created) throw new AppError('username_taken');

  try {
    await store.updateProfile(created.id, { school_year: body.school_year });
    await store.insertConsent({
      parent_id: parentId,
      kid_id: created.id,
      text_version: body.consent_text_version,
      ...kid.consent,
    });
    if (family) await ctx.billing.recomputeFamily(parentId);
  } catch (error) {
    // No year or consent stored, or the family's places not settled, so no kid either.
    await auth.deleteUser(created.id);
    throw error;
  }
  return created;
}
