// Every number in the Factors lesson, worked out here by testing each whole number in order
// (the method the video teaches) and checked against the approved answers. The page stops if
// any result differs. Runs in the browser and in Node (captions.mjs, voice tools).
(function (root) {
  // Test 1, 2, 3, ... in order; stop when the number tested meets the partner of the last pair.
  function ladder(n) {
    const steps = [];
    let last = Infinity;
    for (let k = 1; k < last; k++) {
      if (n % k === 0) {
        const p = n / k;
        steps.push({ k, ok: true, p, square: k === p });
        last = p;
        if (k === p) break;
      } else steps.push({ k, ok: false, q: Math.floor(n / k), r: n % k });
    }
    const pairs = steps.filter((s) => s.ok);
    const factors = [...new Set(pairs.flatMap((s) => [s.k, s.p]))].sort((a, b) => a - b);
    return { n, steps, pairs, factors };
  }
  // Brute force, to check the ladder: every k from 1 to n that divides n.
  const brute = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((k) => n % k === 0);
  const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

  const D = {
    hook: { players: 24, tryTeam: 5, q: Math.floor(24 / 5), r: 24 % 5 },
    f24: ladder(24),
    f120: ladder(120),
    f100: ladder(100),
    f48: ladder(48),
    f90: ladder(90),
  };
  // Nadeen's shortcut: keep halving 48 while the result is even, then stop.
  D.halving = [48];
  while (D.halving.at(-1) % 2 === 0) D.halving.push(D.halving.at(-1) / 2);
  D.missed = D.f48.factors.filter((x) => !D.halving.includes(x));

  const APPROVED = {
    24: [1, 2, 3, 4, 6, 8, 12, 24],
    120: [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 24, 30, 40, 60, 120],
    100: [1, 2, 4, 5, 10, 20, 25, 50, 100],
    48: [1, 2, 3, 4, 6, 8, 12, 16, 24, 48],
    90: [1, 2, 3, 5, 6, 9, 10, 15, 18, 30, 45, 90],
  };
  const bad = [];
  for (const [n, want] of Object.entries(APPROVED)) {
    const L = D[`f${n}`];
    if (!same(L.factors, want)) bad.push(`factors of ${n}`);
    if (!same(brute(+n), want)) bad.push(`brute ${n}`);
    for (const s of L.pairs) if (s.k * s.p !== +n) bad.push(`pair ${s.k} x ${s.p}`);
  }
  // the fails said in the narration, with their remainders
  const fails = (n) =>
    D[`f${n}`].steps
      .filter((s) => !s.ok)
      .map((s) => `${s.k}r${s.r}`)
      .join(',');
  if (fails(120) !== '7r1,9r3,11r10') bad.push('fails 120 ' + fails(120));
  if (fails(100) !== '3r1,6r4,7r2,8r4,9r1') bad.push('fails 100 ' + fails(100));
  if (fails(90) !== '4r2,7r6,8r2') bad.push('fails 90 ' + fails(90));
  if (fails(48) !== '5r3,7r6') bad.push('fails 48 ' + fails(48));
  if (!D.f100.pairs.at(-1).square || D.f100.pairs.at(-1).k !== 10) bad.push('10 x 10');
  if (D.hook.q !== 4 || D.hook.r !== 4) bad.push('24 / 5');
  if (D.halving.join(',') !== '48,24,12,6,3') bad.push('halving');
  if (D.missed.join(',') !== '1,2,4,8,16') bad.push('missed');
  if (D.f120.factors.length !== 16 || D.f100.factors.length !== 9 || D.f90.factors.length !== 12)
    bad.push('counts');
  // 24 players in 4 teams of 6: the end of the story
  if (24 / 4 !== 6) bad.push('teams');
  if (bad.length) throw new Error('data.js: wrong answers: ' + bad.join('; '));
  root.D = D;
})(typeof window !== 'undefined' ? window : globalThis);
