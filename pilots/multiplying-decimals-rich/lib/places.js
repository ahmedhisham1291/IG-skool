// The two settings of the lesson, in the shared flat style with depth: the fabric shop (back wall
// of cloth rolls, wooden counter with a brass metre ruler, lanterns, the street door) and the
// fruit-juice stand on a Cairo street (flats, balconies, awning, oranges, scale). Units: metres.
window.Pl = (() => {
  const { shade, rng } = W3;
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  const esc = HUD.esc;

  // Text lying on a plane: origin o, and the world vectors ex, ey that one text unit spans to the
  // right and downwards. An affine fit of the perspective, fine for small labels.
  function text3d(C, o, ex, ey, s, size, attrs = '') {
    const O = C.P(...o),
      X = C.P(o[0] + ex[0], o[1] + ex[1], o[2] + ex[2]),
      Y = C.P(o[0] + ey[0], o[1] + ey[1], o[2] + ey[2]);
    const m = [X.x - O.x, X.y - O.y, Y.x - O.x, Y.y - O.y, O.x, O.y];
    return `<g transform="matrix(${m.map((v) => v.toFixed(4)).join(',')})"><text x="0" y="0" text-anchor="middle" font-family="Jost" font-weight="600" font-size="${size}" ${attrs}>${esc(s)}</text></g>`;
  }
  // A cylinder lying along z (a cloth roll seen from its end).
  function roll(C, x, y, z0, z1, r, col) {
    const a = C.P(x, y, z0),
      b = C.P(x, y, z1),
      ra = r * C.k(x, y, z0),
      rb = r * C.k(x, y, z1);
    const dx = b.x - a.x,
      dy = b.y - a.y,
      L = Math.hypot(dx, dy) || 1,
      nx = -dy / L,
      ny = dx / L;
    const body = `<circle cx="${f(b.x)}" cy="${f(b.y)}" r="${f(rb)}" fill="${shade(col, -0.15)}" stroke="${OUT}" stroke-width="2"/><path d="M ${f(a.x + nx * ra)} ${f(a.y + ny * ra)} L ${f(b.x + nx * rb)} ${f(b.y + ny * rb)} L ${f(b.x - nx * rb)} ${f(b.y - ny * rb)} L ${f(a.x - nx * ra)} ${f(a.y - ny * ra)} Z" fill="${shade(col, -0.15)}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>`;
    const end = `<circle cx="${f(a.x)}" cy="${f(a.y)}" r="${f(ra)}" fill="${col}" stroke="${OUT}" stroke-width="2"/>
      <circle cx="${f(a.x)}" cy="${f(a.y)}" r="${f(ra * 0.62)}" fill="none" stroke="${shade(col, -0.2)}" stroke-width="${f(Math.max(1, ra * 0.08))}"/>
      <circle cx="${f(a.x)}" cy="${f(a.y)}" r="${f(ra * 0.22)}" fill="#E9D9B8" stroke="${OUT}" stroke-width="1.5"/>`;
    return { z: a.z, svg: body + end };
  }
  // just the end of a roll on a shelf, with a soft shadow behind it
  function rollEnd(C, x, y, z, r, col) {
    const a = C.P(x, y, z),
      ra = r * C.k(x, y, z);
    return `<circle cx="${f(a.x + ra * 0.12)}" cy="${f(a.y + ra * 0.14)}" r="${f(ra)}" fill="${OUT}" opacity="0.35"/>
      <circle cx="${f(a.x)}" cy="${f(a.y)}" r="${f(ra)}" fill="${col}" stroke="${OUT}" stroke-width="2"/>
      <circle cx="${f(a.x)}" cy="${f(a.y)}" r="${f(ra * 0.62)}" fill="none" stroke="${shade(col, -0.2)}" stroke-width="${f(Math.max(1, ra * 0.08))}"/>
      <circle cx="${f(a.x)}" cy="${f(a.y)}" r="${f(ra * 0.22)}" fill="#E9D9B8" stroke="${OUT}" stroke-width="1.5"/>`;
  }
  const CLOTH = [
    '#C23B3B',
    '#F2C94C',
    '#2E8064',
    '#9B6BD3',
    '#E58FB5',
    '#F29E4C',
    '#1C6FB7',
    '#F5F7FA',
    '#6B4A2B',
    '#3A9150',
    '#E8423F',
    '#5DADE2',
  ];

  // ---------- the fabric shop ----------
  function floor(C, x0, z0, x1, z1) {
    let s = C.quad(x0, z0, x1, z1, 'fill="#E9DCC3"');
    for (let x = Math.ceil(x0); x < x1; x += 1)
      for (let z = Math.ceil(z0); z < z1; z += 1)
        if ((x + z) % 2 === 0) s += C.quad(x, z, x + 1, z + 1, 'fill="#D8C29C"', 0.001);
    for (let x = Math.ceil(x0); x < x1; x += 1)
      for (let z = Math.ceil(z0); z < z1; z += 1) {
        const c = C.P(x + 0.5, 0.002, z + 0.5);
        if (c.z < 0.5) continue;
        const r = 0.18 * C.k(x + 0.5, 0, z + 0.5);
        s += `<ellipse cx="${f(c.x)}" cy="${f(c.y)}" rx="${f(r)}" ry="${f(r * 0.35)}" fill="none" stroke="#B5523A" stroke-width="2" opacity="0.45"/>`;
      }
    return s;
  }
  function backWall(C, t) {
    const zw = 4.5;
    let s = C.poly(
      [
        [-9, 0, zw],
        [12, 0, zw],
        [12, 6, zw],
        [-9, 6, zw],
      ],
      'fill="#F2E6D0"',
    );
    s += C.poly(
      [
        [-9, 0, zw - 0.01],
        [12, 0, zw - 0.01],
        [12, 0.35, zw - 0.01],
        [-9, 0.35, zw - 0.01],
      ],
      'fill="#2E8064"',
    );
    // shelves of cloth rolls, ends towards us
    const sx0 = -4.2,
      sx1 = 5.4;
    s += C.box(sx0 - 0.1, 3.9, sx1 + 0.1, 4.45, 3.3, '#8A5A34', 0, {
      side: '#7A4E2C',
      top: '#A06C40',
    }).svg;
    const r = rng(11);
    for (let row = 0; row < 4; row++) {
      const y = 0.35 + row * 0.78;
      s += C.box(sx0, 3.85, sx1, 4.45, 0.06, '#B9814B', y - 0.06, { top: '#C98F56' }).svg;
      for (let x = sx0 + 0.19; x < sx1 - 0.1; x += 0.36) {
        for (let k = 0; k < 2; k++) {
          const col = CLOTH[Math.floor(r() * CLOTH.length)];
          const rr = 0.17,
            cy = y + rr + k * 0.33;
          s += rollEnd(C, x + (k ? 0.18 : 0) - 0.02, cy, 3.9, rr, col);
        }
      }
    }
    // the street door on the right: bright daylight, a bit of the street
    s += C.poly(
      [
        [7, 0, zw - 0.02],
        [9.4, 0, zw - 0.02],
        [9.4, 3.1, zw - 0.02],
        [8.2, 3.7, zw - 0.02],
        [7, 3.1, zw - 0.02],
      ],
      `fill="#FCE7B0" stroke="${OUT}" stroke-width="3"`,
    );
    s += C.poly(
      [
        [7, 0, zw - 0.03],
        [9.4, 0, zw - 0.03],
        [9.4, 0.9, zw - 0.03],
        [7, 0.9, zw - 0.03],
      ],
      'fill="#D8C29C"',
    );
    s += C.poly(
      [
        [7.4, 1.2, zw - 0.03],
        [8.4, 1.2, zw - 0.03],
        [8.4, 3.0, zw - 0.03],
        [7.4, 3.0, zw - 0.03],
      ],
      'fill="#E9C9A0" opacity="0.8"',
    );
    // a framed football team photo and a calendar-ish poster on the left wall area
    s += C.poly(
      [
        [-7.6, 1.6, zw - 0.02],
        [-5.4, 1.6, zw - 0.02],
        [-5.4, 3.0, zw - 0.02],
        [-7.6, 3.0, zw - 0.02],
      ],
      `fill="#3498DB" stroke="#6B4A2B" stroke-width="6"`,
    );
    s += C.poly(
      [
        [-7.3, 1.75, zw - 0.03],
        [-5.7, 1.75, zw - 0.03],
        [-5.7, 2.15, zw - 0.03],
        [-7.3, 2.15, zw - 0.03],
      ],
      'fill="#2E8064"',
    );
    for (let i = 0; i < 5; i++) {
      const p = C.P(-7.1 + i * 0.36, 2.35, zw - 0.03),
        k = C.k(-7, 2.3, zw);
      s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(0.09 * k)}" fill="#A8683F"/><rect x="${f(p.x - 0.1 * k)}" y="${f(p.y + 0.08 * k)}" width="${f(0.2 * k)}" height="${f(0.22 * k)}" fill="#fff"/>`;
    }
    return s;
  }
  // a hanging brass lantern (fanous) at (x, y, z)
  function lantern(C, x, y, z, t, i = 0) {
    const sw = Math.sin(t * 1.1 + i) * 0.03;
    const top = C.P(x, 6, z),
      c = C.P(x + sw, y, z),
      k = C.k(x, y, z);
    const w = 0.22 * k,
      h = 0.42 * k;
    return {
      z: c.z,
      svg: `<line x1="${f(top.x)}" y1="${f(top.y)}" x2="${f(c.x)}" y2="${f(c.y - h * 0.7)}" stroke="${OUT}" stroke-width="2.5"/>
      <circle cx="${f(c.x)}" cy="${f(c.y)}" r="${f(h * 1.6)}" fill="url(#sun)" opacity="0.55"/>
      <path d="M ${f(c.x)} ${f(c.y - h * 0.75)} L ${f(c.x + w)} ${f(c.y - h * 0.3)} L ${f(c.x + w * 0.8)} ${f(c.y + h * 0.4)} L ${f(c.x)} ${f(c.y + h * 0.65)} L ${f(c.x - w * 0.8)} ${f(c.y + h * 0.4)} L ${f(c.x - w)} ${f(c.y - h * 0.3)} Z" fill="#F7D774" stroke="#8A6A24" stroke-width="3" stroke-linejoin="round"/>
      <path d="M ${f(c.x)} ${f(c.y - h * 0.75)} L ${f(c.x)} ${f(c.y + h * 0.65)} M ${f(c.x - w)} ${f(c.y - h * 0.3)} L ${f(c.x + w)} ${f(c.y - h * 0.3)}" stroke="#8A6A24" stroke-width="2"/>
      <circle cx="${f(c.x)}" cy="${f(c.y + h * 0.05)}" r="${f(w * 0.35)}" fill="#FFF6DD"/>`,
    };
  }
  // The counter: wooden, front panel with carved squares; the top is at y = 1.
  const CT = { x0: -1.6, x1: 4.6, z0: 0.8, z1: 1.8, h: 1 };
  function counter(C) {
    const b = C.box(CT.x0, CT.z0, CT.x1, CT.z1, CT.h, '#A9713F', 0, {
      top: '#C98F56',
      side: '#8A5A34',
    });
    let s = Sc.shadow(C, (CT.x0 + CT.x1) / 2, CT.z0, 3.6, 0.6, 0.25) + b.svg;
    for (let x = CT.x0 + 0.3; x < CT.x1 - 0.5; x += 1.05)
      s += C.poly(
        [
          [x, 0.15, CT.z0 - 0.01],
          [x + 0.85, 0.15, CT.z0 - 0.01],
          [x + 0.85, 0.8, CT.z0 - 0.01],
          [x, 0.8, CT.z0 - 0.01],
        ],
        `fill="#B9814B" stroke="#6B4A2B" stroke-width="2.5"`,
      );
    return { z: b.z, svg: s };
  }
  // the brass metre ruler set in the front edge of the counter top, 0 at x = x0
  function ruler(C, x0, len, o = {}) {
    const y = CT.h + 0.003,
      za = CT.z0 + 0.04,
      zb = CT.z0 + 0.14;
    let s = C.quad(
      x0 - 0.05,
      za,
      x0 + len + 0.05,
      zb,
      `fill="#D8B46A" stroke="#8A6A24" stroke-width="2"`,
      y,
    );
    for (let i = 0; i <= len * 10 + 1e-6; i++) {
      const x = x0 + i / 10,
        big = i % 10 === 0,
        mid = i % 5 === 0;
      s += C.line(
        [
          [x, y, zb],
          [x, y, zb - (big ? 0.09 : mid ? 0.06 : 0.035)],
        ],
        `stroke="${OUT}" stroke-width="${big ? 3 : 1.6}"`,
      );
    }
    if (o.labels !== false)
      for (let m = 0; m <= len; m++)
        s += (() => {
          const p = C.P(x0 + m, y, za - 0.02);
          return HUD.pill(p.x, p.y + 22, `${m} m`, 1, { ...HUD.tones.brass, size: 26, sw: 3 });
        })();
    return s;
  }
  // a blue cloth roll on the counter with u metres unrolled along the ruler
  function cloth(C, x0, u, col = '#1C6FB7') {
    const y = CT.h + 0.006;
    let s = '';
    if (u > 0.01) {
      s += C.quad(
        x0,
        CT.z0 + 0.18,
        x0 + u,
        CT.z1 - 0.12,
        `fill="${col}" stroke="${OUT}" stroke-width="2"`,
        y,
      );
      for (let i = 1; i < 4; i++)
        s += C.line(
          [
            [x0 + 0.02, y + 0.001, CT.z0 + 0.18 + i * 0.3],
            [x0 + u - 0.02, y + 0.001, CT.z0 + 0.18 + i * 0.3],
          ],
          `stroke="${shade(col, 0.25)}" stroke-width="2" opacity="0.7"`,
        );
      // the cut end, a little wavy
      s += C.line(
        [
          [x0 + u, y + 0.002, CT.z0 + 0.18],
          [x0 + u, y + 0.002, CT.z1 - 0.12],
        ],
        `stroke="${shade(col, -0.3)}" stroke-width="4"`,
      );
    }
    const r = 0.21 - 0.04 * Math.min(1, u / 3);
    return roll(C, x0 - r, y + r, CT.z0 + 0.14, CT.z1 - 0.08, r, col).svg + s;
  }
  // a little price tag on a string: two lines of text, standing at (x, y, z)
  function tag(C, x, y, z, l1, l2, k = 1, o = {}) {
    if (k <= 0.001) return '';
    const p = C.P(x, y, z),
      sc = (C.k(x, y, z) / 260) * k * (o.scale || 1);
    const w = Math.max(HUD.tw(l1, 58, 700), HUD.tw(l2, 34, 600, 'Inter')) + 70;
    return `<g transform="translate(${f(p.x)},${f(p.y)}) scale(${sc.toFixed(4)}) rotate(${o.rot ?? -4})">
      <path d="M 0 0 L 0 40" stroke="${OUT}" stroke-width="4"/>
      <rect x="${f(-w / 2 + 5)}" y="44" width="${f(w)}" height="160" rx="18" fill="#00000033"/>
      <rect x="${f(-w / 2)}" y="36" width="${f(w)}" height="160" rx="18" fill="#FFF8E7" stroke="${OUT}" stroke-width="5"/>
      <circle cx="0" cy="56" r="9" fill="${OUT}"/>
      <text x="0" y="122" text-anchor="middle" font-family="Jost" font-weight="700" font-size="58" fill="${o.col || '#0F2542'}">${esc(l1)}</text>
      <text x="0" y="174" text-anchor="middle" font-family="Inter" font-weight="600" font-size="34" fill="#51607A">${esc(l2)}</text></g>`;
  }
  // everything of the shop that is not on the counter
  function shop(C, t) {
    let s =
      `<rect width="1920" height="1080" fill="#F2E6D0"/>` +
      floor(C, -10, -10, 13, 4.5) +
      backWall(C, t);
    // light pool from the door
    const d = C.P(8.2, 0, 2.5);
    s += `<ellipse cx="${f(d.x)}" cy="${f(d.y)}" rx="${f(2 * C.k(8.2, 0, 2.5))}" ry="${f(0.5 * C.k(8.2, 0, 2.5))}" fill="#FFF4DC" opacity="0.5" filter="url(#glow)"/>`;
    return s;
  }
  function shopProps(C, t) {
    const items = [counter(C)];
    items.push(
      lantern(C, -0.5, 3.2, 1.2, t, 0),
      lantern(C, 3.2, 3.3, 1.4, t, 2),
      lantern(C, 6.5, 3.4, 2.6, t, 4),
    );
    // upright rolls in a basket by the door
    const bx = 6.4,
      bz = 2.6;
    const basket = C.box(bx - 0.45, bz - 0.45, bx + 0.45, bz + 0.45, 0.7, '#C98F56', 0, {
      top: '#6B4A2B',
    });
    let up = '';
    [
      ['#C23B3B', -0.2, 1.9],
      ['#F2C94C', 0.1, 2.1],
      ['#2E8064', 0.25, 1.7],
      ['#9B6BD3', -0.05, 1.6],
    ].forEach(([c, dx, h]) => {
      up += C.box(bx + dx - 0.08, bz - 0.08, bx + dx + 0.08, bz + 0.08, h, c, 0).svg;
    });
    items.push(
      { z: basket.z + 0.01, svg: up },
      { z: basket.z - 0.01, svg: Sc.shadow(C, bx, bz, 0.6, 0.6, 0.2) + basket.svg },
    );
    return items;
  }

  // ---------- the street and the juice stand ----------
  const ST = { x0: -1.5, x1: 2.5, z0: 1.6, z1: 2.6, h: 1.1 };
  function building(C, x0, x1, z, h, wall, i) {
    let s = C.box(x0, z, x1, z + 3, h, wall, 0, { stroke: '#51607A' }).svg;
    const floors = Math.floor(h / 3.2) - 1;
    // ground floor: a shop front with a coloured shutter and a sign band
    const sh = ['#C23B3B', '#2E8064', '#1C6FB7', '#C9A35B'][i % 4];
    s += C.poly(
      [
        [x0 + 0.6, 0, z - 0.01],
        [x1 - 0.6, 0, z - 0.01],
        [x1 - 0.6, 2.6, z - 0.01],
        [x0 + 0.6, 2.6, z - 0.01],
      ],
      `fill="#51607A" stroke="#0A1A30" stroke-width="2"`,
    );
    for (let yy = 0.25; yy < 2.6; yy += 0.25)
      s += C.line(
        [
          [x0 + 0.6, yy, z - 0.02],
          [x1 - 0.6, yy, z - 0.02],
        ],
        'stroke="#9AA5B1" stroke-width="1.5"',
      );
    s += C.poly(
      [
        [x0 + 0.4, 2.6, z - 0.02],
        [x1 - 0.4, 2.6, z - 0.02],
        [x1 - 0.4, 3.2, z - 0.02],
        [x0 + 0.4, 3.2, z - 0.02],
      ],
      `fill="${sh}" stroke="#0A1A30" stroke-width="2"`,
    );
    for (let fl = 0; fl < floors; fl++) {
      const y = 4.2 + fl * 3.2;
      for (let x = x0 + 0.8; x < x1 - 1; x += 2.2) {
        s += C.poly(
          [
            [x, y + 0.6, z - 0.01],
            [x + 1.1, y + 0.6, z - 0.01],
            [x + 1.1, y + 2.2, z - 0.01],
            [x, y + 2.2, z - 0.01],
          ],
          `fill="${fl % 2 ? '#2B5C99' : '#24476F'}" stroke="#51607A" stroke-width="2"`,
        );
        s += C.poly(
          [
            [x - 0.15, y + 0.6, z - 0.01],
            [x + 0.2, y + 0.6, z - 0.01],
            [x + 0.2, y + 2.2, z - 0.01],
            [x - 0.15, y + 2.2, z - 0.01],
          ],
          'fill="#5E8C6A"',
        );
        if (fl > 0 && (x + i) % 3 < 1.5)
          s +=
            C.box(x - 0.3, z - 0.7, x + 1.4, z, 0.12, '#CDB487', y + 0.5).svg +
            C.line(
              [
                [x - 0.3, y + 1.3, z - 0.7],
                [x + 1.4, y + 1.3, z - 0.7],
              ],
              `stroke="#51607A" stroke-width="3"`,
            );
      }
    }
    return { z: C.P((x0 + x1) / 2, 0, z).z, svg: s };
  }
  function laundry(C, x0, x1, y, z, t) {
    const a = C.P(x0, y, z),
      b = C.P(x1, y, z);
    let s = `<path d="M ${f(a.x)} ${f(a.y)} Q ${f((a.x + b.x) / 2)} ${f(a.y + 20)} ${f(b.x)} ${f(b.y)}" stroke="#51607A" stroke-width="2" fill="none"/>`;
    const cols = ['#E8423F', '#F5F7FA', '#3498DB', '#F2C94C', '#E58FB5'];
    for (let i = 0; i < 5; i++) {
      const u = (i + 0.7) / 6,
        p = { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u + 20 * 4 * u * (1 - u) };
      const k = C.k(x0, y, z),
        w = 0.5 * k,
        h = 0.6 * k,
        sw = Math.sin(t * 1.5 + i) * 3;
      s += `<path d="M ${f(p.x - w / 2)} ${f(p.y)} L ${f(p.x + w / 2)} ${f(p.y)} L ${f(p.x + w / 2 + sw)} ${f(p.y + h)} L ${f(p.x - w / 2 + sw)} ${f(p.y + h)} Z" fill="${cols[i]}" stroke="#51607A" stroke-width="1.5"/>`;
    }
    return s;
  }
  function street(C, t, o = {}) {
    let s = Sc.sky(C, t, { ground: '#CDB487', sunX: 1500, gold: o.gold });
    // road and pavement
    s += C.quad(-40, 4.5, 300, 9, 'fill="#5B6472"');
    for (let x = -40; x < 300; x += 4)
      s += C.quad(x, 6.6, x + 2, 6.8, 'fill="#F5F7FA" opacity="0.8"', 0.005);
    s += C.quad(-40, -20, 300, 4.5, 'fill="#D8C9A8"');
    for (let x = -40; x < 300; x += 1.2)
      s += C.line(
        [
          [x, 0.003, -20],
          [x, 0.003, 4.5],
        ],
        'stroke="#C2B08B" stroke-width="1.5"',
      );
    s += C.quad(-40, 4.3, 300, 4.5, 'fill="#9AA5B1"', 0.12);
    const items = [];
    const walls = ['#E9D9B8', '#E3C9A0', '#F2E6D0', '#D9B98F', '#E9CBB0', '#E3D3B4'];
    for (let i = 0; i < 30; i++) {
      const x0 = -24 + i * 8.6;
      if (C.P(x0 + 4, 0, 12).z < 0.5 || C.P(x0 + 4, 0, 12).x > 2400 || C.P(x0 + 4, 0, 12).x < -600)
        continue;
      items.push(building(C, x0, x0 + 8.2, 12, 9.6 + (i % 3) * 3.2, walls[i % walls.length], i));
    }
    if (o.trees)
      for (let x = 16; x < 240; x += 7) {
        const tr = Sc.tree(C, x, -15 - (x % 3), 6 + (x % 4) * 0.6, x % 2);
        if (C.P(x, 0, -9.5).z > 9) items.push(tr);
      }
    s += W3.paint(items);
    s += laundry(C, -6, 2, 10.8, 11.9, t) + laundry(C, 30, 38, 14, 11.9, t);
    return s;
  }
  // a hanging net of oranges at (x, y, z)
  function net(C, x, y, z, t, i) {
    const p = C.P(x + Math.sin(t * 1.3 + i) * 0.02, y, z),
      k = C.k(x, y, z);
    let s = `<path d="M ${f(p.x)} ${f(p.y - 0.4 * k)} L ${f(p.x)} ${f(p.y)}" stroke="${OUT}" stroke-width="2"/>`;
    const pos = [
      [0, 0.1],
      [-0.12, 0.2],
      [0.12, 0.2],
      [0, 0.3],
      [-0.1, 0.4],
      [0.1, 0.4],
      [0, 0.5],
    ];
    for (const [dx, dy] of pos)
      s += `<circle cx="${f(p.x + dx * k)}" cy="${f(p.y + dy * k)}" r="${f(0.085 * k)}" fill="#F29E4C" stroke="${OUT}" stroke-width="2"/>`;
    s += `<path d="M ${f(p.x - 0.18 * k)} ${f(p.y + 0.05 * k)} L ${f(p.x)} ${f(p.y + 0.62 * k)} L ${f(p.x + 0.18 * k)} ${f(p.y + 0.05 * k)}" stroke="#2E8064" stroke-width="1.5" fill="none" opacity="0.8"/>`;
    return s;
  }
  function stand(C, t, o = {}) {
    const items = [];
    const b = C.box(ST.x0, ST.z0, ST.x1, ST.z1, ST.h, '#2E8064', 0, {
      top: '#F5F7FA',
      side: '#236B55',
    });
    let front = '';
    // blue and white tiles on the front
    for (let x = ST.x0; x < ST.x1 - 0.01; x += 0.25)
      for (let y = 0.1; y < ST.h - 0.1; y += 0.25)
        if ((Math.round(x * 4) + Math.round(y * 4)) % 2 === 0)
          front += C.poly(
            [
              [x, y, ST.z0 - 0.01],
              [x + 0.25, y, ST.z0 - 0.01],
              [x + 0.25, y + 0.25, ST.z0 - 0.01],
              [x, y + 0.25, ST.z0 - 0.01],
            ],
            'fill="#BFE3F7"',
          );
    items.push({ z: b.z, svg: Sc.shadow(C, 0.5, ST.z0, 2.4, 0.5, 0.25) + b.svg + front });
    // poles and striped awning
    let aw = '';
    for (const x of [ST.x0 + 0.05, ST.x1 - 0.05])
      aw += C.box(x - 0.04, ST.z0 - 0.04, x + 0.04, ST.z0 + 0.04, 2.5, '#51607A').svg;
    for (let i = 0; i < 8; i++) {
      const x = ST.x0 - 0.2 + i * 0.55;
      aw += C.poly(
        [
          [x, 2.5, ST.z0 - 0.5],
          [x + 0.55, 2.5, ST.z0 - 0.5],
          [x + 0.55, 2.8, ST.z1],
          [x, 2.8, ST.z1],
        ],
        `fill="${i % 2 ? '#F5F7FA' : '#C23B3B'}" stroke="${OUT}" stroke-width="2"`,
      );
    }
    for (let i = 0; i < 8; i++) {
      const x = ST.x0 - 0.2 + i * 0.55,
        a = C.P(x, 2.5, ST.z0 - 0.5),
        c = C.P(x + 0.55, 2.5, ST.z0 - 0.5),
        k = C.k(x, 2.5, ST.z0 - 0.5);
      aw += `<path d="M ${f(a.x)} ${f(a.y)} Q ${f((a.x + c.x) / 2)} ${f(a.y + 0.2 * k)} ${f(c.x)} ${f(c.y)} Z" fill="${i % 2 ? '#F5F7FA' : '#C23B3B'}" stroke="${OUT}" stroke-width="2"/>`;
    }
    for (let i = 1; i < 4; i++) aw += net(C, ST.x0 + 0.3 + i * 1.1, 2.4, ST.z0 - 0.3, t, i);
    items.push({ z: b.z - 0.5, svg: aw });
    // crates of oranges on the counter and the juicer
    let top = '';
    const r = rng(5);
    const crate = C.box(-1.3, 1.9, -0.3, 2.45, 0.25, '#C98F56', ST.h, { top: '#A9713F' });
    top += crate.svg;
    for (let i = 0; i < 16; i++) {
      const x = -1.2 + (i % 4) * 0.25 + r() * 0.04,
        z = 1.95 + Math.floor(i / 4) * 0.13,
        p = C.P(x, ST.h + 0.33, z);
      top += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(0.12 * C.k(x, ST.h, z))}" fill="${i % 5 ? '#F29E4C' : '#F7B267'}" stroke="${OUT}" stroke-width="2"/>`;
    }
    const jb = C.box(1.4, 2.0, 1.9, 2.4, 0.5, '#9AA5B1', ST.h, { top: '#DCE2EA' });
    top += jb.svg;
    const g = C.P(1.65, ST.h + 0.5, 2.2),
      gk = C.k(1.65, ST.h, 2.2);
    top += `<path d="M ${f(g.x - 0.1 * gk)} ${f(g.y)} L ${f(g.x - 0.08 * gk)} ${f(g.y - 0.35 * gk)} L ${f(g.x + 0.08 * gk)} ${f(g.y - 0.35 * gk)} L ${f(g.x + 0.1 * gk)} ${f(g.y)} Z" fill="#F7B267" stroke="${OUT}" stroke-width="2" opacity="0.9"/>`;
    items.push({ z: b.z - 0.2, svg: top });
    return items;
  }
  // the kitchen scale on the stand counter, display showing `read` (or blank)
  function scale(C, x, z, read, k = 1, t = 0) {
    const y = ST.h;
    const base = C.box(x - 0.3, z - 0.22, x + 0.3, z + 0.22, 0.14, '#F5F7FA', y, {
      top: '#FFFFFF',
    });
    const pan = C.box(x - 0.26, z - 0.18, x + 0.26, z + 0.18, 0.03, '#C9D3DF', y + 0.2, {
      top: '#DCE2EA',
    });
    const stem = C.box(x - 0.03, z - 0.03, x + 0.03, z + 0.03, 0.06, '#51607A', y + 0.14);
    const d0 = C.P(x - 0.2, y + 0.12, z - 0.225),
      d1 = C.P(x + 0.2, y + 0.02, z - 0.225);
    let s = base.svg + stem.svg + pan.svg;
    s += `<rect x="${f(d0.x)}" y="${f(d0.y)}" width="${f(d1.x - d0.x)}" height="${f(d1.y - d0.y)}" rx="4" fill="#0F2542" stroke="${OUT}" stroke-width="2"/>`;
    if (read && k > 0)
      s += `<text x="${f((d0.x + d1.x) / 2)}" y="${f(d1.y - (d1.y - d0.y) * 0.2)}" text-anchor="middle" font-family="Jost" font-weight="700" font-size="${f((d1.y - d0.y) * 0.78)}" fill="#6EE7B7" opacity="${k.toFixed(2)}">${esc(read)}</text>`;
    // oranges in the pan
    const pr = rng(9);
    if (o_inPan(read))
      for (let i = 0; i < 7; i++) {
        const ox = x - 0.18 + (i % 4) * 0.12 + pr() * 0.02,
          oy = y + 0.31 + (i > 3 ? 0.14 : 0),
          p = C.P(ox + (i > 3 ? 0.06 : 0), oy, z);
        s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(0.08 * C.k(ox, oy, z))}" fill="#F29E4C" stroke="${OUT}" stroke-width="2"/>`;
      }
    return { z: base.z - 0.3, svg: s };
  }
  const o_inPan = (read) => !!read;

  // ---------- a number line ----------
  // A tape lying on the ground (y), from value 0 at x0, `per` metres per unit, ticks every `step`.
  function tape(C, x0, z, y, per, max, step, o = {}) {
    const x1 = x0 + max * per,
      hw = o.half || 0.18;
    let s = C.quad(
      x0 - 0.2,
      z - hw,
      x1 + 0.3,
      z + hw,
      `fill="${o.fill || '#F7D774'}" stroke="${OUT}" stroke-width="2.5"`,
      y,
    );
    for (let v = 0; v <= max + 1e-9; v += step / 2) {
      const x = x0 + v * per,
        big = Math.abs(v / step - Math.round(v / step)) < 1e-6;
      s += C.line(
        [
          [x, y + 0.002, z + hw],
          [x, y + 0.002, z + (big ? -hw * 0.1 : hw * 0.5)],
        ],
        `stroke="${OUT}" stroke-width="${big ? 3 : 1.6}"`,
      );
      if (big)
        s += text3d(
          C,
          [x, y + 0.002, z - hw * 0.9],
          [o.ts || 0.0028, 0, 0],
          [0, 0, -(o.ts || 0.0028)],
          `${v}`,
          46,
          `fill="${OUT}"`,
        );
    }
    return s;
  }
  // A flag on a pole standing on the number line at value v; text on the flag
  function flag(C, x, y, z, h, text, k, o = {}) {
    if (k <= 0.001) return { z: 0, svg: '' };
    const b = C.P(x, y, z),
      tp = C.P(x, y + h * k, z);
    const col = o.col || '#C9A35B',
      size = o.size || 40,
      w = HUD.tw(text, size) + size * 0.9;
    const dir = o.left ? -1 : 1;
    const fx = tp.x,
      fy = tp.y;
    return {
      z: b.z - 0.01,
      svg: `<line x1="${f(b.x)}" y1="${f(b.y)}" x2="${f(tp.x)}" y2="${f(tp.y)}" stroke="${OUT}" stroke-width="4"/>
      <circle cx="${f(b.x)}" cy="${f(b.y)}" r="6" fill="${OUT}"/>
      <g transform="translate(${f(fx)},${f(fy)}) scale(${(o.scale || 1) * Math.min(1, k)})">
      <path d="M 0 0 L ${dir * (w + 20)} 0 L ${dir * w} ${size * 0.75} L ${dir * (w + 20)} ${size * 1.5} L 0 ${size * 1.5} Z" fill="${col}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>
      <text x="${dir * (w / 2 + 4)}" y="${size * 1.1}" text-anchor="middle" font-family="Jost" font-weight="700" font-size="${size}" fill="${o.ink || '#0F2542'}">${esc(text)}</text></g>`,
      top: tp,
    };
  }
  // things on the counter top, painted just in front of the counter (and behind people)
  const onCounter = (C, svg) => ({
    z: C.P((CT.x0 + CT.x1) / 2, 0, (CT.z0 + CT.z1) / 2).z - 0.001,
    svg,
  });
  return {
    onCounter,
    text3d,
    roll,
    shop,
    shopProps,
    counter,
    ruler,
    cloth,
    tag,
    lantern,
    CT,
    ST,
    street,
    stand,
    scale,
    tape,
    flag,
    OUT,
  };
})();
