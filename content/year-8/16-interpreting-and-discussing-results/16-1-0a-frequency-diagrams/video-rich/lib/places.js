// Copied from the Factors lesson (whiteboard text changed). The two settings, in the shared flat style with depth and calmer colours: the school's
// five-a-side pitch at break (artificial turf, white lines, a goal, a chain-link fence, the
// school building, a bench with backpacks and water bottles) and a Year 8 classroom after
// school (whiteboard wall, window onto Cairo roofs, desks with backpacks, a phone face down,
// a football under a desk). Units: metres.
window.Pl = (() => {
  const { shade, rng } = W3;
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  const st = (col, sw = 2) =>
    `fill="${col}" stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round"`;

  // ---------- small things ----------
  // A backpack standing on a surface at (x, y, z), w wide, facing the camera.
  function backpack(C, x, y, z, w, col) {
    const h = w * 1.25,
      d = w * 0.5;
    const b = C.box(x - w / 2, z, x + w / 2, z + d, h * 0.82, col, y, { sw: 2 });
    const top = C.P(x, y + h * 0.82, z + d / 2),
      k = C.k(x, y, z);
    const flap = C.poly(
      [
        [x - w * 0.42, y + h * 0.78, z - 0.005],
        [x + w * 0.42, y + h * 0.78, z - 0.005],
        [x + w * 0.38, y + h * 0.5, z - 0.005],
        [x - w * 0.38, y + h * 0.5, z - 0.005],
      ],
      st(shade(col, -0.12)),
    );
    const pocket = C.poly(
      [
        [x - w * 0.3, y + h * 0.36, z - 0.006],
        [x + w * 0.3, y + h * 0.36, z - 0.006],
        [x + w * 0.3, y + h * 0.08, z - 0.006],
        [x - w * 0.3, y + h * 0.08, z - 0.006],
      ],
      st(shade(col, 0.1)),
    );
    const loop = `<path d="M ${f(top.x - w * 0.18 * k)} ${f(top.y)} q ${f(w * 0.18 * k)} ${f(-w * 0.3 * k)} ${f(w * 0.36 * k)} 0" fill="none" stroke="${OUT}" stroke-width="${f(Math.max(2, w * 0.06 * k))}"/>`;
    return { z: b.z, svg: b.svg + flap + pocket + loop };
  }
  function bottle(C, x, y, z, col = '#BFE3F7') {
    const b = C.box(x - 0.035, z - 0.035, x + 0.035, z + 0.035, 0.22, col, y, { sw: 1.5 });
    const cap = C.box(x - 0.022, z - 0.022, x + 0.022, z + 0.022, 0.04, '#1C6FB7', y + 0.22, {
      sw: 1.5,
    });
    return { z: b.z, svg: b.svg + cap.svg };
  }
  function ball(C, x, z, r = 0.11) {
    const p = C.P(x, r, z),
      R = r * C.k(x, r, z);
    return {
      z: p.z,
      svg:
        Sc.shadow(C, x, z, r * 1.2, r * 1.2, 0.3) +
        `<g transform="translate(${f(p.x)},${f(p.y)}) scale(${(R / 17).toFixed(3)})">${'<circle r="17" fill="#FFFFFF" stroke="#0A1A30" stroke-width="3"/><path d="M 0 -6 l 6 4 l -2 7 h -8 l -2 -7 Z" fill="#0F2542"/><path d="M 0 -6 V -16 M 6 -2 L 15 -6 M 4 5 L 9 13 M -4 5 L -9 13 M -6 -2 L -15 -6" stroke="#0F2542" stroke-width="2"/>'}</g>`,
    };
  }

  // ---------- the pitch ----------
  function pitch(C, t, o = {}) {
    const items = [];
    let s = Sc.sky(C, t, {
      ground: '#3E7A5C',
      clouds: [
        [300, 90, 1],
        [1200, 70, 0.8],
      ],
      gold: o.gold,
    });
    // school building behind
    const bx0 = -16,
      bx1 = 16,
      bz = 18;
    s += C.box(bx0, bz, bx1, bz + 4, 8.5, '#E8DDC6').svg;
    for (let fl = 0; fl < 3; fl++)
      for (let i = 0; i < 14; i++) {
        const wx = bx0 + 1.2 + i * 2.2,
          wy = 1.2 + fl * 2.5;
        s += C.poly(
          [
            [wx, wy, bz - 0.01],
            [wx + 1.2, wy, bz - 0.01],
            [wx + 1.2, wy + 1.5, bz - 0.01],
            [wx, wy + 1.5, bz - 0.01],
          ],
          `fill="#9CC3E0" stroke="${OUT}" stroke-width="1.5"`,
        );
      }
    s += C.box(-3, bz - 1.2, 3, bz, 0.3, '#C9A35B', 8.2).svg; // brass sign band
    // trees between building and fence
    for (const [x, z, h] of [
      [-12, 13, 5],
      [-6, 14, 5.6],
      [5, 13.5, 5.2],
      [11, 14, 5.8],
    ])
      s += Sc.tree(C, x, z, h, 0).svg;
    // turf with lines
    s += C.quad(-14, -2, 14, 10, 'fill="#3E7A5C"');
    const r = rng(5);
    for (let i = 0; i < 7; i++)
      s += C.quad(
        -14,
        -2 + i * 1.8,
        14,
        -1.1 + i * 1.8,
        `fill="#447F61" opacity="${0.5 + r() * 0.3}"`,
      );
    const line = 'stroke="#F5F7FA" stroke-width="4" opacity="0.9"';
    s += C.line(
      [
        [-12, 0.01, 7],
        [12, 0.01, 7],
      ],
      line,
    );
    s += C.line(
      [
        [1.5, 0.01, 7],
        [1.5, 0.01, -2],
      ],
      line,
    );
    // centre circle (approx)
    const cc = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      cc.push([1.5 + Math.cos(a) * 2.2, 0.01, 3.6 + Math.sin(a) * 2.2]);
    }
    s += C.line(cc, line);
    // goal at the back right
    const gp = 'stroke="#F5F7FA" stroke-width="7" stroke-linecap="round"';
    s += C.line(
      [
        [6.2, 0, 7.6],
        [6.2, 2, 7.6],
        [10.2, 2, 7.6],
        [10.2, 0, 7.6],
      ],
      gp,
    );
    for (let i = 1; i < 8; i++)
      s += C.line(
        [
          [6.2 + i * 0.5, 0, 8.4],
          [6.2 + i * 0.5, 2, 7.6],
        ],
        'stroke="#DCE2EA" stroke-width="1.5" opacity="0.6"',
      );
    // fence
    const fz = 9.5;
    let mesh = '';
    for (let x = -14; x <= 14; x += 0.5)
      mesh += C.line(
        [
          [x, 0, fz],
          [x + 0.5, 3, fz],
        ],
        'stroke="#C3CCD6" stroke-width="1" opacity="0.55"',
      );
    for (let x = -14; x <= 14; x += 0.5)
      mesh += C.line(
        [
          [x + 0.5, 0, fz],
          [x, 3, fz],
        ],
        'stroke="#C3CCD6" stroke-width="1" opacity="0.55"',
      );
    s += mesh;
    for (let x = -14; x <= 14; x += 3)
      s += C.line(
        [
          [x, 0, fz],
          [x, 3, fz],
        ],
        'stroke="#7C8796" stroke-width="4"',
      );
    s += C.line(
      [
        [-14, 3, fz],
        [14, 3, fz],
      ],
      'stroke="#7C8796" stroke-width="4"',
    );
    // bench with backpacks and bottles (front left)
    const bz2 = o.benchZ ?? 1.6;
    items.push(C.box(-4.6, bz2, -1.4, bz2 + 0.4, 0.42, '#B9814B', 0, { sw: 2 }));
    items.push(backpack(C, -4.1, 0.42, bz2 + 0.05, 0.36, '#1F3A5E'));
    items.push(backpack(C, -3.4, 0.42, bz2 + 0.05, 0.34, '#6B7F99'));
    items.push(backpack(C, -2.2, 0.42, bz2 + 0.05, 0.36, '#8A6A24'));
    items.push(bottle(C, -2.8, 0.42, bz2 + 0.2));
    items.push(bottle(C, -1.7, 0.42, bz2 + 0.22, '#DDEFD8'));
    if (o.ball !== false) items.push(ball(C, o.ballX ?? 0.6, o.ballZ ?? 0.4));
    return { bg: s, items };
  }

  // ---------- the classroom ----------
  function classroom(C, t) {
    const items = [];
    const WZ = 4.2;
    let s = `<rect width="1920" height="1080" fill="#E7ECF2"/>`;
    // floor
    s += C.quad(-8, -6, 8, WZ, 'fill="#C9B28E"');
    for (let i = 0; i < 16; i++)
      s += C.line(
        [
          [-8 + i, 0.002, -6],
          [-8 + i, 0.002, WZ],
        ],
        'stroke="#B39C78" stroke-width="1.5" opacity="0.6"',
      );
    // back wall
    s += C.poly(
      [
        [-8, 0, WZ],
        [8, 0, WZ],
        [8, 3.4, WZ],
        [-8, 3.4, WZ],
      ],
      'fill="#E9EEF3" stroke="#C3CCD6" stroke-width="2"',
    );
    s += C.poly(
      [
        [-8, 0, WZ - 0.01],
        [8, 0, WZ - 0.01],
        [8, 0.12, WZ - 0.01],
        [-8, 0.12, WZ - 0.01],
      ],
      'fill="#5B6F8C"',
    );
    // window onto Cairo roofs (left)
    const wx0 = -6.2,
      wx1 = -3.4,
      wy0 = 1.0,
      wy1 = 2.7,
      z = WZ - 0.01;
    s += C.poly(
      [
        [wx0, wy0, z],
        [wx1, wy0, z],
        [wx1, wy1, z],
        [wx0, wy1, z],
      ],
      'fill="#A9D2EE" stroke="#0A1A30" stroke-width="3"',
    );
    const rr = rng(11);
    for (let i = 0; i < 7; i++) {
      const x0 = wx0 + 0.1 + i * 0.4,
        h = 0.3 + rr() * 0.6;
      s += C.poly(
        [
          [x0, wy0, z],
          [x0 + 0.36, wy0, z],
          [x0 + 0.36, wy0 + h, z],
          [x0, wy0 + h, z],
        ],
        `fill="${['#D9C7A6', '#CDB894', '#E3D5BB'][i % 3]}"`,
      );
    }
    s += C.line(
      [
        [(wx0 + wx1) / 2, wy0, z],
        [(wx0 + wx1) / 2, wy1, z],
      ],
      'stroke="#0A1A30" stroke-width="3"',
    );
    // whiteboard on the wall (centre right) with faint old marks
    const b0 = -2.2,
      b1 = 3.4;
    s += C.poly(
      [
        [b0, 1.0, z],
        [b1, 1.0, z],
        [b1, 2.9, z],
        [b0, 2.9, z],
      ],
      'fill="#FFFFFF" stroke="#8C96A3" stroke-width="5"',
    );
    s += C.poly(
      [
        [b0, 0.95, z - 0.08],
        [b1, 0.95, z - 0.08],
        [b1, 1.0, z],
        [b0, 1.0, z],
      ],
      'fill="#8C96A3"',
    );
    s += C.line(
      [
        [b0 + 0.3, 2.5, z],
        [b0 + 1.6, 2.5, z],
      ],
      'stroke="#C9D3DE" stroke-width="3"',
    );
    s += C.line(
      [
        [b0 + 0.3, 2.2, z],
        [b0 + 1.1, 2.2, z],
      ],
      'stroke="#C9D3DE" stroke-width="3"',
    );
    // marker notes on the board: the tournament reminder
    const bt = (x, y, txt, size, col = '#1C3D66') => {
      const p = C.P(x, y, z),
        k = C.k(x, y, z);
      return `<text x="${f(p.x)}" y="${f(p.y)}" font-family="Jost" font-weight="500" font-size="${f(size * k)}" fill="${col}" opacity="0.75">${txt}</text>`;
    };
    s += bt(b0 + 0.25, 2.62, 'Year 8 league: stats page', 0.17);
    s += bt(b0 + 0.25, 2.36, 'frequency diagrams', 0.12, '#5B6F8C');
    // noticeboard with pinned sheets (left of the board)
    s += C.poly(
      [
        [-3.2, 1.3, z],
        [-2.45, 1.3, z],
        [-2.45, 2.5, z],
        [-3.2, 2.5, z],
      ],
      'fill="#C9A980" stroke="#0A1A30" stroke-width="2"',
    );
    for (const [nx, ny, c] of [
      [-3.1, 2.4, '#FFFFFF'],
      [-2.8, 2.15, '#DDEFD8'],
      [-3.05, 1.8, '#FCE7B0'],
    ])
      s += C.poly(
        [
          [nx, ny, z - 0.005],
          [nx + 0.28, ny, z - 0.005],
          [nx + 0.28, ny - 0.36, z - 0.005],
          [nx, ny - 0.36, z - 0.005],
        ],
        `fill="${c}" stroke="#8C96A3" stroke-width="1"`,
      );
    // clock
    const cp = C.P(5.2, 2.6, z),
      ck = C.k(5.2, 2.6, z) * 0.28;
    s += `<circle cx="${f(cp.x)}" cy="${f(cp.y)}" r="${f(ck)}" fill="#FFFFFF" stroke="#0A1A30" stroke-width="3"/><path d="M ${f(cp.x)} ${f(cp.y)} v ${f(-ck * 0.7)} M ${f(cp.x)} ${f(cp.y)} h ${f(ck * 0.5)}" stroke="#0F2542" stroke-width="3"/>`;
    // desks: top and legs, two rows
    const desk = (x, zz, w = 1.2) => {
      const top = C.box(x - w / 2, zz, x + w / 2, zz + 0.6, 0.05, '#D8C3A0', 0.72, { sw: 2 });
      let legs = '';
      for (const [lx, lz] of [
        [x - w / 2 + 0.06, zz + 0.06],
        [x + w / 2 - 0.06, zz + 0.06],
        [x - w / 2 + 0.06, zz + 0.54],
        [x + w / 2 - 0.06, zz + 0.54],
      ])
        legs += C.line(
          [
            [lx, 0, lz],
            [lx, 0.72, lz],
          ],
          'stroke="#5B6F8C" stroke-width="4"',
        );
      return { z: top.z, svg: legs + top.svg };
    };
    items.push(desk(-4.4, 1.9), desk(-2.6, 1.9), desk(2.6, 2.2), desk(-4.2, -1.6, 1.3));
    items.push(backpack(C, 2.0, 0, 2.0, 0.38, '#6B7F99'));
    items.push(backpack(C, -3.2, 0, 1.7, 0.4, '#1F3A5E'));
    items.push(ball(C, -4.6, 2.2));
    // phone face down on the front desk
    const ph = C.box(-2.45, 2.05, -2.25, 2.4, 0.015, '#1B2A3F', 0.77, { sw: 1.5 });
    items.push({ z: ph.z - 0.01, svg: ph.svg });
    return { bg: s, items };
  }

  return { pitch, classroom, backpack, bottle, ball };
})();
