// Every number in the Simplifying ratios lesson, worked out here and checked against what the voice
// says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const hcf = (list) => list.reduce(gcd);
  const over = (list, k) => list.map((v) => v / k);
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  const ratio = (names, n) => ({ names, n, h: hcf(n), out: over(n, hcf(n)) });
  const party = ratio(['chocolates', 'toffees'], [18, 24]);
  const works = [2, 3, 4, 5, 6].filter((k) => party.n.every((v) => v % k === 0));
  const school = ratio(['balloons', 'stickers', 'sweets'], [14, 21, 35]);
  const fair = { ...ratio(['toffees', 'chocolates'], [96, 72]), by: [2, 4, 3] };
  fair.rows = fair.by.reduce((rows, k) => [...rows, over(rows.at(-1), k)], [fair.n]);
  fair.bags = fair.by.reduce((b, k) => [...b, b.at(-1) * k], [1]);
  const slip = { ...ratio(['pens', 'pencils', 'rubbers'], [12, 18, 9]), tried: 6 };
  slip.wrong = [slip.n[0] / slip.tried, slip.n[1] / slip.tried, slip.n[2]];
  slip.needs = slip.tried * slip.n[2];
  const beads = { ...ratio(['red', 'blue', 'green'], [24, 36, 20]), trap: hcf([24, 36]) };
  const roses = ratio(['white', 'red'], [12, 28]);

  if (party.h !== 6 || !same(party.out, [3, 4])) fail('18:24 = 3:4');
  if (!same(works, [2, 3, 6]) || 18 % 4 !== 2 || 24 / 4 !== 6 || 18 % 5 === 0) fail('2, 3 and 6');
  if (school.h !== 7 || !same(school.out, [2, 3, 5])) fail('14:21:35 = 2:3:5');
  const rows = [
    [96, 72],
    [48, 36],
    [12, 9],
    [4, 3],
  ];
  if (!fair.rows.every((r, i) => same(r, rows[i])) || !same(fair.bags, [1, 2, 8, 24]))
    fail('stages');
  if (fair.h !== 24 || !same(fair.out, [4, 3])) fail('96:72 = 4:3');
  if (slip.h !== 3 || !same(slip.out, [4, 6, 3])) fail('12:18:9 = 4:6:3');
  if (!same(slip.wrong, [2, 3, 9]) || slip.needs !== 54 || 9 % 6 === 0) fail('the slip');
  if (beads.h !== 4 || !same(beads.out, [6, 9, 5]) || beads.trap !== 12 || 20 % 12 === 0)
    fail('beads');
  if (roses.h !== 4 || !same(roses.out, [3, 7])) fail('12:28 = 3:7');
  root.D = { party, works, school, fair, slip, beads, roses };
})(typeof window !== 'undefined' ? window : globalThis);
