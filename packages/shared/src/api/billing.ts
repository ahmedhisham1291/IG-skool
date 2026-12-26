// Payments (docs/adr/0085): the family rules in one place, for billing-state and the apps. Pure: the server decides access with can_access_lesson(); this only reads its facts.
// While app_settings.free_period is true every answer here is "open" and nothing is required.
import { z } from 'zod';

/** Pro 3 is the highest level: a family pays for at most 3 kids. */
export const MAX_PRO_LEVEL = 3;

/** `trial` is a free week given before 26 December 2026: it runs to its end, no new one is given (adr 0127). */
export const KID_ACCESS_KINDS = ['trial', 'pro', 'grant', 'none'] as const;
export type KidAccessKind = (typeof KID_ACCESS_KINDS)[number];

const timestamp = z.string().min(1).max(64);

/** One kid of the family as family_billing_state() gives it, in profile creation order. */
export const familyKidFacts = z.object({
  id: z.uuid(),
  first_name: z.string().nullable(),
  created_at: timestamp,
  access: z.enum(KID_ACCESS_KINDS),
  access_ends_at: timestamp.nullable(),
});

/** family_billing_state() in SQL. */
export const familyBillingFacts = z.object({
  free_period: z.boolean(),
  max_kids: z.number().int().min(1),
  subscription: z
    .object({
      level: z.number().int().min(1).max(MAX_PRO_LEVEL),
      billing_interval: z.enum(['month', 'year']),
      provider: z.string().nullable(),
      status: z.string(),
      current_period_end: timestamp.nullable(),
      grace_ends_at: timestamp.nullable(),
      pending_level: z.number().int().nullable(),
      auto_renew: z.boolean(),
    })
    .nullable(),
  kids: z.array(familyKidFacts),
});
export type FamilyBillingFacts = z.infer<typeof familyBillingFacts>;

/** The family's live Pro level; 0 when it is not paying. */
export function liveLevel(facts: FamilyBillingFacts): number {
  return facts.subscription?.level ?? 0;
}

/** The level a family of `kids` kids must hold; null above Pro 3 (it must delete profiles first). */
export function levelNeeded(kids: number): number | null {
  if (kids <= 0) return 0;
  return kids <= MAX_PRO_LEVEL ? kids : null;
}

// billing-grant ----------------------------------------------------------------------------------

/** An admin makes one kid Pro, or takes that back; a paid subscription is never touched. */
export const billingGrantRequest = z.strictObject({
  kid_id: z.uuid(),
  pro: z.boolean(),
  /** When the grant ends; left out or null: until an admin removes it. Ignored on removal. */
  ends_at: z.iso.datetime({ offset: true }).nullish(),
  /** Kept in audit_log, which parents and kids cannot read. */
  reason: z.string().trim().min(3).max(300),
});
export const billingGrantResponse = z.object({
  ok: z.literal(true),
  /** False when there was no grant to remove. */
  changed: z.boolean(),
});

// billing-state ----------------------------------------------------------------------------------

export const billingStateRequest = z.strictObject({});

/** The kid's answer: open or "ask your parent". Never a price, a level or a sibling. */
export const kidBillingState = z.object({
  role: z.literal('kid'),
  access: z.enum(['open', 'ask_parent']),
  /** When the current access ends, if it ends; null while the free period is on. */
  ends_at: timestamp.nullable(),
});

export const parentBillingState = z.object({
  role: z.literal('parent'),
  free_period: z.boolean(),
  level: z.number().int().min(0).max(MAX_PRO_LEVEL),
  /** apple, paymob, google or mock; null when not paying. */
  route: z.string().nullable(),
  status: z.string().nullable(),
  renews_at: timestamp.nullable(),
  pending_level: z.number().int().nullable(),
  /** The level the family's kids need now; null above Pro 3. */
  level_needed: z.number().int().min(0).max(MAX_PRO_LEVEL).nullable(),
  max_kids: z.number().int().min(1),
  kids: z.array(
    z.object({
      id: z.uuid(),
      first_name: z.string().nullable(),
      access: z.enum(KID_ACCESS_KINDS),
      open: z.boolean(),
      access_ends_at: timestamp.nullable(),
    }),
  ),
});

export const billingStateResponse = z.discriminatedUnion('role', [
  kidBillingState,
  parentBillingState,
]);
export type BillingStateResponse = z.infer<typeof billingStateResponse>;
export type KidBillingState = z.infer<typeof kidBillingState>;
export type ParentBillingState = z.infer<typeof parentBillingState>;

/** The parent's view of the family facts. */
export function parentStateFrom(facts: FamilyBillingFacts): ParentBillingState {
  const sub = facts.subscription;
  return {
    role: 'parent',
    free_period: facts.free_period,
    level: liveLevel(facts),
    route: sub?.provider ?? null,
    status: sub?.status ?? null,
    renews_at: sub?.current_period_end ?? null,
    pending_level: sub?.pending_level ?? null,
    level_needed: levelNeeded(facts.kids.length),
    max_kids: facts.max_kids,
    kids: facts.kids.map((k) => ({
      id: k.id,
      first_name: k.first_name,
      access: k.access,
      open: facts.free_period || k.access !== 'none',
      access_ends_at: k.access_ends_at,
    })),
  };
}

/** One kid's view of the family facts; null when the kid is not in the family. */
export function kidStateFrom(facts: FamilyBillingFacts, kidId: string): KidBillingState | null {
  const kid = facts.kids.find((k) => k.id === kidId);
  if (!kid) return null;
  if (facts.free_period) return { role: 'kid', access: 'open', ends_at: null };
  const open = kid.access !== 'none';
  return {
    role: 'kid',
    access: open ? 'open' : 'ask_parent',
    ends_at: open ? kid.access_ends_at : null,
  };
}
