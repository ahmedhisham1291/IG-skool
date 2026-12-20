// Scene 5, do it with me: Nour's L-shaped garden in Fayoum. Two sides have no label; find them
// first (in red, then green), then walk round and add: 36 m.
(() => {
  const { ease, prog, mix, clamp, pop } = K;
  const G = D.garden,
    sd = D.gardenSides,
    P = D.sum(sd),
    OUT = '#0A1A30';
  const SPEED = 4.2; // metres a second while Omar walks round
  const BR = '#C9A35B',
    SK = '#3498DB',
    RED = '#E5484D',
    GRN = '#2FB57F';

  function palm(C, x, z, h, t) {
    const b = C.P(x, 0, z),
      tp = C.P(x + 0.6, h, z),
      k = C.k(x, h, z);
    let s = Sc.shadow(C, x + 1, z + 0.6, 1.6, 1.2, 0.18);
    s += `<path d="M ${b.x} ${b.y} Q ${b.x - 0.4 * k} ${(b.y + tp.y) / 2} ${tp.x} ${tp.y}" stroke="${OUT}" stroke-width="${0.5 * k + 4}" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M ${b.x} ${b.y} Q ${b.x - 0.4 * k} ${(b.y + tp.y) / 2} ${tp.x} ${tp.y}" stroke="#9B6B3F" stroke-width="${0.5 * k}" fill="none" stroke-linecap="round" stroke-dasharray="${0.18 * k} ${0.06 * k}"/>`;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + Math.sin(t * 0.8 + i) * 0.05,
        L = 1.9 * k;
      const ex = tp.x + Math.cos(a) * L,
        ey = tp.y + Math.sin(a) * L * 0.45 + 0.5 * k;
      s += `<path d="M ${tp.x} ${tp.y} Q ${(tp.x + ex) / 2} ${tp.y - 0.6 * k} ${ex} ${ey}" stroke="${OUT}" stroke-width="${0.32 * k + 4}" fill="none" stroke-linecap="round"/><path d="M ${tp.x} ${tp.y} Q ${(tp.x + ex) / 2} ${tp.y - 0.6 * k} ${ex} ${ey}" stroke="${i % 2 ? '#2E8064' : '#3A9150'}" stroke-width="${0.32 * k}" fill="none" stroke-linecap="round"/>`;
    }
    return { z: b.z, svg: s };
  }
  function patio(C) {
    let s = C.quad(6.15, 4.15, 11.5, 9.5, 'fill="#E3D3B4"');
    for (let x = 6.2; x < 11.5; x += 1)
      s += C.line(
        [
          [x, 0.01, 4.15],
          [x, 0.01, 9.5],
        ],
        'stroke="#C9B48E" stroke-width="2"',
      );
    for (let z = 4.2; z < 9.5; z += 1)
      s += C.line(
        [
          [6.15, 0.01, z],
          [11.5, 0.01, z],
        ],
        'stroke="#C9B48E" stroke-width="2"',
      );
    return s;
  }
  function table(C) {
    const top = C.box(7.9, 6.2, 9.3, 7.6, 0.08, '#FFFFFF', 0.8);
    const leg = C.box(8.55, 6.85, 8.65, 6.95, 0.8, '#51607A');
    const pole = C.P(8.6, 0.88, 6.9),
      tip = C.P(8.6, 2.6, 6.9);
    const um = [0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return C.P(8.6 + Math.cos(a) * 1.5, 2.1, 6.9 + Math.sin(a) * 1.5);
    });
    const umb = um
      .map(
        (p, i) =>
          `<path d="M ${tip.x} ${tip.y} L ${p.x} ${p.y} L ${um[(i + 1) % 6].x} ${um[(i + 1) % 6].y} Z" fill="${i % 2 ? '#C9A35B' : '#F5F7FA'}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>`,
      )
      .join('');
    return {
      z: top.z,
      svg:
        Sc.shadow(C, 8.6, 6.9, 1.6, 1.6, 0.2) +
        leg.svg +
        top.svg +
        `<line x1="${pole.x}" y1="${pole.y}" x2="${tip.x}" y2="${tip.y}" stroke="${OUT}" stroke-width="4"/>` +
        umb,
    };
  }
  function pot(C, x, z, col) {
    const b = C.box(x - 0.3, z - 0.3, x + 0.3, z + 0.3, 0.5, col);
    const lift = (C.k(x, 0, z) * 0.5).toFixed(1);
    return {
      z: b.z,
      svg:
        b.svg + `<g transform="translate(0,-${lift})">${Sc.bush(C, x, z, 0.7, '#3A9150').svg}</g>`,
    };
  }
  function sideLine(C, i, col, k, w = 12) {
    if (k <= 0) return '';
    const a = G[i],
      b = G[(i + 1) % G.length];
    const arr = [
      [a[0], 0.03, a[1]],
      [a[0] + (b[0] - a[0]) * k, 0.03, a[1] + (b[1] - a[1]) * k],
    ];
    return (
      C.line(
        arr,
        `stroke="${col}" stroke-width="${w * 2.2}" stroke-linecap="round" opacity="0.35" filter="url(#glow)"`,
      ) + C.line(arr, `stroke="${col}" stroke-width="${w}" stroke-linecap="round"`)
    );
  }

  // The garden world without the lesson marks, shared with scene 6.
  function base(C, t) {
    let s = Sc.sky(C, t, { ground: '#D9C49A' });
    s += C.quad(-30, -20, 40, 30, 'fill="#D9C49A"');
    s += Sc.tufts(C, -8, -6, 18, 14, 260, '#B79F72', 9, 0.1);
    s += patio(C);
    s += C.poly(
      G.map(([x, z]) => [x, 0.02, z]),
      'fill="#4CAF6A"',
    );
    for (let i = 0; i < 10; i++)
      s += C.quad(i, 0, i + 0.5, i < 6 ? 8 : 4, 'fill="#5BBA77" opacity="0.6"', 0.025);
    s += Sc.tufts(C, 0.2, 0.2, 5.8, 7.8, 220, '#2E8B57', 4, 0.12);
    s += C.poly(
      G.map(([x, z]) => [x, 0.03, z]),
      'fill="none" stroke="#A0522D" stroke-width="9" stroke-linejoin="round"',
    );
    return s;
  }
  const props = (C, t) => [
    Sc.house(C, -3, 11, 9, 14, 3.2),
    palm(C, -2.2, 9.6, 5.2, t),
    palm(C, 12.4, 7.4, 4.6, t + 2),
    palm(C, 13.2, 1.2, 5, t + 4),
    table(C),
    pot(C, -1.3, 3.2, '#C25A3C'),
    pot(C, 11.2, 4.6, '#E8742C'),
  ];
  window.Garden = { base, props, sideLine };

  Lesson.add({
    id: 's5',
    lines: [
      'Now let’s do one together.',
      'Nour’s family has an L-shaped garden in Fayoum.',
      'We know four of its sides.',
      'The bottom is ten metres.',
      'The left side is eight metres.',
      'The top is six metres.',
      'The short side on the right is four metres.',
      'Two sides have no label.',
      'We must find them first.',
      'Look at the bottom: ten metres.',
      'The top is only six metres.',
      'So the missing step across is ten minus six.',
      { text: 'What is it?', hold: 1.2 },
      'It is four metres.',
      'Now look at the left side: eight metres.',
      'The short side on the right is four metres.',
      'So the missing side going up is eight minus four.',
      'That is four metres too.',
      'Now walk all the way round and add.',
      {
        text: 'Ten, plus four, plus four, plus four, plus six, plus eight.',
        hold: 0.6,
      },
      { text: 'That is thirty-six metres.', hold: 0.6 },
    ],
    draw(t, S) {
      const tBottom = S.said('Look at the bottom'),
        tTop = S.said('The top is only'),
        tStep = S.said('missing step across'),
        tIt = S.said('It is four'),
        tLeft = S.said('Now look at the left'),
        tRight = S.said('The short side on the right', 15),
        tUp = S.said('missing side going up'),
        tToo = S.said('That is four metres too'),
        tWalk = S.said('Now walk all the way'),
        tAns = S.said('That is thirty-six'),
        tNo = S.said('Two sides have no label');
      // Omar reaches the end of each side as its number is said ("Ten", "plus four", ...)
      const addLine = S.lineOf('Ten, plus four');
      const keys = [[Math.max(tWalk + 0.3, S.word(addLine, 0) - sd[0] / SPEED), 0]].concat(
        sd.map((_, i) => [S.word(addLine, 2 * i), D.running(sd)[i]]),
      );
      const tGo = keys[0][0];
      let d = 0;
      for (let i = 1; i < keys.length; i++)
        if (t > keys[i - 1][0])
          d = K.lerp(
            keys[i - 1][1],
            keys[i][1],
            clamp((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])),
          );
      const moving = d > 0 && d < P;
      const C = W3.cam({
        pos: mix([5, 13.6, -8.6], [5, 12.9, -7.9], ease.io(prog(t, 0, S.dur))),
        tgt: [5, 0, 4.6],
        fov: 40,
        cx: 720,
        cy: 480,
      });
      let s = base(C, t);
      // highlights: the two known sides in brass and sky, the missing one in red then green
      const hl = (i, col, a, b) =>
        sideLine(C, i, col, ease.io(prog(t, a, 0.8)) * (1 - prog(t, b, 0.4)));
      s +=
        hl(0, BR, tBottom, tLeft) +
        hl(4, SK, tTop, tLeft) +
        hl(5, BR, tLeft, tWalk) +
        hl(1, SK, tRight, tWalk);
      for (const [i, a, ok] of [
        [2, tStep, tIt],
        [3, tUp, tToo],
      ]) {
        const k = ease.io(prog(t, a, 0.8)) * (1 - prog(t, tWalk, 0.4));
        s += sideLine(C, i, t >= ok ? GRN : RED, k);
      }
      if (d > 0) {
        const p = W3.trailPts(G, d, 0.04);
        s +=
          C.line(
            p,
            'stroke="#C9A35B" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" opacity="0.35" filter="url(#glow)"',
          ) +
          C.line(
            p,
            'stroke="#C9A35B" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"',
          );
      }
      // Omar walks round
      const at = d < P ? W3.along(G, d) : { x: 0, z: 0, dir: [1, 0] };
      const b = Cast.blink(t, 3.2);
      let pose;
      if (moving) pose = Critters.travel(C, at.x, at.z, at.dir, t, { prefer: 1, face: 'happy' });
      else if (t < tStep) pose = { ...Cast.pose('wave'), face: 'happy', blink: b, turn: 20 };
      else if (t < tIt) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tAns) pose = { ...Cast.pose('point'), face: 'happy', blink: b, turn: -20 };
      else pose = { ...Cast.pose('celebrate'), face: 'laughing', blink: b };
      const om = Critters.omar(C, moving ? at.x : -0.9, moving ? at.z : 1.0, pose, 2.6);
      s += W3.paint([...props(C, t), om]);
      // labels
      const lab = (x, z, txt, a, o = {}) => {
        const p = C.P(x, 0, z);
        return HUD.timedPill(t, p.x, p.y, txt, a, o);
      };
      s += lab(5, -0.95, `${sd[0]} m`, S.said('The bottom is ten'));
      s += lab(1.1, 4.6, `${sd[5]} m`, S.said('The left side is eight'));
      s += lab(3, 9, `${sd[4]} m`, S.said('The top is six'));
      s += lab(10.8, 2, `${sd[1]} m`, S.said('The short side on the right'));
      for (const [x, z, a, ok, v] of [
        [8.6, 4.75, tNo, tIt, sd[2]],
        [6.95, 6.9, tNo + 0.4, tToo, sd[3]],
      ]) {
        if (t < ok) s += lab(x, z, '?', a, { tone: 'red', size: 50 });
        else s += lab(x, z, `${v} m`, ok, { tone: 'green' });
      }
      // working
      const g = HUD.C;
      const miss = (a, ok, x, y, v) => ({
        a,
        segs: [
          [`${x} − ${y}`, g.white],
          [' = ', g.muted],
          [t >= ok ? `${v} m` : '?', t >= ok ? g.successInk : g.dangerInk],
        ],
      });
      s += HUD.card(t, {
        a: tStep,
        x: 1370,
        y: 40,
        w: 520,
        title: 'Missing sides',
        rows: [
          miss(tStep + 0.8, tIt, sd[0], sd[4], sd[2]),
          miss(tUp + 0.8, tToo, sd[5], sd[1], sd[3]),
        ],
      });
      const done = sd.map((_, i) => D.running(sd)[i] <= d + 1e-6);
      const terms = sd.map((v, i) => [i ? ` + ${v}` : `${v}`, g.white]).filter((_, i) => done[i]);
      const rows = terms.length ? [{ a: tGo, segs: terms, size: 42 }] : [];
      rows.push({
        a: tAns,
        size: 42,
        segs: [
          ['= ', g.muted],
          [`${P} m`, g.successInk],
        ],
        ring: tAns + 0.5,
        ringX: HUD.tw('= ', 42),
        ringW: HUD.tw(`${P} m`, 42),
      });
      s += HUD.card(t, {
        a: tWalk,
        x: 1370,
        y: 330,
        w: 520,
        title: 'Walk round and add',
        big: { text: `${Math.floor(d + 1e-6)} m`, colour: d >= P ? g.brass : g.white, ring: d / P },
        rows,
      });
      return s;
    },
  });
})();
