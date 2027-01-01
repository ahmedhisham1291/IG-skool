// How the questions of a lesson quiz are shared out over its places (docs/adr/0187). A place is a
// slot of docs/adr/0115: each try shows one question of each, so a quiz of SHOWN slots shows SHOWN
// questions however many its bank holds. Every alternative of a slot carries the same marks.

/** One kind of question: alternatives that were written together. */
const sizeOf = (slot) => slot.reduce((n, kind) => n + kind.length, 0);

/** Slots per mark value: in proportion to the questions, at least one, and two questions a slot while they last. */
export function shares(counts, shown) {
  const out = counts.map(() => 1);
  const room = (i, least) => Math.floor(counts[i] / least) > out[i];
  for (let used = counts.length; used < shown; used += 1) {
    const all = counts.map((_, i) => i);
    const open = all.filter((i) => room(i, 2));
    const from = open.length > 0 ? open : all.filter((i) => room(i, 1));
    if (from.length === 0) break;
    const best = from.reduce((a, b) => (counts[b] / out[b] > counts[a] / out[a] ? b : a));
    out[best] += 1;
  }
  return out;
}

/** `kinds` of equal marks over `n` slots: a kind stays in one slot unless there are too few kinds. */
function fill(kinds, n) {
  const parts = kinds.map((k) => [...k]);
  while (parts.length < n) {
    parts.sort((a, b) => b.length - a.length);
    const big = parts.shift();
    const half = Math.ceil(big.length / 2);
    parts.push(big.slice(0, half), big.slice(half));
  }
  const slots = Array.from({ length: n }, () => []);
  parts
    .map((part, order) => ({ part, order }))
    .sort((a, b) => b.part.length - a.part.length || a.order - b.order)
    .forEach(({ part }) => {
      const smallest = slots.reduce((a, b) => (sizeOf(b) < sizeOf(a) ? b : a));
      smallest.push(part);
    });
  const flat = slots.map((slot) => slot.flat());
  // No place keeps a single question, which would come back on every try, while another has three.
  for (;;) {
    const small = flat.find((s) => s.length === 1);
    const big = flat.reduce((a, b) => (b.length > a.length ? b : a));
    if (!small || big.length < 3) return flat;
    small.push(big.pop());
  }
}

/** The slots of a quiz: lists of questions `{ ref, marks }`, easiest marks first. */
export function share(kinds, shown) {
  const total = sizeOf(kinds);
  if (total <= shown) return kinds.flat().map((q) => [q]);
  const marks = [...new Set(kinds.map((k) => k[0].marks))].sort((a, b) => a - b);
  const of = marks.map((m) => kinds.filter((k) => k[0].marks === m));
  const n = shares(
    of.map((k) => sizeOf(k)),
    shown,
  );
  return of.flatMap((k, i) => fill(k, n[i]));
}

/**
 * A question alone in its slot comes back on every try. So an added question joins it from a slot
 * that has three or more, and counts for as many marks there; the nearest marks first.
 */
export function withCompany(slots, mayMove) {
  const out = slots.map((slot) => [...slot]);
  if (out.every((slot) => slot.length === 1)) return out;
  for (const lone of out.filter((slot) => slot.length === 1)) {
    const { marks } = lone[0];
    const donors = out
      .filter((slot) => slot.length > 2 && slot.some((q) => mayMove(q.ref)))
      .sort(
        (a, b) =>
          Math.abs(a[0].marks - marks) - Math.abs(b[0].marks - marks) || b.length - a.length,
      );
    if (donors.length === 0) continue;
    const at = donors[0].findLastIndex((q) => mayMove(q.ref));
    const [moved] = donors[0].splice(at, 1);
    lone.push({ ...moved, marks });
  }
  return out;
}
