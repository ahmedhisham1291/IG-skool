// Round things drawn with the perspective camera: rings, discs, cylinders, the club fountain and
// the feteer with its slices (the slices can sit in the circle or in the near-rectangle row).
window.Round = (() => {
  const { shade } = W3;
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  // points of a circle (or an arc from a0 to a1) on the plane y
  const arc = (cx, cz, r, y, a0 = 0, a1 = 2 * Math.PI, n = 72) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / n;
      return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    });
  // a soft shadow on a surface at height y (Sc.shadow puts it on the ground)
  function shadowAt(C, x, y, z, rx, rz, op = 0.25) {
    const p = C.P(x + rx * 0.15, y, z - rz * 0.1),
      k = C.k(x, y, z);
    return `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(rx * k)}" ry="${f(rz * k * 0.6)}" fill="${OUT}" opacity="${op}" filter="url(#soft)"/>`;
  }
  const disc = (C, cx, cz, r, y, attrs) => C.poly(arc(cx, cz, r, y).slice(0, -1), attrs);
  const pathOf = (C, pts) =>
    pts
      .map((p, i) => {
        const q = C.P(...p);
        return `${i ? 'L' : 'M'}${f(q.x)} ${f(q.y)}`;
      })
      .join('') + 'Z';
  // a flat ring between r0 and r1 (even-odd hole)
  const annulus = (C, cx, cz, r0, r1, y, attrs) =>
    `<path d="${pathOf(C, arc(cx, cz, r1, y))}${pathOf(C, arc(cx, cz, r0, y))}" fill-rule="evenodd" ${attrs}/>`;
  // The side of a cylinder that faces the camera (outside: inner = false), lit from the left.
  function side(C, cx, cz, r, y0, h, col, inner = false, n = 72) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI,
        b = ((i + 1) / n) * 2 * Math.PI,
        m = (a + b) / 2;
      const nx = Math.cos(m) * (inner ? -1 : 1),
        nz = Math.sin(m) * (inner ? -1 : 1);
      const px = cx + r * Math.cos(m),
        pz = cz + r * Math.sin(m);
      if (nx * (C.pos[0] - px) + nz * (C.pos[2] - pz) < 0) continue;
      const lit = shade(col, -0.25 + 0.2 * (0.5 - 0.5 * nx));
      s += C.poly(
        [
          [cx + r * Math.cos(a), y0, cz + r * Math.sin(a)],
          [cx + r * Math.cos(b), y0, cz + r * Math.sin(b)],
          [cx + r * Math.cos(b), y0 + h, cz + r * Math.sin(b)],
          [cx + r * Math.cos(a), y0 + h, cz + r * Math.sin(a)],
        ],
        `fill="${lit}" stroke="${lit}" stroke-width="1"`,
      );
    }
    return s;
  }
  function cyl(C, cx, cz, r, y0, h, col, o = {}) {
    return (
      side(C, cx, cz, r, y0, h, col) +
      disc(
        C,
        cx,
        cz,
        r,
        y0 + h,
        `fill="${o.top || shade(col, 0.15)}" stroke="${OUT}" stroke-width="${o.sw ?? 2}"`,
      )
    );
  }

  // ----- the club fountain: radius R inside the wall, centre (0, 0) ---------------------------
  // o: { water 0..1 (level), tiles 0..1 (the new floor laid as a sweep), spray 0..1, glow (svg on
  // the floor, hidden by the wall in front), t }
  function fountain(C, R, o = {}) {
    const t = o.t || 0,
      WALL = 0.32,
      H = 0.55;
    let s = Sc.shadow(C, 0.2, 0.2, R + 0.6, R + 0.6, 0.12);
    // old floor, then the new blue tiles swept in round the centre
    s += disc(C, 0, 0, R, 0.01, 'fill="#B8B2A3"');
    s += C.line(arc(0, 0, R * 0.55, 0.012), 'stroke="#A39C8B" stroke-width="2" opacity="0.6"');
    if (o.tiles > 0) {
      const id = `tl${Math.round(o.tiles * 1000)}`;
      const sweep = [
        [0, 0.013, 0],
        ...arc(
          0,
          0,
          R + 0.05,
          0.013,
          -Math.PI / 2,
          -Math.PI / 2 + 2 * Math.PI * Math.min(1, o.tiles),
        ),
      ];
      let grid = '';
      for (let v = -R; v <= R; v += 0.5) {
        grid += C.line(
          [
            [v, 0.014, -R],
            [v, 0.014, R],
          ],
          'stroke="#EAF6FD" stroke-width="2"',
        );
        grid += C.line(
          [
            [-R, 0.014, v],
            [R, 0.014, v],
          ],
          'stroke="#EAF6FD" stroke-width="2"',
        );
      }
      s += `<clipPath id="${id}"><path d="${pathOf(C, sweep)}"/></clipPath><g clip-path="url(#${id})">${disc(C, 0, 0, R, 0.013, 'fill="#2E86C9"')}${grid}</g>`;
    }
    if (o.glow) s += o.glow;
    s += side(C, 0, 0, R, 0, H, '#E6DCC8', true);
    // water, which falls as the fountain is drained
    const w = o.water ?? 1;
    if (w > 0.02) {
      s += disc(
        C,
        0,
        0,
        R,
        0.04 + (H - 0.12) * w,
        `fill="#5DADE2" opacity="${(0.55 + 0.25 * w).toFixed(2)}"`,
      );
      for (let i = 0; i < 3; i++) {
        const rr = ((t * 0.5 + i / 3) % 1) * R * 0.9;
        s += C.line(
          arc(0, 0, rr, 0.05 + (H - 0.12) * w),
          `stroke="#EAF6FD" stroke-width="2" opacity="${(0.6 * (1 - rr / R)).toFixed(2)}"`,
        );
      }
    }
    // the middle: a column and a bowl, with water spraying out of the top
    s += cyl(C, 0, 0, 0.28, 0, 1.1, '#E6DCC8');
    s += cyl(C, 0, 0, 0.85, 1.1, 0.18, '#E6DCC8', { top: '#5DADE2' });
    s += cyl(C, 0, 0, 0.12, 1.28, 0.35, '#D8CDB5');
    const sp = o.spray ?? 1;
    if (sp > 0.01)
      for (let i = 0; i < 26; i++) {
        const ph = (t * 0.7 + i / 26) % 1,
          a = i * 2.399;
        const rr = 0.2 + ph * 1.5,
          y = 1.65 + ph * 1.6 - ph * ph * 2.6;
        if (y < 0.2) continue;
        const p = C.P(Math.cos(a) * rr, y, Math.sin(a) * rr);
        s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(Math.max(2, C.k(0, 1, 0) * 0.05 * sp))}" fill="#D6EEFB" opacity="${(0.9 * sp).toFixed(2)}"/>`;
      }
    // the rim on top, then the outer wall in front
    s += annulus(C, 0, 0, R, R + WALL, H, `fill="#F1E9D8" stroke="${OUT}" stroke-width="2.5"`);
    s += side(C, 0, 0, R + WALL, 0, H, '#E6DCC8');
    return { z: C.P(0, 0, 0).z, svg: s };
  }

  // ----- the feteer and its slices ---------------------------------------------------------------
  const PASTRY = '#EDB866',
    PASTRY_DK = '#C98A3E',
    CRUST = '#A8652B',
    GOLD = '#E0A526',
    BLUE = '#2F8FD8';
  // one wedge: apex at (x, z) on height y, pointing its crust in direction ang, covering the
  // angles [lo, hi] round its own axis, radius R. crust: colour of the arc.
  function wedge(C, x, z, y, ang, lo, hi, R, o = {}) {
    const pts = [[x, y, z], ...arc(x, z, R, y, ang + lo, ang + hi, 10)];
    const under = pts.map(([a, b, c]) => [a, b - (o.th ?? 1.6), c]);
    let low = '';
    if (o.lift > 0.05) {
      const sh = pts.map(([a, , c]) => [a + o.lift * 0.4, o.table, c - o.lift * 0.2]);
      low += C.poly(sh, `fill="${OUT}" opacity="0.18" filter="url(#blur3)"`);
    }
    low += C.poly(
      under,
      `fill="${PASTRY_DK}" stroke="${OUT}" stroke-width="${Math.min(1.5, o.sw ?? 1.5)}" stroke-linejoin="round"`,
    );
    let top = C.poly(
      pts,
      `fill="${PASTRY}" stroke="${OUT}" stroke-width="${o.sw ?? 2}" stroke-linejoin="round"`,
    );
    // flaky layers: two short arcs inside the slice (left out on very thin slices)
    if (!o.thin)
      for (const q of [0.45, 0.72])
        top += C.line(
          arc(x, z, R * q, y, ang + lo * 0.7, ang + hi * 0.7, 6),
          `stroke="${PASTRY_DK}" stroke-width="2" opacity="0.7"`,
        );
    top += C.line(
      arc(x, z, R * 0.97, y, ang + lo, ang + hi, 10),
      `stroke="${o.crust || CRUST}" stroke-width="${o.cw || 7}" stroke-linecap="round"`,
    );
    return { low, top };
  }
  // Where piece j of n sits: in the circle (centre cx, cz) or in the row (left end ox, near edge oz).
  // Piece 0 and piece n are the two halves of slice 0; piece j (1..n-1) is slice j.
  function pieces(n) {
    const a = Math.PI / n,
      out = [];
    for (let j = 0; j <= n; j++) {
      const k = j === n ? 0 : j;
      const lo = j === 0 ? -a : j === n ? 0 : -a,
        hi = j === 0 ? 0 : j === n ? a : a;
      out.push({ j, k, lo, hi, up: j % 2 === 1, home: (k + 0.5) * 2 * a });
    }
    return out;
  }
  function rowPlace(p, n, R, ox, oz) {
    const w = R * Math.sin(Math.PI / n);
    return p.up
      ? { x: ox + p.j * w, z: oz + R, ang: -Math.PI / 2 }
      : { x: ox + p.j * w, z: oz, ang: Math.PI / 2 };
  }
  const turnTo = (a, b) => {
    let d = (b - a) % (2 * Math.PI);
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    return d;
  };
  // Draw the cut feteer. o: { n, cx, cz, y (table top), R, ox, oz, move(j) -> 0..1 (0 in the
  // circle, 1 in the row), skip(j) (a piece taken away), colour 0..1 (crusts gold and blue), lift }
  function feteer(C, o) {
    const { n, cx, cz, y, R } = o;
    const ps = pieces(n);
    const resting = [],
      flying = [];
    for (const p of ps) {
      if (o.skip && o.skip(p.j)) continue;
      const m = o.move ? o.move(p.j) : 0;
      const r = rowPlace(p, n, R, o.ox ?? 0, o.oz ?? 0);
      const e = K.ease.io(m);
      const x = cx + (r.x - cx) * e,
        z = cz + (r.z - cz) * e;
      const ang = p.home + turnTo(p.home, r.ang) * e;
      const lift = Math.sin(Math.PI * m) * (o.lift ?? 9);
      const crust = (o.colour ?? 0) > 0 ? mixHex(CRUST, p.up ? GOLD : BLUE, o.colour) : CRUST;
      const w = wedge(C, x, z, y + 1.6 + lift, ang, p.lo, p.hi, R, {
        lift,
        table: y + 0.1,
        crust,
        cw: n > 16 ? 6 : 10,
        sw: Math.min(2, 28 / n),
        thin: n > 16,
      });
      (m > 0 && m < 1 ? flying : resting).push({ ...w, z: C.P(x, y, z).z });
    }
    // resting slices: every underside first, then every top, so no edge shows through a top
    const sort = (a) => a.sort((u, v) => v.z - u.z);
    return (
      sort(resting)
        .map((i) => i.low)
        .join('') +
      resting.map((i) => i.top).join('') +
      sort(flying)
        .map((i) => i.low + i.top)
        .join('')
    );
  }
  // A whole feteer (before cutting) with the cut lines drawn in one by one (cut 0..1).
  function wholeFeteer(C, cx, cz, y, R, n, cut, o = {}) {
    let s = shadowAt(C, cx, y, cz, R * 1.05, R * 1.05, 0.25);
    s += side(C, cx, cz, R, y, 1.6, PASTRY_DK);
    s += disc(C, cx, cz, R, y + 1.6, `fill="${PASTRY}" stroke="${OUT}" stroke-width="2"`);
    for (const q of [0.3, 0.55, 0.78])
      s += C.line(
        arc(cx, cz, R * q, y + 1.6),
        `stroke="${PASTRY_DK}" stroke-width="2" opacity="0.6"`,
      );
    s += C.line(arc(cx, cz, R * 0.97, y + 1.6), `stroke="${CRUST}" stroke-width="7"`);
    const lines = Math.floor(cut * n + 1e-6);
    for (let i = 0; i < Math.min(lines, n); i++) {
      const a = (i / n) * 2 * Math.PI;
      s += C.line(
        [
          [cx, y + 1.7, cz],
          [cx + R * Math.cos(a), y + 1.7, cz + R * Math.sin(a)],
        ],
        `stroke="${OUT}" stroke-width="2.5"`,
      );
    }
    if (o.radius) s += o.radius;
    return s;
  }
  function mixHex(a, b, k) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(a),
      B = p(b);
    return (
      '#' +
      A.map((v, i) =>
        Math.round(v + (B[i] - v) * k)
          .toString(16)
          .padStart(2, '0'),
      ).join('')
    );
  }
  return {
    shadowAt,
    arc,
    disc,
    annulus,
    side,
    cyl,
    fountain,
    feteer,
    wholeFeteer,
    wedge,
    pieces,
    rowPlace,
    mixHex,
    GOLD,
    BLUE,
    PASTRY,
  };
})();
