// Every number in the lesson Areas of compound shapes, worked out here and checked against what the
// voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const fail = (m) => {
    throw new Error('data: ' + m);
  };
  const PI = Math.PI;
  const round = (n) => Math.round(n * 1e6) / 1e6;
  const dp = (n, d = 1) => n.toFixed(d);
  const cut = (n, d = 1) => (Math.floor(n * 10 ** d) / 10 ** d).toFixed(d) + '…';
  const semi = (r) => (PI * r * r) / 2;
  const disc = (r) => PI * r * r;
  const front = { w: 40, h: 50, r: 20, A: 40 * 50, B: cut(semi(20)), all: dp(40 * 50 + semi(20)) };
  // The arm, an L: A stands on the left end of B.
  const bend = (w, h, a, b) => ({
    w,
    h,
    a,
    b,
    up: h - b,
    A: a * (h - b),
    B: w * b,
    all: a * (h - b) + w * b,
  });
  const arm = { ...bend(24, 30, 9, 8), wrong: 9 * 30 + 24 * 8, corner: 9 * 8 };
  const face = {
    d: 30,
    r: 15,
    w: 12,
    h: 5,
    hole: 60,
    disc: cut(disc(15)),
    all: dp(disc(15) - 60),
    wrong: dp(disc(15) + 60),
  };
  const stage = {
    w: 7.8,
    h: 3.9,
    r: 1.95,
    A: round(7.8 * 3.9),
    B: cut(semi(1.95), 2),
    all: dp(7.8 * 3.9 + semi(1.95)),
  };
  const near = { w: 8, h: 4, r: 2, pi: 3, A: 32, B: 6, all: 38 };
  const foot = { w: 14, h: 10, r: 5, A: 140, B: cut(disc(5)), all: dp(140 + disc(5)) };
  const partA = { w: 9, h: 6, r: 3, A: 54, B: cut(semi(3)), all: dp(54 + semi(3)) };
  const partB = { s: 10, r: 3, A: 100, B: cut(disc(3)), all: dp(100 - disc(3)) };
  const partC = bend(13, 11, 5, 4);

  const same = (name, got, want) => got.join() === want || fail(`${name}: ${got.join()}`);
  same('front', [front.w / 2, front.A, front.B, front.all], '20,2000,628.3…,2628.3');
  same('arm', [arm.up, arm.A, arm.B, arm.all], '22,198,192,390');
  same('arm twice', [arm.wrong - arm.all], String(arm.corner));
  same(
    'face',
    [face.d / 2, face.w * face.h, face.disc, face.all, face.wrong],
    '15,60,706.8…,646.9,766.9',
  );
  same('stage', [stage.h / 2, stage.A, stage.B, stage.all], '1.95,30.42,5.97…,36.4');
  same(
    'near',
    [
      Math.round(stage.w),
      Math.round(stage.h),
      near.w * near.h,
      (near.pi * near.r ** 2) / 2,
      near.A + near.B,
    ],
    '8,4,32,6,38',
  );
  same('foot', [foot.h / 2, foot.w * foot.h, foot.B, foot.all], '5,140,78.5…,218.5');
  same('a', [partA.h / 2, partA.w * partA.h, partA.B, partA.all], '3,54,14.1…,68.1');
  same('b', [partB.s ** 2, partB.B, partB.all], '100,28.2…,71.7');
  same('c', [partC.up, partC.A, partC.B, partC.all], '7,35,52,87');
  root.D = { front, arm, face, stage, near, foot, partA, partB, partC };
})(typeof window !== 'undefined' ? window : globalThis);
