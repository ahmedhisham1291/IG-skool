// Every number of the Equally likely outcomes lesson, counted here from the outcomes themselves
// and checked against what the voice says. The page stops if one differs. Browser and Node.
(function (root) {
  const same = (got, want, what) => {
    if (got !== want) throw new Error(`data: ${what}: ${got}, the voice says ${want}`);
  };
  const D6 = [1, 2, 3, 4, 5, 6];
  const pairs = (a, b) => a.flatMap((x) => b.map((y) => [x, y]));
  const dice = pairs(D6, D6);
  const count = (list, f) => list.filter(f).length;
  const total = ([a, b]) => a + b;
  same(dice.length, 36, 'two dice');
  same(
    count(dice, ([a, b]) => a !== 1 && b !== 1),
    25,
    'neither is 1',
  );
  same(
    count(dice, (p) => total(p) === 7),
    6,
    'sevens',
  );
  same(
    count(dice, (p) => total(p) === 12),
    1,
    'twelves',
  );
  same(
    count(dice, (p) => total(p) < 5),
    6,
    'less than 5',
  );
  [2, 3, 4].forEach((v, i) =>
    same(
      count(dice, (p) => total(p) === v),
      i + 1,
      `totals of ${v}`,
    ),
  );
  same(new Set(dice.map(total)).size, 11, 'different totals');
  same(6 * 6, 36, '6/36 = 1/6');
  same(2 * 18, 36, '2/36 = 1/18');
  const spin = pairs([1, 2, 3, 4, 5], [1, 2, 3]);
  same(spin.length, 15, 'two spinners');
  same(spin.filter((p) => total(p) === 5).join(' '), '2,3 3,2 4,1', 'totals of 5');
  same(3 * 5, 15, '3/15 = 1/5');
  // The throws of the race on screen (the story: camel 7 is ahead, camel 12 has not moved).
  const race = [
    [3, 4],
    [2, 3],
    [6, 1],
    [4, 4],
    [5, 2],
    [2, 4],
    [1, 6],
    [6, 3],
    [2, 5],
    [1, 3],
    [4, 3],
    [5, 5],
  ];
  same(
    count(race, (p) => total(p) === 7),
    6,
    'race: camel 7',
  );
  same(
    count(race, (p) => total(p) === 12),
    0,
    'race: camel 12',
  );
  root.D = { D6, dice, spin, total, race };
})(typeof window !== 'undefined' ? window : globalThis);
