// Every number in the Surface area of a cylinder lesson, worked out here and checked against what
// the voice says. Runs in the browser and in Node (check-numbers.mjs). The lesson keeps two decimal
// places on the way and rounds at the end; `exact` proves that this gives the same final digit.
(function (root) {
  const two = (v) => Math.round(v * 100) / 100;
  const exact = (r, h) => 2 * Math.PI * r * (r + h);
  const closed = (r, h) => {
    const q = { r, d: 2 * r, h };
    q.circle = two(Math.PI * r * r);
    q.around = two(Math.PI * q.d);
    q.side = two(q.around * h);
    q.total = (2 * q.circle + q.side).toFixed(1);
    if (q.total !== exact(r, h).toFixed(1)) throw new Error(`data: ${r}, ${h} rounds differently`);
    return q;
  };
  const tin = closed(4, 12);
  const small = closed(3, 10);
  const tube = { d: 5, l: 18 };
  tube.area = Number((Math.PI * tube.d * tube.l).toPrecision(3));
  tube.around = two(Math.PI * tube.d);
  const bare = closed(5, 7);
  bare.wrong = two(bare.circle + bare.side).toFixed(2);
  const partA = { r: 6, h: 9 };
  partA.circle = (Math.PI * 36).toFixed(1);
  partA.around = (Math.PI * 12).toFixed(1);
  partA.side = (partA.around * partA.h).toFixed(1);
  partA.total = (2 * partA.circle + Number(partA.side)).toFixed(1);
  if (partA.total !== exact(6, 9).toFixed(1)) throw new Error('data: part a rounds differently');
  const label = { d: 9, h: 10, W: 90, H: 50 };
  label.around = two(Math.PI * label.d);
  label.across = Math.floor(label.W / label.around);
  label.up = Math.floor(label.H / label.h);
  label.n = label.across * label.up;
  // the other way round (labels standing on end) gives fewer
  label.other = Math.floor(label.W / label.h) * Math.floor(label.H / label.around);
  const trick = { k: 11 };
  trick.sum = 1 + trick.k;
  trick.coef = 2 * trick.sum;
  const D = { tin, small, tube, bare, partA, label, trick };
  const spoken = [
    [tin.circle, 50.27],
    [tin.around, 25.13],
    [tin.side, 301.56],
    [tin.total, '402.1'],
    [small.circle, 28.27],
    [small.around, 18.85],
    [small.side, 188.5],
    [small.total, '245.0'],
    [tube.area, 283],
    [bare.circle, 78.54],
    [bare.side, 219.94],
    [bare.total, '377.0'],
    [partA.circle, '113.1'],
    [partA.around, '37.7'],
    [partA.side, '339.3'],
    [partA.total, '565.5'],
    [label.around, 28.27],
    [label.across, 3],
    [label.up, 5],
    [label.n, 15],
    [trick.coef, 24],
  ];
  for (const [a, b] of spoken) if (a !== b) throw new Error(`data: ${a} is not ${b}`);
  if (tin.around / tin.d <= 3) throw new Error('data: more than three times');
  if (label.other >= label.n) throw new Error('data: labels on end');
  root.D = D;
})(typeof window !== 'undefined' ? window : globalThis);
