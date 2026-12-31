// Points and the parent's gift (docs/adr/0171): the answer of kid_rewards() and the limits of
// set_gift() in SQL.
import { z } from 'zod';

export const REWARDS_RPC = {
  read: 'kid_rewards',
  setGift: 'set_gift',
  removeGift: 'remove_gift',
  giveGift: 'give_gift',
} as const;

/** Same limits as the checks of the `gifts` table. */
export const GIFT_TITLE_MAX = 60;
export const GIFT_POINTS_MIN = 50;
export const GIFT_POINTS_MAX = 20_000;

export const kidRewardsSchema = z.object({
  /** Earned and not yet spent on a given gift. */
  points: z.number().int(),
  gift: z
    .object({ title: z.string(), points: z.number().int(), reached_at: z.string().nullable() })
    .nullable(),
  given: z.array(
    z.object({
      id: z.uuid(),
      title: z.string(),
      points: z.number().int(),
      given_at: z.string(),
    }),
  ),
});
export type KidRewards = z.infer<typeof kidRewardsSchema>;
