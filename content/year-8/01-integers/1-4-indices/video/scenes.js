/* Scenes for "Indices" (Year 8, lesson 1.4). One function per scene of script.md; cue times
 * are the script's seconds. Rendered by tooling/lesson-video. */
/* global lessonVideo */
const row = (n, cx, step) => Array.from({ length: n }, (_, i) => cx + (i - (n - 1) / 2) * step);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    const tree = s.group();
    s.dot(960, 160, { parent: tree, r: 12 }).pop(0);
    s.text('you', { parent: tree, x: 990, y: 160, anchor: 'left', size: 32, color: 'muted' }).show(
      0.2,
    );
    const mid = row(3, 960, 300);
    mid.forEach((x, i) => {
      s.line(960, 160, x, 340, { parent: tree, width: 2 }).draw(1.5 + i * 0.15, 0.6);
      s.dot(x, 340, { parent: tree, r: 10 }).pop(2.1 + i * 0.15);
    });
    const low = row(9, 960, 100);
    low.forEach((x, j) => {
      s.line(mid[Math.floor(j / 3)], 340, x, 520, { parent: tree, width: 2 }).draw(
        4 + j * 0.1,
        0.6,
      );
      s.dot(x, 520, { parent: tree, r: 8 }).pop(4.6 + j * 0.1);
    });
    row(27, 960, 52).forEach((x, i) =>
      s.dot(x, 700, { parent: tree, r: 6, color: 'muted' }).show(7 + i * 0.03, 0.2, 0.5),
    );
    tree.fade(8.6, 0.2, 0.6);
    const long = s.text(
      Array.from({ length: 10 }, (_, i) => (i === 0 ? '3' : '× 3')),
      { x: 960, y: 860, size: 48, gap: 0.35 },
    );
    long.parts.forEach((p, i) => p.show(10 + i * 0.3, 0.18));
    long.move(17, { scale: 0.3 }, 0.5).hide(17.1, 0.4);
    const pow = s.math(['3', '{}^{10}'], { x: 960, y: 860, size: 120, gap: 0 }).show(17.4, 0.4);
    s.ringAround(pow.part(1), { pad: 12, sel: '.msupsub .mtight' }).draw(18.2, 0.6);
    s.text('Indices', { x: 120, y: 100, anchor: 'left', font: 'jost', size: 64 }).show(22);
  },

  // Scene 2: The idea of a power
  (s) => {
    const all = s.group();
    const p = s
      .math(['3', '{}^{4}'], { parent: all, x: 960, y: 360, size: 200, gap: 0 })
      .show(0, 0.4);
    const b3 = s.bounds(p.part(0));
    const b4 = s.bounds(p.part(1), '.msupsub .mtight');
    s.line(b3.x - 16, 380, 640, 380, { parent: all, color: 'skyDeep', width: 2 }).draw(2, 0.4);
    s.text('base', { parent: all, x: 560, y: 380, size: 44, color: 'skyDeep' }).show(2.3);
    s.ringAround(p.part(1), { parent: all, pad: 14, sel: '.msupsub .mtight' }).draw(4.5, 0.6);
    s.line(b4.x2 + 22, b4.cy, 1290, 250, { parent: all, color: 'brass', width: 2 }).draw(5, 0.4);
    s.text('index', { parent: all, x: 1360, y: 250, size: 44, color: 'brassDeep' }).show(5.3);
    const xs = row(4, 900, 166);
    xs.forEach((x, i) => {
      s.block('3', x, 640, { parent: all }).enter(7 + i * 0.2, { dx: -60 });
      if (i) s.math('\\times', { parent: all, x: x - 83, y: 640, size: 52 }).show(7.2 + i * 0.2);
    });
    ['3', '9', '27', '81'].forEach((v, i) =>
      s.text(v, { parent: all, x: xs[i], y: 740, size: 40, color: 'muted' }).show(10.5 + i * 0.9),
    );
    s.math('= 81', { parent: all, x: xs[3] + 100, y: 640, size: 72, anchor: 'left' }).show(14.5);
    all.hide(17.5, 0.4);
    s.math('5 = 5^{\\brassDeep{1}}', { x: 960, y: 540, size: 120 }).show(18);
  },

  // Scene 3: Multiplying, add the indices
  (s) => {
    const top = s.math(['a^3 \\times a^2', '= a^5'], { x: 960, y: 200, size: 96 });
    top.part(0).show(0);
    top.part(1).show(13.5);
    const ink = [420, 540, 660].map((x, i) => s.block('a', x, 480).show(3 + i * 0.15));
    const sky = [1220, 1340].map((x, i) =>
      s.block('a', x, 480, { color: 'skyDeep' }).show(3.6 + i * 0.15),
    );
    s.math('\\times', { x: 1060, y: 480, size: 64 }).show(3.6).hide(7, 0.18);
    const final = row(5, 960, 120);
    [...ink, ...sky].forEach((b, i) => b.move(7.2, { x: final[i] }, 0.26, 'out'));
    final.forEach((x, i) =>
      s.text(String(i + 1), { x, y: 400, size: 32, color: 'muted' }).pop(9 + i * 0.3),
    );
    s.bracket(final[0] - 48, final[4] + 48, 548, { below: true }).draw(11, 0.6);
    s.text('3 + 2 = 5 factors', { x: 960, y: 610, size: 36 }).show(11.4);
    const law = s.math('a^m \\times a^n = a^{m+n}', { x: 960, y: 860, size: 72 }).show(18);
    s.boxAround(law, { color: 'line', pad: 24, radius: 20 }).show(18);
  },

  // Scene 4: Dividing, subtract the indices
  (s) => {
    const top = s.math(['a^5 \\div a^2', '= a^3'], { x: 960, y: 160, size: 96 });
    top.part(0).show(0);
    top.part(1).show(14.5);
    const xs = row(5, 960, 120);
    const up = xs.map((x, i) => s.block('a', x, 400).show(3 + i * 0.12));
    s.line(560, 480, 1360, 480, { width: 3 }).draw(3.6, 0.5);
    const down = [0, 1].map((i) => s.block('a', xs[i], 560).show(4 + i * 0.12));
    [0, 1].forEach((i) => {
      const t = 8 + i * 1.5;
      for (const b of [up[i], down[i]]) {
        b.color(t, 'danger', 0.18);
        const bb = s.bounds(b);
        const l = s
          .line(bb.x + 14, bb.y2 - 14, bb.x2 - 14, bb.y + 14, { color: 'danger', width: 4 })
          .draw(t + 0.1, 0.18, 'out');
        l.fade(12, 0.3);
        b.fade(12, 0.3);
      }
    });
    const left = row(3, 960, 120);
    up.slice(2).forEach((b, i) =>
      b
        .color(12, 'brass', 0.18, 'border-color')
        .color(12, 'brassDeep', 0.18, 'color')
        .move(12.3, { x: left[i], y: 720 }, 0.26, 'out'),
    );
    s.math('5 - 2 = 3', { x: 960, y: 840, size: 56 }).show(14.5);
    const law = s.math('a^m \\div a^n = a^{m-n}', { x: 960, y: 960, size: 64 }).show(17);
    s.boxAround(law, { color: 'line', pad: 20, radius: 20 }).show(17);
  },

  // Scene 5: Worked examples
  (s) => {
    const card = (title, t, out) => {
      const g = s.group({ ox: 480, oy: 540 });
      if (t > 0) g.enter(t, { dx: 400 }, 0.5);
      s.box({ parent: g, x: 480, y: 540, w: 760, h: 720, radius: 20, color: 'line', stroke: 2 });
      s.text(title, { parent: g, x: 140, y: 250, anchor: 'left', font: 'jost', size: 48 });
      if (t === 0) g.show(0, 0.26);
      if (out) g.move(out, { x: -480 }, 0.5).hide(out, 0.4);
      return g;
    };
    const c1 = card('Example 1', 0, 10);
    s.math('5^6 \\times 5^3', { parent: c1, x: 480, y: 400 }).show(0.5);
    s.math('= 5^{\\skyDeep{6+3}}', { parent: c1, x: 480, y: 520 }).show(4);
    s.math('= 5^9', { parent: c1, x: 480, y: 640 }).show(7);

    const c2 = card('Example 2', 10.3, 22);
    const e = s
      .math(['4', 'y^3', '\\times', '5', 'y^6'], { parent: c2, x: 480, y: 400, gap: 0.12 })
      .show(10.6);
    e.part(0).color(12.5, 'brassDeep');
    e.part(3).color(12.5, 'brassDeep');
    s.math('4 \\times 5 = 20', { parent: c2, x: 480, y: 510, size: 56, color: 'brassDeep' }).show(
      14,
    );
    s.math('3 + 6 = 9', { parent: c2, x: 480, y: 610, size: 56, color: 'skyDeep' }).show(17.5);
    s.math('20y^9', { parent: c2, x: 480, y: 760, size: 96 }).show(20);

    const c3 = card('Example 3', 22.3);
    const box = s.group();
    s.path(
      'M 1280 440 L 1520 440 L 1520 620 L 1280 620 Z M 1280 440 L 1340 390 L 1580 390 L 1520 440 M 1580 390 L 1580 570 L 1520 620',
      { parent: box, width: 2 },
    );
    s.math('4^3 \\text{ kahk}', { parent: box, x: 1400, y: 690, size: 52 });
    box.show(22.6, 0.3);
    s.math(['4^7 \\div 4^3', '= 4^{7-3}', '= 4^4'], { parent: c3, x: 480, y: 400, size: 60 }).write(
      27,
      1.2,
    );
    const w = s
      .math(['4^4 =', '4', '\\times 4', '\\times 4', '\\times 4', '= 256'], {
        parent: c3,
        x: 480,
        y: 530,
        size: 52,
        gap: 0.2,
      })
      .write(34, 0.4);
    [2, 3, 4].forEach((i, n) => {
      const b = s.bounds(w.part(i));
      s.text(['16', '64', '256'][n], {
        parent: c3,
        x: b.cx + 10,
        y: 600,
        size: 32,
        color: 'muted',
      }).show(36.5 + n * 1);
    });
    s.text('256 cartons', { parent: c3, x: 480, y: 740, font: 'jost', size: 72 }).show(40);
  },

  // Scene 6: The zero index and negative bases
  (s) => {
    const a = s.group();
    s.math('5^3 \\div 5^3', { parent: a, x: 960, y: 200, size: 80 }).show(0);
    s.arrow('M 900 250 Q 640 290 580 360', { parent: a, color: 'ink', width: 2 }).draw(1.5, 0.6);
    s.arrow('M 1020 250 Q 1280 290 1340 360', { parent: a, color: 'ink', width: 2 }).draw(4.5, 0.6);
    const l = s.math('= 1', { parent: a, x: 560, y: 420 }).show(2.4);
    const ll = s
      .text('a number ÷ itself', { parent: a, x: 560, y: 495, size: 30, color: 'muted' })
      .show(2.8);
    const r = s.math('= 5^{3-3} = 5^0', { parent: a, x: 1360, y: 420 }).show(5.4);
    l.move(9, { x: 960, y: 560 }, 0.4).hide(9.2, 0.3);
    r.move(9, { x: 960, y: 560 }, 0.4).hide(9.2, 0.3);
    ll.hide(9, 0.2);
    const z = s.math('5^0 = 1', { parent: a, x: 960, y: 560, size: 80 }).show(9.4);
    s.boxAround(z, { parent: a, pad: 22, radius: 20 }).draw(9.6, 0.6);
    a.hide(12.6, 0.4);

    const ys = [300, 410, 520, 630, 740];
    ['2^4 = 16', '2^3 = 8', '2^2 = 4', '2^1 = 2', '2^0 = 1'].forEach((t, i) => {
      const m = s.math(t, { x: 900, y: ys[i], anchor: 'left', size: 60 }).show(13.2 + i, 0.26);
      m.hide(21.6, 0.3);
      if (i) {
        const arr = s
          .arrow(`M 1150 ${ys[i - 1] + 10} Q 1210 ${(ys[i - 1] + ys[i]) / 2} 1150 ${ys[i] - 10}`, {
            color: 'skyDeep',
            width: 2,
            head: 10,
          })
          .draw(13 + i - 0.2, 0.3);
        const lab = s
          .math('\\div 2', {
            x: 1240,
            y: (ys[i - 1] + ys[i]) / 2,
            size: 40,
            color: 'skyDeep',
            anchor: 'left',
          })
          .show(13 + i);
        arr.hide(21.6, 0.3);
        lab.hide(21.6, 0.3);
      }
      if (i === 4) s.underline(m).draw(18, 0.5).hide(21.6, 0.3);
    });

    [
      ['(-2)^1 =', '-2', 'danger', 'odd'],
      ['(-2)^2 =', '4', 'success', 'even'],
      ['(-2)^3 =', '-8', 'danger', 'odd'],
      ['(-2)^4 =', '16', 'success', 'even'],
    ].forEach(([lhs, v, c, kind], i) => {
      const y = 330 + i * 130;
      s.math([lhs, v], { x: 760, y, anchor: 'left', size: 64, colors: [null, c] }).show(
        22.4 + i * 1.2,
      );
      s.text(kind, { x: 1220, y, anchor: 'left', size: 36, color: 'muted' }).show(38 + (i % 2) * 2);
    });
  },

  // Scene 7: A common mistake
  (s) => {
    const a = s.group();
    s.box({ parent: a, x: 960, y: 330, w: 1000, h: 300, radius: 20, color: 'line', stroke: 2 });
    s.text("Omar's working", {
      parent: a,
      x: 500,
      y: 225,
      anchor: 'left',
      size: 30,
      color: 'muted',
    });
    const w = s.math(['3^4 \\times 3^2', '\\;=\\;', '9', '{}^{6}'], {
      parent: a,
      x: 960,
      y: 350,
      size: 96,
      gap: 0,
    });
    a.show(0, 0.3);
    s.ringAround(w.part(2), { parent: a, color: 'danger', pad: 8 }).draw(4, 0.5);
    const wb = s.bounds(w);
    s.cross({ cx: wb.x2 + 70, cy: wb.cy, w: 36, h: 36 }, 4.5, { parent: a, r: 18, width: 4 });
    s.math('3^4 \\times 3^2 = \\success{3}^6', { parent: a, x: 960, y: 580, size: 80 }).wipe(
      7,
      0.7,
    );
    row(6, 960, 100).forEach((x, i) =>
      s
        .block('3', x, 760, { parent: a, color: i < 4 ? 'ink' : 'skyDeep' })
        .show(10 + i * 0.25, 0.26),
    );
    a.hide(15.6, 0.4);
    const n = s
      .math(['2^3 \\times 5^2', '\\neq', '10^5'], {
        x: 960,
        y: 420,
        size: 88,
        colors: [null, 'danger', null],
      })
      .show(16.2);
    s.math('2^3 \\times 5^2 = 8 \\times 25 = 200', { x: 960, y: 600, size: 72 }).wipe(26, 0.8);
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    const rows = [
      '$a^n$: base $a$, index $n$',
      '$a^m \\times a^n = a^{m+n}$',
      '$a^m \\div a^n = a^{m-n}$',
      '$a^0 = 1$ ($a \\neq 0$)',
      '$(-a)^n$ with $n$ odd: negative ($a > 0$)',
    ];
    rows.forEach((t, i) => {
      const y = 220 + i * 110;
      s.text(t, { parent: list, x: 200, y, anchor: 'left', size: 40 }).show(1 + i * 2.5);
      s.line(200, y + 55, 1100, y + 55, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(1 + i * 2.5, 0.5);
    });
    list.fade(15, 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 540, w: 1240, h: 240, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: $(2x^5 \\times 3x^2) \\div x^4$', {
      parent: card,
      x: 960,
      y: 540,
      font: 'jost',
      size: 64,
    });
    card.show(15.3, 0.3);
    const pause = s.group();
    s.line(1752, 104, 1752, 136, { parent: pause, color: 'muted', width: 5 });
    s.line(1768, 104, 1768, 136, { parent: pause, color: 'muted', width: 5 });
    pause.show(21, 0.3);
    s.compassArc(1760, 120, 34, 21, 0.6);
  },
]);
