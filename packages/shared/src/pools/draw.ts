// The draw of one attempt (docs/adr/0115): one question per slot, preferring questions the kid has
// not seen in earlier attempts of the same assessment, then the least recently seen; the order of
// the slots is shuffled. An assessment without alternatives keeps its questions and their order.
// start-attempt runs it once per attempt and stores the result (attempts.question_ids), so a
// resumed attempt, its marking and its review all use exactly the questions drawn here.
import { groupSlots, isPooled, type SlotItem } from './slots.ts';

/** A number in [0, 1), like Math.random; the functions pass a cryptographic source. */
export type RandomSource = () => number;

/** When the kid last saw each question in this assessment: question id to epoch milliseconds. */
export type SeenAt = ReadonlyMap<string, number>;

/** The earlier attempts of the kid at this assessment, as the draw needs them. */
export interface EarlierAttempt {
  started_at: string;
  question_ids?: readonly string[] | null;
}

/** When each question was last shown in the earlier attempts. */
export function lastSeen(attempts: readonly EarlierAttempt[]): Map<string, number> {
  const seen = new Map<string, number>();
  for (const a of attempts) {
    const at = Date.parse(a.started_at);
    for (const id of a.question_ids ?? []) seen.set(id, Math.max(seen.get(id) ?? at, at));
  }
  return seen;
}

function randomIndex(length: number, random: RandomSource): number {
  return Math.min(length - 1, Math.floor(random() * length));
}

/** One item of a list that is never empty (each slot holds at least one question). */
function pick<T>(items: readonly T[], random: RandomSource): T {
  const item = items[randomIndex(items.length, random)];
  if (item === undefined) throw new Error('pick from an empty list');
  return item;
}

/** Fisher and Yates: every order equally likely. */
function shuffled<T>(items: readonly T[], random: RandomSource): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1, random);
    const a = out[i] as T;
    out[i] = out[j] as T;
    out[j] = a;
  }
  return out;
}

/** One of the items seen longest ago. */
function pickOldest<T extends SlotItem>(items: readonly T[], at: SeenAt, random: RandomSource): T {
  const oldest = Math.min(...items.map((item) => at.get(item.id) ?? 0));
  return pick(
    items.filter((item) => (at.get(item.id) ?? 0) === oldest),
    random,
  );
}

/**
 * One alternative of a slot: an unseen one at random; else one only met elsewhere, the longest ago
 * (docs/adr/0191); else one of the least recently seen in this assessment.
 */
function chooseFrom<T extends SlotItem>(
  slot: readonly T[],
  seen: SeenAt,
  random: RandomSource,
  met: SeenAt,
): T {
  const unseen = slot.filter((item) => !seen.has(item.id));
  const fresh = unseen.filter((item) => !met.has(item.id));
  if (fresh.length > 0) return pick(fresh, random);
  if (unseen.length > 0) return pickOldest(unseen, met, random);
  return pickOldest(slot, seen, random);
}

/**
 * The questions of a new attempt, in the order the kid sees them. Without alternatives: every
 * question in its authored order, as before pools. With them: one per slot, slots shuffled.
 * `met` holds the questions the kid met outside this assessment, for an exam.
 */
export function drawQuestions<T extends SlotItem>(
  items: readonly T[],
  seen: SeenAt,
  random: RandomSource,
  met: SeenAt = new Map(),
): T[] {
  if (!isPooled(items)) return groupSlots(items).flat();
  const chosen = groupSlots(items).map((slot) => chooseFrom(slot, seen, random, met));
  return shuffled(chosen, random);
}

/**
 * The questions of an attempt from the assessment's current items: the drawn ids in their order
 * (questions removed from the assessment since are left out), or every item for an attempt that
 * recorded no draw (started before adr 0047).
 */
export function attemptItems<T extends SlotItem>(
  items: readonly T[],
  drawn: readonly string[] | null | undefined,
): T[] {
  if (!drawn) return groupSlots(items).flat();
  const byId = new Map(items.map((item) => [item.id, item]));
  return drawn.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });
}
