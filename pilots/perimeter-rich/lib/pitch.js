// The football pitch of scenes 1, 4 and 8 (the world of look sample A): 50 m by 30 m, stands
// with a crowd, trees, goals with nets, corner flags, cones and a ball.
window.Pitch = (() => {
  const L = 50,
    W = 30,
    OUT = '#0A1A30';
  const rnd = W3.rng(7);
  const crowdCols = [
    '#0F2542',
    '#3498DB',
    '#C9A35B',
    '#FFFFFF',
    '#E3F6EF',
    '#C23B3B',
    '#1C6FB7',
    '#51607A',
  ];
  const crowd = [];
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 86; i++)
      crowd.push([
        -18 + i + rnd() * 0.4,
        0.9 + j * 1.25,
        43 + j * 1.1,
        crowdCols[Math.floor(rnd() * 8)],
        rnd(),
      ]);
  const trees = Array.from({ length: 22 }, (_, i) => [
    -60 + i * 8 + rnd() * 4,
    72 + rnd() * 8,
    5 + rnd() * 3,
    i % 2,
  ]);

  function backdrop(C, t, cheer = 0) {
    const tr = W3.paint(trees.map(([x, z, h, k]) => Sc.tree(C, x, z, h, k)));
    let s =
      tr +
      C.poly(
        [
          [-19, 0, 42],
          [69, 0, 42],
          [69, 9.6, 51],
          [-19, 9.6, 51],
        ],
        'fill="#24476F"',
      ) +
      C.poly(
        [
          [-19, 9.6, 51],
          [69, 9.6, 51],
          [69, 12.5, 50],
          [-19, 12.5, 50],
        ],
        'fill="#1A3556"',
      );
    for (const [x, y, z, col, ph] of crowd) {
      const jump = cheer * Math.max(0, Math.sin(t * 9 + ph * 20)) * 0.35;
      const p = C.P(x, y + jump, z);
      s += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${((C.F * 0.3) / p.z).toFixed(2)}" fill="${col}"/>`;
    }
    for (let i = 0; i < 11; i++) {
      const x0 = -8 + i * 6;
      s += C.poly(
        [
          [x0, 0, 38],
          [x0 + 6, 0, 38],
          [x0 + 6, 1.1, 38],
          [x0, 1.1, 38],
        ],
        `fill="${['#0F2542', '#3498DB', '#C9A35B'][i % 3]}"`,
      );
    }
    return s;
  }
  function ground(C, o = {}) {
    let g = C.quad(-150, -60, 200, 41, 'fill="#25875E"');
    for (let i = 0; i < 10; i++)
      g += C.quad(i * 5, -5, i * 5 + 5, 35, `fill="${i % 2 ? '#2E9A6A' : '#37A574'}"`);
    if (o.tint) g += C.quad(0, 0, L, W, `fill="#E3B77A" opacity="${o.tint.toFixed(3)}"`);
    g += Sc.tufts(C, -14, -12, 64, 37, 1000, '#1B6E4A', 11, 0.14);
    const w = 'stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round" opacity="0.92"';
    const circ = (cx, cz, r) =>
      C.line(
        Array.from({ length: 49 }, (_, i) => {
          const a = (2 * Math.PI * i) / 48;
          return [cx + r * Math.cos(a), 0, cz + r * Math.sin(a)];
        }),
        w,
      );
    g +=
      C.line(
        [
          [0, 0, 0],
          [L, 0, 0],
          [L, 0, W],
          [0, 0, W],
          [0, 0, 0],
        ],
        w,
      ) +
      C.line(
        [
          [25, 0, 0],
          [25, 0, W],
        ],
        w,
      ) +
      circ(25, 15, 4.5);
    for (const [x, s] of [
      [0, 1],
      [L, -1],
    ]) {
      g += C.line(
        [
          [x, 0, 7],
          [x + s * 8, 0, 7],
          [x + s * 8, 0, 23],
          [x, 0, 23],
        ],
        w,
      );
      g += C.line(
        [
          [x, 0, 11],
          [x + s * 3, 0, 11],
          [x + s * 3, 0, 19],
          [x, 0, 19],
        ],
        w,
      );
    }
    return g;
  }
  // Goals: far post with the net, and the near post, as two paint items.
  function goal(C, x0, s) {
    const h = 5.4,
      zl = 9,
      zr = 21,
      dx = -s * 2.8;
    const net = 'stroke="#fff" stroke-width="1.3" opacity="0.5"';
    let n = '';
    for (let i = 0; i <= 10; i++) {
      const z = zl + ((zr - zl) * i) / 10;
      n += C.line(
        [
          [x0, h, z],
          [x0 + dx, h * 0.75, z],
          [x0 + dx, 0, z],
        ],
        net,
      );
    }
    for (let j = 0; j <= 5; j++)
      n += C.line(
        [
          [x0 + dx, (h * 0.75 * j) / 5, zl],
          [x0 + dx, (h * 0.75 * j) / 5, zr],
        ],
        net,
      );
    const pw = (C.F * 0.24) / C.P(x0, 1, 15).z;
    const bar = (arr) =>
      C.line(
        arr,
        `stroke="${OUT}" stroke-width="${pw + 3}" stroke-linejoin="round" stroke-linecap="round"`,
      ) +
      C.line(
        arr,
        `stroke="#fff" stroke-width="${pw}" stroke-linejoin="round" stroke-linecap="round"`,
      );
    return [
      {
        z: C.P(x0, 0, zr).z,
        svg:
          n +
          bar([
            [x0, h, zl],
            [x0, h, zr],
            [x0, 0, zr],
          ]),
      },
      {
        z: C.P(x0, 0, zl).z,
        svg: bar([
          [x0, 0, zl],
          [x0, h, zl],
        ]),
      },
    ];
  }
  function flag(C, x, z, t) {
    const b = C.P(x, 0, z),
      tp = C.P(x, 1.8, z),
      wv = Math.sin(t * 6 + x) * 6,
      w = (C.F * 0.8) / b.z;
    return {
      z: b.z,
      svg: `<line x1="${b.x}" y1="${b.y}" x2="${tp.x}" y2="${tp.y}" stroke="#F5F7FA" stroke-width="${Math.max(2, w * 0.08)}"/>
      <path d="M ${tp.x} ${tp.y} q ${w / 2} ${wv - w * 0.15} ${w} ${wv * 0.4} l ${-w * 0.1} ${w * 0.5} q ${-w / 2} ${wv * 0.5} ${-w * 0.9} ${-wv * 0.3} z" fill="#E8423F" stroke="${OUT}" stroke-width="1.5"/>`,
    };
  }
  function cones(C) {
    return [
      [6, -6.5],
      [15, -8],
      [35, -8],
      [44, -6.5],
      [58, 12],
      [-7, 18],
    ].map(([x, z], i) => {
      const b = C.P(x, 0, z),
        tp = C.P(x, 0.9, z),
        w = (C.F * 0.45) / b.z;
      if (b.z < 4) return null;
      return {
        z: b.z,
        svg: `<ellipse cx="${b.x + w * 0.5}" cy="${b.y}" rx="${w * 1.3}" ry="${w * 0.35}" fill="${OUT}" opacity="0.2" filter="url(#soft)"/>
        <path d="M ${b.x - w} ${b.y} L ${tp.x} ${tp.y} L ${b.x + w} ${b.y} Z" fill="${i % 2 ? '#3498DB' : '#E8742C'}" stroke="${OUT}" stroke-width="2"/>
        <path d="M ${b.x - w * 0.62} ${b.y - (b.y - tp.y) * 0.38} L ${b.x + w * 0.62} ${b.y - (b.y - tp.y) * 0.38}" stroke="#fff" stroke-width="${w * 0.25}"/>`,
      };
    });
  }
  function ball(C, x, z) {
    const c = C.P(x, 0.4, z),
      r = (C.F * 0.4) / c.z;
    return {
      z: c.z,
      svg: `<ellipse cx="${c.x + r * 0.6}" cy="${c.y + r}" rx="${r * 1.2}" ry="${r * 0.35}" fill="${OUT}" opacity="0.25" filter="url(#soft)"/>
      <circle cx="${c.x}" cy="${c.y}" r="${r}" fill="#fff" stroke="${OUT}" stroke-width="2.5"/>
      <path d="M ${c.x} ${c.y - r * 0.35} l ${r * 0.33} ${r * 0.24} l ${-r * 0.13} ${r * 0.4} h ${-r * 0.4} l ${-r * 0.13} ${-r * 0.4} Z" fill="#0F2542"/>`,
    };
  }
  // Brass trail of the first d metres round the pitch.
  function trail(C, d, col = '#C9A35B') {
    if (d <= 0) return '';
    const p = W3.trailPts(D.pitch, d);
    return (
      C.line(
        p,
        `stroke="${col}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" filter="url(#glow)"`,
      ) +
      C.line(p, `stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"`)
    );
  }
  // One side of the pitch drawn thick in a colour (for pairing), k is 0..1 drawn.
  function sideLine(C, i, col, k = 1, w = 12) {
    if (k <= 0) return '';
    const a = D.pitch[i],
      b = D.pitch[(i + 1) % 4];
    const e = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const arr = [
      [a[0], 0.03, a[1]],
      [e[0], 0.03, e[1]],
    ];
    return (
      C.line(
        arr,
        `stroke="${col}" stroke-width="${w * 2.2}" stroke-linecap="round" opacity="0.3" filter="url(#glow)"`,
      ) + C.line(arr, `stroke="${col}" stroke-width="${w}" stroke-linecap="round"`)
    );
  }
  // Everything standing on the pitch, for painting with other items.
  const standing = (C, t) => [
    ...goal(C, 0, 1),
    ...goal(C, L, -1),
    ...cones(C),
    ball(C, -3, -1.6),
    flag(C, -0.6, -0.6, t),
    flag(C, L + 0.6, -0.6, t),
    flag(C, L + 0.6, W + 0.6, t),
    flag(C, -0.6, W + 0.6, t),
  ];
  return { L, W, backdrop, ground, standing, trail, sideLine, ball };
})();
