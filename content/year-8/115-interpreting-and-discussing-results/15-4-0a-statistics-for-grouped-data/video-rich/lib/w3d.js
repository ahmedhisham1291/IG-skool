// A small perspective camera for drawing worlds in SVG: metres (or centimetres) on a ground
// plane, y up. Every scene sets its camera each frame, so pans and push-ins give true depth.
window.W3 = (() => {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (a) => {
    const l = Math.hypot(...a);
    return a.map((v) => v / l);
  };
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const n1 = (v) => v.toFixed(1);

  // cam({ pos, tgt, fov, cx, cy }): cx, cy put the view centre anywhere on screen (for panels).
  function cam({ pos, tgt, fov = 42, cx = 960, cy = 540, h = 1080 }) {
    const F = h / 2 / Math.tan(((fov / 2) * Math.PI) / 180);
    const f = norm(sub(tgt, pos)),
      r = norm(cross([0, 1, 0], f)),
      u = cross(f, r);
    const P = (x, y, z) => {
      const v = sub([x, y, z], pos),
        zc = Math.max(0.05, dot(v, f));
      return { x: cx + (F * dot(v, r)) / zc, y: cy - (F * dot(v, u)) / zc, z: zc };
    };
    const pts = (arr) =>
      arr
        .map(([x, y, z]) => {
          const p = P(x, y, z);
          return `${n1(p.x)},${n1(p.y)}`;
        })
        .join(' ');
    const poly = (arr, attrs) => `<polygon points="${pts(arr)}" ${attrs}/>`;
    const line = (arr, attrs) => `<polyline points="${pts(arr)}" fill="none" ${attrs}/>`;
    const quad = (x0, z0, x1, z1, attrs, y = 0) =>
      poly(
        [
          [x0, y, z0],
          [x1, y, z0],
          [x1, y, z1],
          [x0, y, z1],
        ],
        attrs,
      );
    // pixels per unit at a point
    const k = (x, y, z) => F / P(x, y, z).z;
    // An upright box (x0..x1, z0..z1, height h above y0) with its visible faces lit.
    function box(x0, z0, x1, z1, h, col, y0 = 0, o = {}) {
      const c = [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ];
      const shadeK = [0.0, -0.18, -0.3, -0.1];
      let s = '';
      const faces = [];
      for (let i = 0; i < 4; i++) {
        const a = c[i],
          b = c[(i + 1) % 4];
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const nrm = [b[1] - a[1], -(b[0] - a[0])]; // outward for this winding
        const toCam = [pos[0] - mid[0], pos[2] - mid[1]];
        if (nrm[0] * toCam[0] + nrm[1] * toCam[1] < 0) continue;
        faces.push(
          poly(
            [
              [a[0], y0, a[1]],
              [b[0], y0, b[1]],
              [b[0], y0 + h, b[1]],
              [a[0], y0 + h, a[1]],
            ],
            `fill="${shade(o.side || col, shadeK[i])}" stroke="${o.stroke || '#0A1A30'}" stroke-width="${o.sw ?? 2}" stroke-linejoin="round"`,
          ),
        );
      }
      s += faces.join('');
      if (pos[1] > y0 + h)
        s += poly(
          c.map(([x, z]) => [x, y0 + h, z]),
          `fill="${o.top || shade(col, 0.12)}" stroke="${o.stroke || '#0A1A30'}" stroke-width="${o.sw ?? 2}" stroke-linejoin="round"`,
        );
      return { z: P((x0 + x1) / 2, y0, (z0 + z1) / 2).z, svg: s };
    }
    const horizon = () => P(pos[0] + f[0] * 1e5, 0, pos[2] + f[2] * 1e5).y;
    return { P, pts, poly, line, quad, box, k, F, pos, f, horizon };
  }

  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16),
      c = [n >> 16, (n >> 8) & 255, n & 255];
    return (
      '#' +
      c
        .map((v) =>
          Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  }

  // Seeded random, so every render is the same.
  const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Painter's order: far items first.
  const paint = (items) =>
    items
      .filter(Boolean)
      .sort((a, b) => b.z - a.z)
      .map((i) => i.svg)
      .join('');

  // A path along a closed list of ground corners: where a walker is after d units.
  function along(pts, d) {
    let left = d;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i],
        b = pts[(i + 1) % pts.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (left <= len || i === pts.length - 1) {
        const q = Math.min(1, Math.max(0, left / len));
        return {
          x: a[0] + (b[0] - a[0]) * q,
          z: a[1] + (b[1] - a[1]) * q,
          side: i,
          dir: [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
        };
      }
      left -= len;
    }
    return null;
  }
  // The polyline of the first d units of a closed path (for trails).
  function trailPts(pts, d, y = 0.02) {
    const out = [[pts[0][0], y, pts[0][1]]];
    let left = d;
    for (let i = 0; i < pts.length && left > 0; i++) {
      const a = pts[i],
        b = pts[(i + 1) % pts.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]),
        q = Math.min(1, left / len);
      out.push([a[0] + (b[0] - a[0]) * q, y, a[1] + (b[1] - a[1]) * q]);
      left -= len;
    }
    return out;
  }
  const perim = (pts) =>
    pts.reduce((s, a, i) => {
      const b = pts[(i + 1) % pts.length];
      return s + Math.hypot(b[0] - a[0], b[1] - a[1]);
    }, 0);

  return { cam, shade, rng, paint, along, trailPts, perim };
})();
