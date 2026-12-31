// What a parent types for a gift: for points, or for a streak (docs/adr/0171, 0181). The server checks the
// same again (set_gift(), set_streak_gift()).
import {
  GIFT_DAYS_MAX,
  GIFT_DAYS_MIN,
  GIFT_POINTS_MAX,
  GIFT_POINTS_MIN,
  GIFT_TITLE_MAX,
  type KidRewards,
} from '@ig-skool/shared';

/** What a gift is promised for. */
export type GiftGoal = 'points' | 'streak';

export interface GiftDraft {
  title: string;
  /** Points, or days in a row. */
  target: number;
}

export interface OpenGift extends GiftDraft {
  reached: boolean;
}

const LIMITS = {
  points: { min: GIFT_POINTS_MIN, max: GIFT_POINTS_MAX },
  streak: { min: GIFT_DAYS_MIN, max: GIFT_DAYS_MAX },
} as const;

/** The open gift of a goal; null without one. */
export function openGift(rewards: KidRewards, goal: GiftGoal): OpenGift | null {
  if (goal === 'points') {
    const { gift } = rewards;
    return gift && { title: gift.title, target: gift.points, reached: gift.reached_at !== null };
  }
  const gift = rewards.streak_gift;
  return gift && { title: gift.title, target: gift.days, reached: gift.reached_at !== null };
}

/** The least and the most a new gift can ask for: always more than the child has. */
export function giftRange(goal: GiftGoal, have: number): { least: number; most: number } {
  const { min, max } = LIMITS[goal];
  return { least: Math.max(min, have + 1), most: max };
}

/** The gift, or null while something is missing or out of range. */
export function readGift(
  goal: GiftGoal,
  title: string,
  target: string,
  have: number,
): GiftDraft | null {
  const name = title.trim();
  if (name.length === 0 || name.length > GIFT_TITLE_MAX || !/^\d{1,5}$/.test(target.trim()))
    return null;
  const wanted = Number(target);
  const { least, most } = giftRange(goal, have);
  return wanted >= least && wanted <= most ? { title: name, target: wanted } : null;
}

/** How far the child is, 0 to 1. */
export function giftProgress(have: number, wanted: number): number {
  return Math.min(1, Math.max(0, have / wanted));
}
