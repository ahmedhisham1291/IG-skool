// Slots of a question pool (docs/adr/0115): each slot holds alternative questions of equal marks
// on the same skill, and an attempt shows one question per slot. A question without a slot is a
// slot of its own, so an assessment written before pools shows every question, as it always did.

/** What the slot rules need of an assessment item: the database row or a pack item. */
export interface SlotItem {
  /** The question's id (a database row) or its ref (a pack item). */
  id: string;
  /** Order in the assessment; slots follow the first position of their alternatives. */
  position: number;
  marks: number;
  /** The slot number; null or absent: a slot of its own. */
  slot?: number | null;
}

/** Highest slot number an assessment may use. */
export const POOL_SLOT_MAX = 100;

/** The items grouped by slot: slots in order of their first item, alternatives by position. */
export function groupSlots<T extends SlotItem>(items: readonly T[]): T[][] {
  const sorted = [...items].sort((a, b) => a.position - b.position || (a.id < b.id ? -1 : 1));
  const slots = new Map<string, T[]>();
  for (const item of sorted) {
    const key = item.slot == null ? `own:${item.id}` : `slot:${item.slot}`;
    const group = slots.get(key);
    if (group) group.push(item);
    else slots.set(key, [item]);
  }
  return [...slots.values()];
}

/** True when some slot holds more than one question: each attempt then draws its own set. */
export function isPooled(items: readonly SlotItem[]): boolean {
  return groupSlots(items).some((slot) => slot.length > 1);
}

/**
 * True when no attempt can ask a question of another one: every slot has a question for each allowed
 * attempt. The solutions of an attempt then give nothing of the next away (docs/adr/0193).
 */
export function neverRepeats(items: readonly SlotItem[], maxAttempts: number): boolean {
  return items.length > 0 && groupSlots(items).every((slot) => slot.length >= maxAttempts);
}

/** The marks one attempt totals: the marks of one alternative of each slot. */
export function attemptMarks(items: readonly SlotItem[]): number {
  return groupSlots(items).reduce((sum, slot) => sum + (slot[0]?.marks ?? 0), 0);
}

/** Slots whose alternatives carry different marks, by slot number: attempts would not compare. */
export function unevenSlots(items: readonly SlotItem[]): number[] {
  return groupSlots(items).flatMap((slot) => {
    const first = slot[0];
    return first?.slot != null && slot.some((i) => i.marks !== first.marks) ? [first.slot] : [];
  });
}
