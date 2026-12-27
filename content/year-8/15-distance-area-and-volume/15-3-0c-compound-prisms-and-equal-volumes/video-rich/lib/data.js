// Every number in the lesson Compound prisms and equal volumes, worked out here and checked against
// what the voice says. Runs in the browser and in Node (check-numbers.mjs).
(function (root) {
  const is = (name, got, want) => {
    if (JSON.stringify(got) !== JSON.stringify(want))
      throw new Error(`data: ${name}: ${got}, the voice says ${want}`);
  };
  const cube = (e) => e ** 3;
  // The carton: w wide, a straight part h high with a roof r high on it, l long.
  const carton = { w: 6, h: 8, r: 5, l: 10 };
  const { w, h, r, l } = carton;
  Object.assign(carton, {
    floor: l * w,
    cuboid: l * w * h,
    tri: (w * r) / 2,
    roof: ((w * r) / 2) * l,
    rect: w * h,
    high: h + r,
    box: l * w * (h + r),
  });
  carton.front = carton.rect + carton.tri;
  carton.total = carton.cuboid + carton.roof;
  // A step a wide with a ramp b wide beside it, both h high and l long.
  const ramp = { a: 2, b: 3, h: 1, l: 4 };
  ramp.rect = ramp.a * ramp.h;
  ramp.tri = (ramp.b * ramp.h) / 2;
  ramp.front = ramp.rect + ramp.tri;
  ramp.total = ramp.front * ramp.l;
  const tri = (b, hh, ll) => ({ b, h: hh, l: ll, area: (b * hh) / 2, v: ((b * hh) / 2) * ll });
  const one = tri(8, 6, 5);
  const two = tri(8, 3, 10);
  const wax = { v: 210, e: 3, c: cube(3) };
  wax.n = Math.floor(wax.v / wax.c);
  wax.about = (wax.v / wax.c).toFixed(1);
  wax.eight = 8 * wax.c;
  wax.left = wax.v - wax.n * wax.c;
  const A = { w: 10, h: 4, r: 6, l: 12 };
  A.rect = A.w * A.h;
  A.tri = (A.w * A.r) / 2;
  A.front = A.rect + A.tri;
  A.total = A.front * A.l;
  const B1 = tri(9, 4, 10);
  const B2 = { b: 6, h: 5, area: 15 };
  B2.l = B1.v / B2.area;
  const metal = { v: 500, e: 4, c: cube(4) };
  metal.n = Math.floor(metal.v / metal.c);
  metal.about = (metal.v / metal.c).toFixed(1);

  is(
    'carton',
    [carton.floor, carton.cuboid, carton.tri, carton.roof, carton.total],
    [60, 480, 15, 150, 630],
  );
  is(
    'front',
    [carton.rect, carton.front, carton.front * l, carton.high, carton.box],
    [48, 63, 630, 13, 780],
  );
  is('ramp', [ramp.rect, ramp.tri, ramp.front, ramp.total], [2, 1.5, 3.5, 14]);
  is('same volume', [one.area, one.v, two.area, two.v], [24, 120, 12, 120]);
  is('wax', [wax.c, wax.about, wax.n, wax.eight], [27, '7.8', 7, 216]);
  is('part a', [A.rect, A.tri, A.front, A.total], [40, 30, 70, 840]);
  is('part b', [B1.area, B1.v, (B2.b * B2.h) / 2, B2.l], [18, 180, 15, 12]);
  is('part c', [metal.c, metal.about, metal.n], [64, '7.8', 7]);
  root.D = { carton, ramp, one, two, wax, A, B1, B2, metal };
})(typeof window !== 'undefined' ? window : globalThis);
