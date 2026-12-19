// The old market street: houses with wooden window screens, stalls under striped awnings, crates
// of oranges and dates, strings of lanterns, and the seller's table where the balance stands.
// World units are metres; the table is centred at the origin, the street runs along x.
window.Market = (() => {
  const OUT = '#0A1A30';
  const { shade, rng } = W3;
  const f = (n) => n.toFixed(1);

  function facade(C, x0, x1, z, h, col, seed) {
    const r = rng(seed);
    let s = C.poly(
      [
        [x0, 0, z],
        [x1, 0, z],
        [x1, h, z],
        [x0, h, z],
      ],
      `fill="${col}" stroke="${OUT}" stroke-width="2"`,
    );
    // roof ledge
    s += C.poly(
      [
        [x0 - 0.15, h, z - 0.2],
        [x1 + 0.15, h, z - 0.2],
        [x1 + 0.15, h + 0.3, z - 0.2],
        [x0 - 0.15, h + 0.3, z - 0.2],
      ],
      `fill="${shade(col, -0.15)}" stroke="${OUT}" stroke-width="2"`,
    );
    const n = Math.max(1, Math.round((x1 - x0) / 2.4));
    for (let i = 0; i < n; i++) {
      const wx = x0 + ((x1 - x0) * (i + 0.5)) / n;
      for (const wy of [3.6, 5.6]) {
        if (wy + 1.3 > h) continue;
        const screen = r() > 0.45;
        const arch = [];
        for (let a = 0; a <= 8; a++) {
          const ang = Math.PI * (a / 8);
          arch.push([wx + 0.5 * Math.cos(ang), wy + 1.0 + 0.35 * Math.sin(ang), z - 0.01]);
        }
        const pts = [[wx + 0.5, wy, z - 0.01], ...arch, [wx - 0.5, wy, z - 0.01]];
        s += C.poly(
          pts,
          `fill="${screen ? '#7A4A26' : '#2B4A6B'}" stroke="${OUT}" stroke-width="2"`,
        );
        if (screen) {
          // the wooden lattice screen
          let d = '';
          for (let gx = -0.4; gx <= 0.41; gx += 0.2)
            d += C.line(
              [
                [wx + gx, wy + 0.05, z - 0.02],
                [wx + gx, wy + 1.15, z - 0.02],
              ],
              'stroke="#C98F56" stroke-width="2"',
            );
          for (let gy = 0.2; gy < 1.2; gy += 0.2)
            d += C.line(
              [
                [wx - 0.45, wy + gy, z - 0.02],
                [wx + 0.45, wy + gy, z - 0.02],
              ],
              'stroke="#C98F56" stroke-width="2"',
            );
          s += d;
        }
        s += C.poly(
          [
            [wx - 0.62, wy - 0.12, z - 0.05],
            [wx + 0.62, wy - 0.12, z - 0.05],
            [wx + 0.62, wy, z - 0.05],
            [wx - 0.62, wy, z - 0.05],
          ],
          `fill="${shade(col, -0.2)}" stroke="${OUT}" stroke-width="1.5"`,
        );
      }
    }
    return s;
  }

  // A stall: counter with produce, posts, and a striped awning sloping back to the wall.
  function stall(C, x0, x1, z0, cols, produce, seed) {
    const items = [];
    const counter = C.box(x0, z0, x1, z0 + 0.8, 0.9, '#A9713F');
    const r = rng(seed);
    let pile = '';
    const kinds = {
      oranges: ['#F29E4C', '#E8832F'],
      dates: ['#6B2E1E', '#8A3F25'],
      lemons: ['#F2C94C', '#E5B42F'],
      mint: ['#3A9150', '#2E7D4F'],
    };
    const n = Math.round((x1 - x0) * 26);
    for (let i = 0; i < n; i++) {
      const u = r(),
        v = r();
      const seg = Math.floor(u * produce.length);
      const kc = kinds[produce[seg]];
      const x = x0 + 0.1 + u * (x1 - x0 - 0.2),
        zz = z0 + 0.1 + v * 0.6;
      const hump = 0.12 * Math.sin(((u * produce.length) % 1) * Math.PI);
      const p = C.P(x, 0.9 + hump + r() * 0.05, zz),
        k = C.k(x, 0.9, zz);
      const rr = (produce[seg] === 'dates' ? 0.045 : 0.065) * k;
      pile += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(rr)}" ry="${f(produce[seg] === 'dates' ? rr * 0.7 : rr)}" fill="${kc[i % 2]}" stroke="${OUT}" stroke-width="1"/>`;
    }
    const post = (x) =>
      C.box(x - 0.05, z0 - 0.05, x + 0.05, z0 + 0.05, 2.5, '#6B4A2B', 0, { sw: 1.5 });
    let aw = '';
    const ns = 8;
    for (let i = 0; i < ns; i++) {
      const a = x0 - 0.2 + ((x1 - x0 + 0.4) * i) / ns,
        b = x0 - 0.2 + ((x1 - x0 + 0.4) * (i + 1)) / ns;
      aw += C.poly(
        [
          [a, 2.5, z0 - 0.4],
          [b, 2.5, z0 - 0.4],
          [b, 3.1, z0 + 1.6],
          [a, 3.1, z0 + 1.6],
        ],
        `fill="${cols[i % 2]}" stroke="${OUT}" stroke-width="1.5"`,
      );
    }
    // scalloped front edge
    let sc = '';
    for (let i = 0; i < ns * 2; i++) {
      const a = x0 - 0.2 + ((x1 - x0 + 0.4) * i) / (ns * 2);
      const p = C.P(a + (x1 - x0 + 0.4) / (ns * 4), 2.5, z0 - 0.4),
        k = C.k(a, 2.5, z0 - 0.4);
      sc += `<path d="M ${f(p.x - 0.055 * k * ((x1 - x0 + 0.4) / 4))} ${f(p.y)} a ${f(0.055 * k * ((x1 - x0 + 0.4) / 4))} ${f(0.08 * k)} 0 0 0 ${f(0.11 * k * ((x1 - x0 + 0.4) / 4))} 0 Z" fill="${cols[Math.floor(i / 2) % 2]}" stroke="${OUT}" stroke-width="1.5"/>`;
    }
    items.push({ z: counter.z, svg: counter.svg + pile });
    items.push(post(x0), post(x1));
    items.push({ z: C.P((x0 + x1) / 2, 2.6, z0 + 0.6).z, svg: aw + sc });
    return items;
  }

  // A hanging lantern (a little fanous) at (x, y, z); lit glows at dusk.
  function lantern(C, x, y, z, col, lit = 0) {
    const p = C.P(x, y, z),
      k = C.k(x, y, z) * 0.0026;
    const glow =
      lit > 0
        ? `<circle cx="0" cy="40" r="70" fill="#FFD98A" opacity="${(0.35 * lit).toFixed(2)}" filter="url(#glow)"/>`
        : '';
    return `<g transform="translate(${f(p.x)},${f(p.y)}) scale(${k.toFixed(4)})">${glow}
      <path d="M 0 -6 L 0 6" stroke="${OUT}" stroke-width="3"/>
      <path d="M -14 6 L 14 6 L 22 22 L -22 22 Z" fill="#8A6A24" stroke="${OUT}" stroke-width="3"/>
      <path d="M -22 22 L 22 22 L 18 62 L 0 78 L -18 62 Z" fill="${col}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M 0 22 L 0 76 M -20 42 L 20 42" stroke="${OUT}" stroke-width="2" opacity="0.5"/>
      <path d="M -6 78 L 6 78 L 0 92 Z" fill="#8A6A24" stroke="${OUT}" stroke-width="2"/></g>`;
  }
  function lanternString(C, x0, x1, z, y, lit, seed) {
    const r = rng(seed),
      pts = [];
    const n = 24;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      pts.push([x0 + (x1 - x0) * u, y - 0.6 * Math.sin(Math.PI * u), z]);
    }
    let s = C.line(pts, `stroke="${OUT}" stroke-width="2" opacity="0.8"`);
    const cols = ['#E8423F', '#3498DB', '#F2C94C', '#2FB57F', '#9B6BD3'];
    for (let i = 2; i < n; i += 3)
      s += lantern(C, pts[i][0], pts[i][1], z, cols[Math.floor(r() * 5)], lit);
    return s;
  }

  // Everything behind the table: sky, houses, stalls, lanterns, paving, side crates.
  function base(C, t, o = {}) {
    let s = Sc.sky(C, t, {
      gold: o.gold,
      ground: '#D9C29A',
      sunX: o.sunX ?? 1500,
      sunY: o.sunY ?? 90,
    });
    s += C.quad(-30, -8, 30, 12, 'fill="#D9C29A"');
    // paving lines
    let pv = '';
    for (let x = -14; x <= 14; x += 1.2)
      pv += C.line(
        [
          [x, 0.001, -6],
          [x, 0.001, 6],
        ],
        'stroke="#BFA67C" stroke-width="1.5"',
      );
    for (let z = -6; z <= 6; z += 0.9)
      pv += C.line(
        [
          [-14, 0.001, z],
          [14, 0.001, z],
        ],
        'stroke="#BFA67C" stroke-width="1.5"',
      );
    s += pv;
    s += facade(C, -16, -6.2, 7, 9, '#E9D3AE', 2) + facade(C, -6.8, 1.3, 7.4, 10.5, '#D8B98A', 3);
    s += facade(C, 1, 8.8, 7, 8.5, '#EBDDC4', 4) + facade(C, 8.2, 18, 7.3, 10, '#D4A77A', 5);
    s += lanternString(C, -12, 12, 5.6, 5.2, o.lit || 0, 7);
    const items = [
      ...stall(C, -9, -5.2, 3, ['#C23B3B', '#F5F7FA'], ['oranges', 'lemons'], 11),
      ...stall(C, -4.6, -1, 3.4, ['#1C6FB7', '#F5F7FA'], ['dates', 'dates', 'mint'], 12),
      ...stall(C, 1.2, 4.8, 3.4, ['#2E8064', '#F2E6D0'], ['oranges', 'dates'], 13),
      ...stall(C, 5.4, 9.4, 3, ['#C9A35B', '#F5F7FA'], ['lemons', 'mint', 'oranges'], 14),
      Sc.tree(C, -11.5, 5.2, 6.5, 1),
      Sc.tree(C, 11, 5.4, 6, 0),
    ];
    s += W3.paint(items);
    s += lanternString(C, -10, 10, 2.2, 3.3, o.lit || 0, 9);
    return s;
  }

  // A crate of produce standing on the ground (or on top of another at y).
  function crate(C, x, z, kind, y = 0, seed = 1) {
    const w = 0.55,
      d = 0.4,
      h = 0.32;
    const b = C.box(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h, '#C98F56', y, {
      top: '#B9814B',
    });
    const r = rng(seed);
    let fr = '';
    const col =
      kind === 'dates'
        ? ['#6B2E1E', '#8A3F25']
        : kind === 'lemons'
          ? ['#F2C94C', '#E5B42F']
          : ['#F29E4C', '#E8832F'];
    for (let i = 0; i < 22; i++) {
      const xx = x - w / 2 + 0.06 + r() * (w - 0.12),
        zz = z - d / 2 + 0.06 + r() * (d - 0.12);
      const p = C.P(xx, y + h + 0.03 + r() * 0.04, zz),
        k = C.k(xx, y + h, zz) * (kind === 'dates' ? 0.035 : 0.05);
      fr += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(k)}" ry="${f(kind === 'dates' ? k * 0.7 : k)}" fill="${col[i % 2]}" stroke="${OUT}" stroke-width="1"/>`;
    }
    // slats on the front face
    let sl = '';
    for (const yy of [0.1, 0.21])
      sl += C.line(
        [
          [x - w / 2, y + yy, z - d / 2 - 0.005],
          [x + w / 2, y + yy, z - d / 2 - 0.005],
        ],
        `stroke="${OUT}" stroke-width="1.5" opacity="0.5"`,
      );
    return { z: b.z, svg: Sc.shadow(C, x, z, 0.45, 0.35, 0.18) + b.svg + sl + fr };
  }

  // The seller's table under the balance, with a cloth over the front.
  function table(C) {
    const top = C.box(-0.55, -0.4, 0.55, 0.4, 0.06, '#B9814B', 0.74, { top: '#D8A46A' });
    const legs = [-0.47, 0.47]
      .map((x) => C.box(x - 0.05, -0.34, x + 0.05, -0.24, 0.74, '#6B4A2B', 0, { sw: 1.5 }).svg)
      .join('');
    const cloth = C.poly(
      [
        [-0.56, 0.8, -0.41],
        [0.56, 0.8, -0.41],
        [0.56, 0.3, -0.41],
        [-0.56, 0.3, -0.41],
      ],
      `fill="#0F2542" stroke="${OUT}" stroke-width="2"`,
    );
    let pat = '';
    for (let i = 0; i < 5; i++) {
      const x = -0.42 + i * 0.21;
      const p = C.P(x, 0.45, -0.42),
        k = C.k(x, 0.45, -0.42) * 0.05;
      pat += `<path d="M ${f(p.x)} ${f(p.y - k)} l ${f(k)} ${f(k)} l ${f(-k)} ${f(k)} l ${f(-k)} ${f(-k)} Z" fill="#C9A35B"/>`;
    }
    const fringe = C.line(
      [
        [-0.56, 0.31, -0.415],
        [0.56, 0.31, -0.415],
      ],
      'stroke="#C9A35B" stroke-width="4"',
    );
    return {
      z: C.P(0, 0.4, -0.42).z + 0.01,
      svg: Sc.shadow(C, 0, 0, 0.8, 0.6, 0.25) + legs + top.svg + cloth + pat + fringe,
    };
  }
  return { base, crate, table, lantern };
})();
