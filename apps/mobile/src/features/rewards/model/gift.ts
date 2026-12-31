// What a parent types for a gift. The server checks the same again (set_gift()).
import { GIFT_POINTS_MAX, GIFT_POINTS_MIN, GIFT_TITLE_MAX } from '@ig-skool/shared';

export interface GiftDraft {
  title: string;
  points: number;
}

/** The fewest points a new gift can ask for: more than the child has. */
export function fewestPoints(have: number): number {
  return Math.max(GIFT_POINTS_MIN, have + 1);
}

/** The gift, or null while something is missing or out of range. */
export function readGift(title: string, points: string, have: number): GiftDraft | null {
  const name = title.trim();
  if (name.length === 0 || name.length > GIFT_TITLE_MAX || !/^\d{1,5}$/.test(points.trim()))
    return null;
  const wanted = Number(points);
  return wanted >= fewestPoints(have) && wanted <= GIFT_POINTS_MAX
    ? { title: name, points: wanted }
    : null;
}

/** How far the child is, 0 to 1. */
export function giftProgress(have: number, wanted: number): number {
  return Math.min(1, Math.max(0, have / wanted));
}
