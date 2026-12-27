// Every number in the lesson "Stem-and-leaf diagrams: build and read", worked out here and checked
// against what the voice says. The page stops if any result differs. Runs in the browser and in Node
// (check-numbers.mjs).
(function (root) {
  const eq = (got, want, what) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${what}: ${JSON.stringify(got)}, the voice says ${want}`);
  };
  const sort = (a) => [...a].sort((p, q) => p - q);
  const mode = (a) => {
    const n = (v) => a.filter((x) => x === v).length;
    const best = Math.max(...a.map(n));
    return [...new Set(a.filter((v) => n(v) === best))];
  };
  const median = (a) => {
    const s = sort(a),
      h = s.length / 2;
    return s.length % 2 ? s[Math.floor(h)] : (s[h - 1] + s[h]) / 2;
  };
  const range = (a) => Math.max(...a) - Math.min(...a);
  // The leaves of every stem, in the order given.
  const rows = (a, stems) =>
    stems.map((s) => a.filter((v) => Math.floor(v / 10) === s).map((v) => v % 10));
  // Keepy-ups, in the order they were played.
  const kicks = [23, 41, 7, 32, 28, 52, 19, 38, 26, 32, 44, 21];
  const kickStems = [0, 1, 2, 3, 4, 5];
  const inOrder = sort(kicks);
  eq(kicks.length, 12, 'players');
  eq(rows(kicks, kickStems)[2], [3, 8, 6, 1], 'stem 2, not in order');
  eq(rows(inOrder, kickStems)[2], [1, 3, 6, 8], 'stem 2, in order');
  eq(mode(kicks), [32], 'the mode');
  eq(
    [inOrder[5], inOrder[6], median(kicks)],
    [28, 32, 30],
    'the sixth, the seventh and the median',
  );
  eq([Math.max(...kicks), Math.min(...kicks), range(kicks)], [52, 7, 45], 'the range');
  eq(
    inOrder.filter((v) => v > 30),
    [32, 32, 38, 41, 44, 52],
    'more than thirty',
  );
  // Spelling points of ten students.
  const spell = [12, 15, 25, 25, 28, 35, 35, 35, 39, 41];
  const spellStems = [1, 2, 3, 4];
  eq([spell.length, spell.filter((v) => v % 10 === 5).length], [10, 6], 'ten students, six fives');
  eq(
    [15, 25, 35].map((v) => spell.filter((x) => x === v).length),
    [1, 2, 3],
    'one, two and three',
  );
  eq([mode(spell), spell.includes(5)], [[35], false], 'the mode is 35, nobody has 5');
  // Typing times of fourteen students, in seconds.
  const typing = [41, 45, 48, 50, 52, 56, 59, 61, 63, 63, 63, 70, 72, 74];
  const typingStems = [4, 5, 6, 7];
  eq([typing.length, mode(typing)], [14, [63]], 'fourteen students, the mode');
  eq(
    [typing[6], typing[7], median(typing)],
    [59, 61, 60],
    'the seventh, the eighth and the median',
  );
  eq([range(typing), typing.filter((v) => v > 60).length], [33, 7], 'range, and more than 60');
  root.D = { kicks, kickStems, inOrder, spell, spellStems, typing, typingStems };
  Object.assign(root.D, { rows, mode, median, range });
})(typeof window !== 'undefined' ? window : globalThis);
