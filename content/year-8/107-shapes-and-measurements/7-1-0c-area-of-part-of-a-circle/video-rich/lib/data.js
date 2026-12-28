// Every number in the lesson Area of part of a circle, worked out here and checked against what the
// voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const PI = Math.PI;
  const dp = (n, d = 1) => n.toFixed(d);
  const cut = (n, d) => (Math.floor(n * 10 ** d) / 10 ** d).toFixed(d) + '…';
  // A part of a circle of radius r: share is 1/2 or 1/4.
  const piece = (d, share) => ({ d, r: d / 2, sq: (d / 2) ** 2, area: PI * (d / 2) ** 2 * share });
  const half = piece(29, 1 / 2);
  half.show = dp(half.area);
  const est = { d: 30, r: 15, sq: 225, three: 675, about: 340 };
  const quarter = piece(42, 1 / 4);
  quarter.show = dp(quarter.area);
  const more = Math.round(quarter.area - half.area);
  const table = {
    d: 1.6,
    arc: cut((PI * 1.6) / 2, 2),
    all: dp((PI * 1.6) / 2 + 1.6),
    lights: dp((PI * 1.6) / 2),
  };
  const pi = { d: 16, r: 8, sq: 64, A: 32, arc: 8 }; // 32 pi and 8 pi + 16
  const slip = { r: 7.25, show: dp(PI * 7.25 ** 2) }; // half of the radius
  const partA = { ...piece(18, 1 / 2) };
  partA.show = dp(partA.area);
  const partB = { r: 6, sq: 36, A: 9 };
  const partC = { r: 5, d: 10, arc: cut(5 * PI, 1), all: dp(5 * PI + 10) };

  const same = (name, got, want) => got.join() === want || fail(`${name}: ${got.join()}`);
  same('half', [half.r, half.sq, half.show], '14.5,210.25,330.3');
  same(
    'estimate',
    [est.d / 2, est.r ** 2, 3 * est.sq, Math.round(est.three / 20) * 10],
    '15,225,675,340',
  );
  same('quarter', [quarter.r, quarter.sq, quarter.show, more], '21,441,346.4,16');
  same('table', [table.arc, table.all, table.lights], '2.51…,4.1,2.5');
  same('pi', [pi.d / 2, pi.r ** 2, pi.sq / 2, pi.d / 2], '8,64,32,8');
  same('slip', [half.r / 2, slip.show, dp(half.area / 2)], '7.25,165.1,165.1');
  same('a', [partA.r, partA.sq, partA.show], '9,81,127.2');
  same('b', [partB.r ** 2, partB.sq / 4], '36,9');
  same('c', [2 * partC.r, partC.arc, partC.all], '10,15.7…,25.7');
  root.D = { half, est, quarter, more, table, pi, slip, partA, partB, partC };
})(typeof window !== 'undefined' ? window : globalThis);
