// The slots of a chapter exam (docs/adr/0188). `kinds` are lists of questions that were written
// together, such as the four sets of numbers of a template. One slot never splits a kind, so an
// attempt asks each kind once at most.

/** The marks that the slots with one lesson alone give to each lesson. */
function marksOf(groups) {
  const out = new Map();
  for (const g of groups)
    if (g.of.size === 1) {
      const [lesson] = g.of;
      out.set(lesson, (out.get(lesson) ?? 0) + g.marks);
    }
  return out;
}

const join = (a, b) => ({
  marks: a.marks,
  list: [...a.list, ...b.list],
  of: new Set([...a.of, ...b.of]),
});

/**
 * Joins the two groups that fit together best, of those that `open` allows: two groups of one lesson,
 * of the lesson that has most marks above its share. Two lessons share a slot only when nothing else
 * is left.
 */
function joinTwo(groups, open, shareOf, lacks) {
  const has = marksOf(groups);
  const all = groups.reduce((n, g) => n + g.marks, 0);
  const cost = (a, b) => {
    // A slot that the quizzes know by heart is filled up with questions of the exams alone first.
    const mends = lacks(a) + lacks(b) - lacks(join(a, b));
    const size = a.list.length + b.list.length - 2000 * mends;
    const both = new Set([...a.of, ...b.of]);
    if (both.size === 1) {
      const [lesson] = both;
      return size - 1000 * (has.get(lesson) / all - shareOf(lesson));
    }
    const lastOfLesson = [a, b].some((g) => g.of.size === 1 && has.get([...g.of][0]) === g.marks);
    return size + 400 + (lastOfLesson ? 10_000 : 0);
  };
  let best;
  for (let i = 0; i < groups.length; i += 1)
    for (let j = i + 1; j < groups.length; j += 1) {
      const [a, b] = [groups[i], groups[j]];
      if (a.marks !== b.marks || !open(a, b)) continue;
      const c = cost(a, b);
      if (!best || c < best.c) best = { c, i, j };
    }
  if (!best) return undefined;
  const rest = groups.filter((_, i) => i !== best.i && i !== best.j);
  return [...rest, join(groups[best.i], groups[best.j])];
}

/**
 * Slots that hold every question: `mix.get(marks)` slots of each marks, easiest first. `shareOf` is
 * the part of the marks that a lesson should have (0 to 1), `least` the questions of a slot, and
 * `onlyHere` tells a question that no quiz holds: a slot should have two (docs/adr/0191).
 */
export function arrange(kinds, mix, lessonOf, shareOf, least, onlyHere = () => true) {
  let groups = kinds.map((k) => ({ marks: k[0].marks, list: k, of: new Set(k.map(lessonOf)) }));
  const lacks = (g) => Math.max(0, 2 - g.list.filter(onlyHere).length);
  const count = (m) => groups.filter((g) => g.marks === m).length;
  // A slot needs a question for every attempt. Groups with fewer fill one another up first, so that
  // as many slots as possible are left; what is still too small then joins a full one.
  const isSmall = (g) => g.list.length < least;
  const small = (a, b) => isSmall(a) || isSmall(b);
  const exact = (a, b) => isSmall(a) && isSmall(b) && a.list.length + b.list.length <= least;
  const both = (a, b) => isSmall(a) && isSmall(b);
  const tooMany = (a) => count(a.marks) > (mix.get(a.marks) ?? 0);
  for (const open of [exact, both, small, tooMany])
    for (let next = groups; next; next = joinTwo(groups, open, shareOf, lacks)) groups = next;
  const wrong = [...new Set([...mix.keys(), ...groups.map((g) => g.marks)])]
    .filter((m) => count(m) !== (mix.get(m) ?? 0))
    .map((m) => `${count(m)} slots of ${m} marks, the exam needs ${mix.get(m) ?? 0}`);
  if (wrong.length > 0) throw new Error(wrong.join('; '));
  return groups.sort((a, b) => a.marks - b.marks).map((g) => g.list);
}
