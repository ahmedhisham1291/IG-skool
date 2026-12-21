// The setting of the opening shot, in the shared flat style with depth and calmer colours: the
// school's indoor basketball court (wooden floor, white lines, the key, a hoop with its net, a
// basketball). Units: metres.
window.Pl = (() => {
  const OUT = '#0A1A30';
  const BALL = Kids.PROPS.ball; // a basketball, 40 units across
  const f = (n) => n.toFixed(1);

  // ---------- small things ----------
  function bottle(C, x, y, z, col = '#BFE3F7') {
    const b = C.box(x - 0.035, z - 0.035, x + 0.035, z + 0.035, 0.22, col, y, { sw: 1.5 });
    const cap = C.box(x - 0.022, z - 0.022, x + 0.022, z + 0.022, 0.04, '#1C6FB7', y + 0.22, {
      sw: 1.5,
    });
    return { z: b.z, svg: b.svg + cap.svg };
  }
  // ---------- the basketball court ----------
  // The school's indoor court: wooden floor, white lines, the blue key with its free-throw circle,
  // the three-point arc, a hoop with a backboard and net on the baseline, and a ball by the bench.
  const ringPts = (cx, y, cz, r, n = 40, a0 = 0, a1 = Math.PI * 2) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      p.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]);
    }
    return p;
  };
  function bball(C, x, z, r = 0.12) {
    const p = C.P(x, r, z),
      R = r * C.k(x, r, z);
    return {
      z: p.z,
      svg:
        Sc.shadow(C, x, z, r * 1.2, r * 1.2, 0.3) +
        `<g transform="translate(${f(p.x)},${f(p.y)}) scale(${(R / 20).toFixed(3)})">${BALL}</g>`,
    };
  }
  function court(C, t, o = {}) {
    const items = [];
    const BZ = 7.5; // the baseline
    let s = `<rect width="1920" height="1080" fill="#E3E8EE"/>`;
    // the back wall with its blue padding and a team banner
    s += C.poly(
      [
        [-14, 0, 9.5],
        [14, 0, 9.5],
        [14, 7, 9.5],
        [-14, 7, 9.5],
      ],
      'fill="#E6EBF1" stroke="#C3CCD6" stroke-width="2"',
    );
    s += C.poly(
      [
        [-14, 0, 9.49],
        [14, 0, 9.49],
        [14, 1.3, 9.49],
        [-14, 1.3, 9.49],
      ],
      'fill="#1F3A5E"',
    );
    s += C.poly(
      [
        [-5.5, 4.6, 9.48],
        [-2.2, 4.6, 9.48],
        [-2.2, 5.6, 9.48],
        [-5.5, 5.6, 9.48],
      ],
      'fill="#C9A35B" stroke="#8A6A24" stroke-width="2"',
    );
    const bp = C.P(-3.85, 4.95, 9.47);
    s += HUD.T(bp.x, bp.y + 12, 'Year 8 basketball', {
      size: f(C.k(-3.85, 4.95, 9.47) * 0.36),
      fill: '#0F2542',
    });
    // the wooden floor and its planks
    s += C.quad(-14, -6, 14, 9.5, 'fill="#D7A86A"');
    for (let x = -14; x <= 14; x += 0.7)
      s += C.line(
        [
          [x, 0.002, -6],
          [x, 0.002, 9.5],
        ],
        'stroke="#C4925A" stroke-width="1.5" opacity="0.7"',
      );
    // the key (painted blue) and the court lines
    s += C.quad(-2.45, 1.7, 2.45, BZ, 'fill="#2C6FA8" opacity="0.9"');
    const ln = 'stroke="#FFFFFF" stroke-width="5" fill="none" opacity="0.95"';
    s += C.line(
      [
        [-7.6, 0.01, BZ],
        [7.6, 0.01, BZ],
      ],
      ln,
    );
    s += C.line(
      [
        [-7.6, 0.01, -6],
        [-7.6, 0.01, BZ],
      ],
      ln,
    );
    s += C.line(
      [
        [7.6, 0.01, -6],
        [7.6, 0.01, BZ],
      ],
      ln,
    );
    s += C.line(
      [
        [-2.45, 0.01, BZ],
        [-2.45, 0.01, 1.7],
        [2.45, 0.01, 1.7],
        [2.45, 0.01, BZ],
      ],
      ln,
    );
    s += C.line(ringPts(0, 0.01, 1.7, 1.8, 48), ln);
    s += C.line(
      [[-6, 0.01, BZ], ...ringPts(0, 0.01, 6.3, 6, 60, Math.PI, 2 * Math.PI), [6, 0.01, BZ]],
      ln,
    );
    // the hoop: pole, arm, backboard, orange rim and net
    s += C.line(
      [
        [0, 0, 8.7],
        [0, 3.5, 8.7],
        [0, 3.5, 7.95],
      ],
      'stroke="#5B6F8C" stroke-width="12" stroke-linejoin="round"',
    );
    s += C.poly(
      [
        [-0.9, 2.9, 7.9],
        [0.9, 2.9, 7.9],
        [0.9, 3.95, 7.9],
        [-0.9, 3.95, 7.9],
      ],
      `fill="#FFFFFF" stroke="${OUT}" stroke-width="3"`,
    );
    s += C.poly(
      [
        [-0.3, 3.05, 7.89],
        [0.3, 3.05, 7.89],
        [0.3, 3.5, 7.89],
        [-0.3, 3.5, 7.89],
      ],
      'fill="none" stroke="#E8692E" stroke-width="4"',
    );
    const rim = ringPts(0, 3.05, 7.6, 0.25, 28),
      low = ringPts(0, 2.7, 7.6, 0.16, 28);
    for (let i = 0; i < 28; i += 2)
      s += C.line([rim[i], low[i + 1] || low[0]], 'stroke="#FFFFFF" stroke-width="2"');
    s += C.line(low, 'stroke="#FFFFFF" stroke-width="2"');
    s += C.line(rim, 'stroke="#E8692E" stroke-width="6"');
    // a bench on the side with a bottle, and a spare ball
    items.push(C.box(-6.8, 1.2, -4.2, 1.6, 0.45, '#B9814B', 0, { sw: 2 }));
    items.push(bottle(C, -5.0, 0.45, 1.4));
    items.push(bball(C, o.ballX ?? 2.6, o.ballZ ?? 1.2));
    return { bg: s, items };
  }

  return { court, bottle, bball };
})();
