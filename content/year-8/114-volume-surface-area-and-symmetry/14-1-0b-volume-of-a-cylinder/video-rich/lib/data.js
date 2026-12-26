// Every number in the Volume of a cylinder lesson, worked out here and checked against what the
// voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const dp = (v, n) => v.toFixed(n);
  const vol = (r, h) => Math.PI * r * r * h;
  const radius = (v, h) => Math.sqrt(v / Math.PI / h);
  const tin = { r: 4, h: 11 };
  tin.area = dp(Math.PI * 16, 2);
  tin.volume = dp(vol(tin.r, tin.h), 1);
  const cheese = { d: 14, r: 14 / 2, h: 3 };
  cheese.volume = dp(vol(cheese.r, cheese.h), 1);
  const mug = { volume: 500, h: 9 };
  mug.r2 = dp(mug.volume / Math.PI / mug.h, 2);
  mug.r = dp(radius(mug.volume, mug.h), 1);
  const balm = { mm: 4, r: 4 / 10, h: 10 };
  balm.wrong = dp(vol(balm.mm, balm.h), 1);
  balm.volume = dp(vol(balm.r, balm.h), 1);
  const partA = { r: 8, h: 5, volume: dp(vol(8, 5), 1) };
  const partB = { volume: 340, h: 7 };
  partB.r2 = dp(partB.volume / Math.PI / partB.h, 2);
  partB.r = dp(radius(partB.volume, partB.h), 1);
  const partC = { r: 5.5, h: 14, side: 6, litres: 1.1 };
  partC.vase = Math.round(vol(partC.r, partC.h));
  partC.cube = partC.side ** 3;
  partC.water = Math.round(partC.litres * 1000);
  partC.total = partC.cube + partC.water;
  partC.spare = partC.vase - partC.total;
  const D = { tin, cheese, mug, balm, partA, partB, partC };
  const spoken = [
    [tin.area, '50.27'],
    [tin.volume, '552.9'],
    [cheese.volume, '461.8'],
    [mug.r2, '17.68'],
    [mug.r, '4.2'],
    [balm.wrong, '502.7'],
    [balm.volume, '5.0'],
    [partA.volume, '1005.3'],
    [partB.r2, '15.46'],
    [partB.r, '3.9'],
    [partC.vase, 1330],
    [partC.cube, 216],
    [partC.water, 1100],
    [partC.total, 1316],
    [partC.spare, 14],
  ];
  for (const [a, b] of spoken) if (a !== b) throw new Error(`data: ${a} is not ${b}`);
  root.D = D;
})(typeof window !== 'undefined' ? window : globalThis);
