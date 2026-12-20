// Scene 4, do it with me: 2x − 5 = 9, on the chalkboard of the juice shop as a number machine
// (x, times 2, take away 5, out comes 9), then run backwards: add 5 (14), divide by 2 (7).
// Check: 2 × 7 − 5 = 14 − 5 = 9.
(() => {
  const E = D.machine;
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  const CH = '#F5F7FA',
    YEL = '#F2D06B',
    GRN = '#7EE0B0';
  // the board: a quad on the shop wall (z = 1), in metres
  const B = { x0: -2.45, x1: 2.25, y0: 1.72, y1: 3.79, z: 0.99 };

  Lesson.add({
    id: 's4',
    lines: [
      'Now let’s do one together, with a number machine.',
      'A mystery number, x, goes in.',
      'The machine multiplies it by two.',
      'Then it takes away five.',
      { text: 'Out comes nine.', hold: 0.6 },
      { text: 'So two x minus five equals nine.', hold: 0.8 },
      'To find x, we run the machine backwards.',
      'Undo the last step first.',
      { text: 'What undoes take away five?', hold: 2.2 },
      'Add five.',
      { text: 'Add five to both sides.', hold: 0.8 },
      'Nine plus five is fourteen.',
      { text: 'So two x equals fourteen.', hold: 0.6 },
      'Now undo the times two.',
      { text: 'What undoes times two?', hold: 2.2 },
      'Divide by two.',
      { text: 'Divide both sides by two.', hold: 0.6 },
      { text: 'Fourteen divided by two is seven, so x equals seven.', hold: 0.8 },
      'Check it.',
      'Two times seven is fourteen.',
      { text: 'Fourteen take away five is nine. Correct!', hold: 1.2 },
    ],
    draw(t, S) {
      const { ease, prog, pop } = K;
      const tMach = S.said('number machine'),
        tIn = S.said('A mystery number'),
        tMul = S.said('multiplies it'),
        tSub = S.said('Then it takes'),
        tOut = S.said('Out comes nine'),
        tSo = S.said('So two x minus five'),
        tBack = S.said('we run the machine backwards'),
        tQ1 = S.said('What undoes take away'),
        tA1 = S.said('Add five.'),
        tBoth1 = S.said('Add five to both'),
        tNine = S.said('Nine plus five'),
        tSo14 = S.said('So two x equals fourteen'),
        tUndo2 = S.said('Now undo the times'),
        tQ2 = S.said('What undoes times two'),
        tA2 = S.said('Divide by two.'),
        tBoth2 = S.said('Divide both sides by two'),
        tX7 = S.said('so x equals seven'),
        tCheck = S.said('Check it'),
        tT = S.said('Two times seven'),
        tP = S.said('Fourteen take away');
      const g = HUD.C;
      const C = W3.cam({
        pos: K.mix([-0.25, 2.35, -7.6], [-0.2, 2.25, -6.6], ease.io(prog(t, 0, S.dur))),
        tgt: [-0.25, 1.62, 1],
        fov: 44,
        cx: 650,
        cy: 500,
      });
      let s = Shop.draw(C, t);
      // the chalkboard and its frame
      const bq = (x, y) => C.P(x, y, B.z);
      const fr = 0.08;
      s += C.poly(
        [
          [B.x0 - fr, B.y0 - fr, B.z],
          [B.x1 + fr, B.y0 - fr, B.z],
          [B.x1 + fr, B.y1 + fr, B.z],
          [B.x0 - fr, B.y1 + fr, B.z],
        ],
        `fill="#8A5A34" stroke="${OUT}" stroke-width="3"`,
      );
      s += C.poly(
        [
          [B.x0, B.y0, B.z - 0.005],
          [B.x1, B.y0, B.z - 0.005],
          [B.x1, B.y1, B.z - 0.005],
          [B.x0, B.y1, B.z - 0.005],
        ],
        `fill="#24443A" stroke="${OUT}" stroke-width="2"`,
      );
      const TL = bq(B.x0, B.y1),
        TR = bq(B.x1, B.y1),
        BL = bq(B.x0, B.y0);
      const m = `matrix(${((TR.x - TL.x) / 1000).toFixed(5)},${((TR.y - TL.y) / 1000).toFixed(5)},${((BL.x - TL.x) / 440).toFixed(5)},${((BL.y - TL.y) / 440).toFixed(5)},${f(TL.x)},${f(TL.y)})`;
      let ch = `<text x="40" y="58" font-family="Inter" font-weight="500" font-size="40" fill="${CH}" opacity="${ease.out(prog(t, tMach, 0.5)).toFixed(2)}">The number machine</text>`;
      const y1 = 160,
        y2 = 350;
      ch += Shop.node(95, y1, 'x', pop(t, tIn), CH);
      ch += Shop.arrow(155, 215, y1, ease.out(prog(t, tMul, 0.4)));
      ch += Shop.machine(300, y1, '× 2', pop(t, tMul + 0.2));
      ch += Shop.arrow(385, 445, y1, ease.out(prog(t, tSub - 0.6, 0.4)));
      ch += Shop.node(510, y1, '2x', pop(t, tSub - 0.3));
      ch += Shop.arrow(570, 630, y1, ease.out(prog(t, tSub, 0.4)));
      ch += Shop.machine(720, y1, '− 5', pop(t, tSub + 0.3));
      ch += Shop.arrow(805, 845, y1, ease.out(prog(t, tOut - 0.3, 0.4)));
      ch += Shop.node(910, y1, '9', pop(t, tOut), CH);
      // backwards, in yellow chalk
      ch += `<text x="40" y="262" font-family="Inter" font-weight="500" font-size="36" fill="${YEL}" opacity="${ease.out(prog(t, tBack, 0.5)).toFixed(2)}">backwards: undo each step</text>`;
      ch += Shop.node(910, y2, '9', pop(t, tBack + 0.6), YEL);
      ch += Shop.arrow(850, 810, y2, ease.out(prog(t, tA1, 0.4)), YEL);
      ch += Shop.machine(720, y2, '+ 5', pop(t, tA1 + 0.2), YEL);
      if (t >= tQ1 && t < tA1) ch += Shop.machine(720, y2, '?', pop(t, tQ1 + 0.3), YEL);
      ch += Shop.arrow(630, 570, y2, ease.out(prog(t, tNine, 0.4)), YEL);
      ch += Shop.node(510, y2, '14', pop(t, tNine + 0.5), YEL);
      if (t >= tQ2 && t < tA2) ch += Shop.machine(300, y2, '?', pop(t, tQ2 + 0.3), YEL);
      ch += Shop.arrow(450, 390, y2, ease.out(prog(t, tA2, 0.4)), YEL);
      ch += Shop.machine(300, y2, '÷ 2', pop(t, tA2 + 0.2), YEL);
      ch += Shop.arrow(215, 155, y2, ease.out(prog(t, tX7 - 0.8, 0.4)), YEL);
      ch += Shop.node(95, y2, '7', pop(t, tX7), GRN, t >= tX7 ? '#1E4A3C' : 'none');
      const glow = (x, a, b) => {
        const k = ease.out(prog(t, a, 0.4)) * (1 - ease.out(prog(t, b, 0.4)));
        return k > 0.01
          ? `<rect x="${x - 98}" y="${y1 - 66}" width="196" height="132" rx="26" fill="none" stroke="${YEL}" stroke-width="7" stroke-dasharray="14 10" opacity="${k.toFixed(2)}"/>`
          : '';
      };
      ch += glow(720, S.said('Undo the last step'), tBoth1 + 1) + glow(300, tUndo2, tBoth2 + 1);
      s += `<g transform="${m}">${ch}</g>`;
      // Omar and the cat
      const b = Cast.blink(t, 3.0, 0.2);
      const thinking = (t >= tQ1 && t < tA1) || (t >= tQ2 && t < tA2);
      let pose;
      if (t < tIn) pose = { ...Cast.pose('wave'), face: 'happy', blink: b };
      else if (t < tBack) pose = { ...Cast.pose('point'), face: 'explaining', blink: b, turn: 20 };
      else if (thinking) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tCheck) pose = { ...Cast.pose('pointUp'), face: 'happy', blink: b };
      else if (t < tP + 1.5) pose = { ...Cast.pose('count'), face: 'explaining', blink: b };
      else pose = { ...Cast.pose('celebrate'), face: 'laughing', blink: b };
      const om = Critters.omar(C, -1.95, -1.75, pose, 1.35);
      const cat = Critters.cat(C, 0.75, 0, -0.9, 0.42, t, {
        mode: 'sit',
        flip: true,
        blink: Cast.blink(t, 2.7),
      });
      s += W3.paint([om, cat]);
      s += HUD.bubble(
        t,
        tA1 - 0.1,
        'Add five!',
        om.head.x + 150,
        om.head.y - 70,
        om.head.x + 40,
        om.head.y + 10,
        { size: 44, out: tBoth1 + 1.2 },
      );
      s += HUD.bubble(
        t,
        tA2 - 0.1,
        'Divide by two!',
        om.head.x + 190,
        om.head.y - 70,
        om.head.x + 40,
        om.head.y + 10,
        { size: 44, out: tBoth2 + 1.2 },
      );
      s += HUD.bubble(
        t,
        tQ1 + 0.4,
        '?',
        om.head.x + 70,
        om.head.y - 110,
        om.head.x + 20,
        om.head.y - 20,
        { size: 56, out: tA1 - 0.2 },
      );
      s += HUD.bubble(
        t,
        tQ2 + 0.4,
        '?',
        om.head.x + 70,
        om.head.y - 110,
        om.head.x + 20,
        om.head.y - 20,
        { size: 56, out: tA2 - 0.2 },
      );
      s += Work.card(t, {
        a: tSo,
        x: 1310,
        y: 40,
        w: 570,
        eqX: 300,
        title: 'Solve it, one move per line',
        rows: [
          { a: tSo + 0.2, L: '2x − 5', R: `${E.c}` },
          { a: tBoth1, op: ['+ 5', '+ 5'], tone: 'sky', label: 'both sides' },
          { a: tSo14, L: '2x', R: `${E.afterUndo}` },
          { a: tBoth2, op: ['÷ 2', '÷ 2'], tone: 'sky', label: 'both sides' },
          {
            a: tX7,
            L: 'x',
            R: [[`${E.x}`, t >= tX7 + 0.5 ? g.successInk : g.white]],
            ring: tX7 + 0.5,
            ringL: 'x',
          },
          { a: tCheck, rule: true },
          { a: tCheck + 0.2, note: `Check: put x = ${E.x} back in`, colour: g.brass, size: 32 },
          { a: tT, L: `2 × ${E.x} − 5`, R: `${E.a * E.x} − 5`, size: 50 },
          { a: tP, L: '', R: `${E.check}`, size: 50, check: true, markAt: tP + 1.4 },
        ],
      });
      return s;
    },
  });
})();
