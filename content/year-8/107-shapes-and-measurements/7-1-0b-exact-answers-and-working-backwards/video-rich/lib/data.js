// Every number in the lesson Exact answers and working backwards, worked out here and checked
// against what the voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const PI = Math.PI;
  // The first digits of a long decimal, cut and not rounded, as the calculator shows them.
  const cut = (n, d = 3) => (Math.floor(n * 10 ** d) / 10 ** d).toFixed(d) + '…';
  const dp = (n, d = 1) => n.toFixed(d);
  const fromD = (d) => ({ d, r: d / 2, A: (d / 2) ** 2 }); // C = d π, A = A π
  const fromA = (A) => {
    const q = A / PI,
      r = Math.sqrt(q);
    return { A, q: cut(q), r: cut(r), r1: dp(r), q1: dp(q), C1: dp(2 * r * PI) };
  };
  const fromC = (C) => {
    const d = C / PI,
      r = d / 2;
    return { C, d: cut(d), r: cut(r), A1: dp(PI * r * r) };
  };
  const exact = { ...fromD(20), C1: dp(20 * PI) };
  const paint = { ...fromA(48), check: dp(PI * 3.9 ** 2) };
  const tin = fromA(75);
  const stage = fromC(25);
  const early = { ...fromA(60), r2: cut(Math.sqrt(60 / PI), 2), wrong: dp(2 * 4.4 * PI) };
  const partA = fromD(26);
  const partB = { ...fromA(6), r2: cut(Math.sqrt(6 / PI), 2) };
  const partC = fromC(18);

  const same = (name, got, want) => got.join() === want || fail(`${name}: ${got.join()}`);
  same('20 pi', [exact.r, exact.A, exact.C1], '10,100,62.8');
  same('48', [paint.q, paint.r, paint.r1, paint.q1, paint.check], '15.278…,3.908…,3.9,15.3,47.8');
  same('75', [tin.r, tin.r1], '4.886…,4.9');
  same('25', [stage.d, stage.r, stage.A1], '7.957…,3.978…,49.7');
  same('60', [early.r2, early.r1, early.wrong, early.C1], '4.37…,4.4,27.6,27.5');
  same('a', [partA.r, partA.A], '13,169');
  same('b', [partB.q, partB.r2, partB.r1], '1.909…,1.38…,1.4');
  same('c', [partC.d, partC.r, partC.A1], '5.729…,2.864…,25.8');
  root.D = { exact, paint, tin, stage, early, partA, partB, partC };
})(typeof window !== 'undefined' ? window : globalThis);
