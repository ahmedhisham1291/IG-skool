// The pitch in perspective: a real camera projects the 50 m by 30 m ground, the stands, the goals
// and the trail every frame, so pans and zooms give true depth. Units: metres; y is up.
window.World = (() => {
  const { ease, prog, clamp, L, W } = TL;
  const FOV = 42,
    F = 540 / Math.tan(((FOV / 2) * Math.PI) / 180);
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
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  let cam;
  function setCam(pos, tgt) {
    const f = norm(sub(tgt, pos)),
      r = norm(cross([0, 1, 0], f)),
      u = cross(f, r);
    cam = { pos, f, r, u };
  }
  const P = (x, y, z) => {
    const v = sub([x, y, z], cam.pos),
      zc = Math.max(0.3, dot(v, cam.f));
    return { x: 960 + (F * dot(v, cam.r)) / zc, y: 540 - (F * dot(v, cam.u)) / zc, z: zc };
  };
  const pts = (arr) =>
    arr
      .map(([x, y, z]) => {
        const p = P(x, y, z);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');
  const poly = (arr, attrs) => `<polygon points="${pts(arr)}" ${attrs}/>`;
  const quad = (x0, z0, x1, z1, attrs) =>
    poly(
      [
        [x0, 0, z0],
        [x1, 0, z0],
        [x1, 0, z1],
        [x0, 0, z1],
      ],
      attrs,
    );
  const line = (arr, attrs) => `<polyline points="${pts(arr)}" fill="none" ${attrs}/>`;

  // Seeded random, so every render is the same.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tufts = Array.from({ length: 1100 }, () => [
    -14 + rnd() * 78,
    -9 + rnd() * 46,
    0.07 + rnd() * 0.08,
  ]);
  const crowd = [];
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
  for (let j = 0; j < 7; j++)
    for (let i = 0; i < 86; i++)
      crowd.push([
        -18 + i * 1.0 + rnd() * 0.4,
        0.9 + j * 1.25,
        43 + j * 1.1,
        crowdCols[Math.floor(rnd() * crowdCols.length)],
        rnd(),
      ]);
  const trees = Array.from({ length: 26 }, (_, i) => [
    -60 + i * 7 + rnd() * 4,
    0,
    70 + rnd() * 10,
    4 + rnd() * 3,
  ]);
  const clouds = [
    [200, 90, 1.2],
    [760, 60, 0.9],
    [1300, 110, 1.1],
    [1750, 70, 0.8],
  ];
  const confetti = Array.from({ length: 90 }, () => ({
    x: 1300 + rnd() * 560,
    vx: -300 + rnd() * 420,
    vy: -500 - rnd() * 500,
    c: ['#C9A35B', '#3498DB', '#FFFFFF', '#6EE7B7'][Math.floor(rnd() * 4)],
    spin: rnd() * 12 - 6,
    d: rnd() * 0.4,
  }));

  // Camera keyframes: a close start on Youssef, a wide follow during the run, a close end.
  function camera(t, r) {
    const close0 = { pos: [5.5, 3.2, -11], tgt: [1.0, 2.4, 0] };
    const wide = { pos: [25, 16, -41], tgt: [25, 2.8, 14] };
    const c = [25, 0, 15];
    const follow = {
      pos: [wide.pos[0] + 0.12 * (r.x - c[0]), wide.pos[1], wide.pos[2] + 0.1 * (r.z - c[2])],
      tgt: mix(wide.tgt, [r.x, 1, r.z], 0.12),
    };
    const end = { pos: [7.5, 3.4, -12.5], tgt: [2.6, 2.3, 0] };
    let k1 = ease.io(prog(t, 2.6, 2.4));
    let a = { pos: mix(close0.pos, follow.pos, k1), tgt: mix(close0.tgt, follow.tgt, k1) };
    const k2 = ease.io(prog(t, TL.tJoke - 0.4, 1.6));
    a = { pos: mix(a.pos, end.pos, k2), tgt: mix(a.tgt, end.tgt, k2) };
    setCam(a.pos, a.tgt);
  }

  function sky(t) {
    const hz = P(cam.pos[0] + cam.f[0] * 1e4, 0, cam.pos[2] + cam.f[2] * 1e4).y;
    const cl = clouds
      .map(([x, y, s]) => {
        const cx = ((x + t * 14 * s) % 2200) - 140;
        return `<g transform="translate(${cx},${y}) scale(${s})" opacity="0.92"><ellipse cx="0" cy="0" rx="90" ry="34" fill="#fff"/>
        <ellipse cx="-50" cy="8" rx="56" ry="26" fill="#fff"/><ellipse cx="54" cy="6" rx="62" ry="28" fill="#fff"/>
        <ellipse cx="10" cy="-22" rx="50" ry="30" fill="#fff"/><ellipse cx="0" cy="18" rx="120" ry="12" fill="#DCE2EA" opacity="0.6"/></g>`;
      })
      .join('');
    return `<rect width="1920" height="1080" fill="url(#sky)"/>
      <circle cx="260" cy="120" r="140" fill="url(#sun)"/>${cl}
      <rect y="${hz}" width="1920" height="${Math.max(0, 1080 - hz)}" fill="#17694C"/>`;
  }
  function backdrop() {
    const tr = trees
      .map(([x, , z, h]) => {
        const b = P(x, 0, z),
          tp = P(x, h, z),
          r = (b.y - tp.y) * 0.55;
        return `<circle cx="${b.x}" cy="${tp.y + r * 0.5}" r="${r}" fill="#1D5A48"/><circle cx="${b.x + r * 0.5}" cy="${tp.y + r * 0.8}" r="${r * 0.8}" fill="#236B55"/>`;
      })
      .join('');
    const sx0 = -19,
      sx1 = 69;
    const stands =
      poly(
        [
          [sx0, 0, 42],
          [sx1, 0, 42],
          [sx1, 9.6, 51],
          [sx0, 9.6, 51],
        ],
        'fill="#24476F"',
      ) +
      crowd
        .map(([x, y, z, col, ph]) => {
          const p = P(x, y, z);
          return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${((F * 0.3) / p.z).toFixed(2)}" fill="${col}"/>`;
        })
        .join('');
    const boards = Array.from({ length: 11 }, (_, i) => {
      const x0 = -8 + i * 6;
      return poly(
        [
          [x0, 0, 38],
          [x0 + 6, 0, 38],
          [x0 + 6, 1.1, 38],
          [x0, 1.1, 38],
        ],
        `fill="${['#0F2542', '#3498DB', '#C9A35B'][i % 3]}"`,
      );
    }).join('');
    return tr + stands + boards;
  }
  function ground() {
    let g = quad(-30, -16, 80, 38, 'fill="#25875E"');
    for (let i = 0; i < 12; i++)
      g += quad(-5 + i * 5, -5, i * 5, 35, `fill="${i % 2 ? '#2E9A6A' : '#37A574'}"`);
    g += quad(-30, -16, 80, 38, 'fill="url(#vign)" opacity="0.5"');
    g += `<path d="${tufts
      .map(([x, z, h]) => {
        const a = P(x, 0, z),
          b = P(x - 0.1, h, z),
          c = P(x + 0.12, h * 0.8, z);
        return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
      })
      .join('')}" stroke="#1B6E4A" stroke-width="1.6" opacity="0.45"/>`;
    const w = 'stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round" opacity="0.92"';
    const circ = (cx, cz, r, a0 = 0, a1 = 2 * Math.PI) =>
      line(
        Array.from({ length: 49 }, (_, i) => {
          const a = a0 + ((a1 - a0) * i) / 48;
          return [cx + r * Math.cos(a), 0, cz + r * Math.sin(a)];
        }),
        w,
      );
    g +=
      line(
        [
          [0, 0, 0],
          [L, 0, 0],
          [L, 0, W],
          [0, 0, W],
          [0, 0, 0],
        ],
        w,
      ) +
      line(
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
      g +=
        line(
          [
            [x, 0, 7],
            [x + s * 8, 0, 7],
            [x + s * 8, 0, 23],
            [x, 0, 23],
          ],
          w,
        ) +
        line(
          [
            [x, 0, 11],
            [x + s * 3, 0, 11],
            [x + s * 3, 0, 19],
            [x, 0, 19],
          ],
          w,
        );
      g += circ(x + s * 6, 15, 0.25);
    }
    return g;
  }
  // Cartoon-sized goals (they match Youssef's cartoon scale). The runner's path goes through the
  // goal mouth, so each goal is two items: the far post with the net, and the near post.
  function goal(x0, s) {
    const h = 5.4,
      zl = 9,
      zr = 21,
      dx = -s * 2.8,
      shd = [0.9, 0.7];
    const sh = poly(
      [
        [x0, 0, zl],
        [x0 + shd[0] * h, 0, zl + shd[1] * h],
        [x0 + shd[0] * h, 0, zr + shd[1] * h],
        [x0, 0, zr],
      ],
      'fill="#0A1A30" opacity="0.16" filter="url(#soft)"',
    );
    let net = '';
    for (let i = 0; i <= 10; i++) {
      const z = zl + ((zr - zl) * i) / 10;
      net += line(
        [
          [x0, h, z],
          [x0 + dx, h * 0.75, z],
          [x0 + dx, 0, z],
        ],
        'stroke="#fff" stroke-width="1.3" opacity="0.5"',
      );
    }
    for (let j = 0; j <= 5; j++) {
      const y = (h * 0.75 * j) / 5;
      net += line(
        [
          [x0 + dx, y, zl],
          [x0 + dx, y, zr],
        ],
        'stroke="#fff" stroke-width="1.3" opacity="0.5"',
      );
    }
    net += line(
      [
        [x0, h, zl],
        [x0 + dx, h * 0.75, zl],
        [x0 + dx, 0, zl],
      ],
      'stroke="#fff" stroke-width="1.3" opacity="0.5"',
    );
    const pw = (F * 0.24) / P(x0, 1, 15).z;
    const bar = (arr) =>
      line(
        arr,
        `stroke="#0A1A30" stroke-width="${pw + 3}" stroke-linejoin="round" stroke-linecap="round"`,
      ) +
      line(
        arr,
        `stroke="#fff" stroke-width="${pw}" stroke-linejoin="round" stroke-linecap="round"`,
      );
    const near = P(x0, 0, zl),
      far = P(x0, 0, zr);
    return [
      {
        z: far.z,
        svg:
          sh +
          net +
          bar([
            [x0, h, zl],
            [x0, h, zr],
            [x0, 0, zr],
          ]),
      },
      {
        z: near.z,
        svg: bar([
          [x0, 0, zl],
          [x0, h, zl],
        ]),
      },
    ];
  }
  function flag(x, z, t) {
    const b = P(x, 0, z),
      tp = P(x, 1.6, z),
      wv = Math.sin(t * 6 + x) * 6,
      w = (F * 0.7) / b.z;
    return {
      z: b.z,
      svg: `<line x1="${b.x}" y1="${b.y}" x2="${tp.x}" y2="${tp.y}" stroke="#F5F7FA" stroke-width="3"/>
      <path d="M ${tp.x} ${tp.y} q ${w / 2} ${wv - w * 0.15} ${w} ${wv * 0.4} l ${-w * 0.1} ${w * 0.5} q ${-w / 2} ${wv * 0.5} ${-w * 0.9} ${-wv * 0.3} z" fill="#C9A35B"/>`,
    };
  }
  function trail(run) {
    if (run <= 0) return '';
    const out = [[0, 0, 0]];
    let left = run;
    for (let i = 0; i < 4 && left > 0; i++) {
      const a = TL.corners[i],
        b = TL.corners[(i + 1) % 4],
        len = TL.sides[i].len,
        k = Math.min(1, left / len);
      for (let m = 1; m <= Math.ceil(len * k); m++) {
        const q = Math.min(m, len * k) / len;
        out.push([a.x + (b.x - a.x) * q, 0.02, a.z + (b.z - a.z) * q]);
      }
      left -= len;
    }
    return (
      line(
        out,
        'stroke="#C9A35B" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" filter="url(#glow)"',
      ) +
      line(out, 'stroke="#C9A35B" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"')
    );
  }
  function labels(t) {
    const spots = [
      [25, -3.6],
      [L + 6, 26],
      [25, W + 2.6],
      [-6, 4],
    ];
    return TL.sides
      .map((s, i) => {
        const k =
          t < s.t + s.dur
            ? 0
            : ease.back(prog(t, s.t + s.dur, 0.5)) * (1 - ease.io(prog(t, TL.tJoke - 0.4, 0.6)));
        if (k <= 0.001) return '';
        const p = P(spots[i][0], 0, spots[i][1]);
        const sc = clamp((F * 2.6) / p.z / 120, 0.6, 1.4) * k;
        return `<g transform="translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) scale(${sc.toFixed(3)})">
        <rect x="-86" y="-38" width="172" height="76" rx="38" fill="#0A1A30" opacity="0.25" transform="translate(4,6)"/>
        <rect x="-86" y="-38" width="172" height="76" rx="38" fill="#FFFFFF" stroke="#C9A35B" stroke-width="4"/>
        <text x="0" y="15" text-anchor="middle" font-family="Jost" font-weight="600" font-size="46" fill="#0F2542">${s.len} m</text></g>`;
      })
      .join('');
  }
  // Foreground props: training cones and a ball, so the near grass is not empty.
  function props() {
    const cones = [
      [6, -6.5],
      [15, -8],
      [35, -8],
      [44, -6.5],
      [58, 12],
    ].map(([x, z], i) => {
      const b = P(x, 0, z),
        tp = P(x, 0.9, z),
        w = (F * 0.45) / b.z;
      return b.z < 12
        ? { z: 0, svg: '' }
        : {
            z: b.z,
            svg: `<ellipse cx="${b.x + w * 0.5}" cy="${b.y}" rx="${w * 1.3}" ry="${w * 0.35}" fill="#0A1A30" opacity="0.2" filter="url(#soft)"/>
        <path d="M ${b.x - w} ${b.y} L ${tp.x} ${tp.y} L ${b.x + w} ${b.y} Z" fill="${i % 2 ? '#3498DB' : '#C9A35B'}" stroke="#0A1A30" stroke-width="2"/>
        <path d="M ${b.x - w * 0.62} ${b.y - (b.y - tp.y) * 0.38} L ${b.x + w * 0.62} ${b.y - (b.y - tp.y) * 0.38}" stroke="#fff" stroke-width="${w * 0.25}"/>`,
          };
    });
    const c = P(-3, 0.4, -1.2),
      r = (F * 0.4) / c.z;
    const ball = {
      z: c.z,
      svg: `<ellipse cx="${c.x + r * 0.6}" cy="${c.y + r}" rx="${r * 1.2}" ry="${r * 0.35}" fill="#0A1A30" opacity="0.25" filter="url(#soft)"/>
      <circle cx="${c.x}" cy="${c.y}" r="${r}" fill="#fff" stroke="#0A1A30" stroke-width="2.5"/>
      <path d="M ${c.x} ${c.y - r * 0.35} l ${r * 0.33} ${r * 0.24} l ${-r * 0.13} ${r * 0.4} h ${-r * 0.4} l ${-r * 0.13} ${-r * 0.4} Z" fill="#0F2542"/>
      <path d="M ${c.x - r * 0.95} ${c.y - r * 0.1} l ${r * 0.25} ${-r * 0.2} M ${c.x + r * 0.95} ${c.y - r * 0.1} l ${-r * 0.25} ${-r * 0.2} M ${c.x - r * 0.4} ${c.y + r * 0.9} l ${r * 0.1} ${-r * 0.3} M ${c.x + r * 0.4} ${c.y + r * 0.9} l ${-r * 0.1} ${-r * 0.3}" stroke="#0F2542" stroke-width="${r * 0.12}"/>`,
    };
    return [...cones, ball];
  }
  return {
    P,
    F,
    setCam,
    props,
    camera,
    sky,
    backdrop,
    ground,
    goal,
    flag,
    trail,
    labels,
    confetti,
    rnd,
  };
})();
