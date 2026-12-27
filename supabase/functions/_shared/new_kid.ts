// Making a kid account, the one path for create-kid (a parent, or an admin for the admin's own
// account) and admin-create-kid (an admin, under a parent; adr 0130). The caller has passed its
// guard; the parent's id comes from the session or was checked by the function. No kid exists
// without a consent row: the database stores the two in one transaction (adr 0130), so a call that
// failed here made the whole kid or none, and the same request sent again answers with it.
import {
  AppError,
  type CreateKidRequest,
  type FamilyBillingFacts,
  kidAuthEmail,
} from '@ig-skool/shared';
import type { Ctx } from './handler.ts';
import type { KidAppMetadata } from './ports.ts';

/** How long the same request may come again and get the kid it made. */
const REPEAT_WINDOW_MS = 60 * 60 * 1000;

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
  /** False for an admin's own kids: no family limit and no paid places (adr 0130). */
  family: boolean;
  body: CreateKidRequest;
  /** Who adds the kid: the parent, or the admin who records the parent's consent. */
  by: string;
}

export async function makeKid(ctx: Ctx, kid: NewKid): Promise<{ id: string }> {
  const { store, auth } = ctx;
  const { parentId, family, body } = kid;
  await requireCurrentConsent(ctx, body.consent_text_version);
  const appMetadata: KidAppMetadata = {
    role: 'kid',
    username: body.username,
    parent_id: parentId,
    display_name: body.first_name,
    new_kid: {
      by: kid.by,
      school_year: body.school_year,
      consent_text_version: body.consent_text_version,
    },
  };
  try {
    if (family) await requireRoom(ctx, parentId);
    if (await store.usernameExists(body.username)) throw new AppError('username_taken');
    const email = kidAuthEmail(randomHex(16));
    const created = await auth.createUser({ email, appMetadata });
    if (!created) throw new AppError('username_taken');
    return created;
  } catch (error) {
    // This request may have made the kid already: Auth's answer was lost, now or the last time, or
    // the request came twice. That kid has the username and may have the family's last place.
    const made = await store.findNewKid(
      appMetadata,
      new Date(ctx.now().getTime() - REPEAT_WINDOW_MS),
    );
    if (made) return made;
    // check_family_kid_limit() refuses a kid that a concurrent call made one too many.
    if (family) await requireRoom(ctx, parentId);
    throw error;
  }
}
