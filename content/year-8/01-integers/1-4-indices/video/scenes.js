/* Scenes for "Indices" (Year 8, lesson 1.4). One function per scene of script.md; cue times
 * are the script's seconds, and a step that goes with words takes its time from them (s.said),
 * so it appears when the voice says them. Rendered by tooling/lesson-video. */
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
    const friends = s.said('to three friends');
    const mid = row(3, 960, 300);
    mid.forEach((x, i) => {
      s.line(960, 160, x, 340, { parent: tree, width: 2 }).draw(friends + i * 0.15, 0.6);
      s.dot(x, 340, { parent: tree, r: 10 }).pop(friends + 0.6 + i * 0.15);
    });
    const more = s.said('Each of them sends');
    const low = row(9, 960, 100);
    low.forEach((x, j) => {
      s.line(mid[Math.floor(j / 3)], 340, x, 520, { parent: tree, width: 2 }).draw(
        more + j * 0.1,
        0.6,
      );
      s.dot(x, 520, { parent: tree, r: 8 }).pop(more + 0.6 + j * 0.1);
    });
    const those = s.said('and each of those');
    row(27, 960, 52).forEach((x, i) =>
      s.dot(x, 700, { parent: tree, r: 6, color: 'muted' }).show(those + i * 0.03, 0.2, 0.5),
    );
    tree.fade(s.said('After ten rounds'), 0.2, 0.6);
    const long = s.text(
      Array.from({ length: 10 }, (_, i) => (i === 0 ? '3' : '× 3')),
      { x: 960, y: 860, size: 48, gap: 0.35 },
    );
    const write = s.said('You could write');
    long.parts.forEach((p, i) => p.show(write + i * 0.3, 0.18));
    const short = s.said('Today we learn a short way');
    long.move(short - 0.4, { scale: 0.3 }, 0.5).hide(short - 0.3, 0.4);
    const pow = s.math(['3', '{}^{10}'], { x: 960, y: 860, size: 120, gap: 0 }).show(short, 0.4);
    s.ringAround(pow.part(1), { pad: 12, sel: '.msupsub .mtight' }).draw(short + 0.8, 0.6);
    s.text('Indices', { x: 120, y: 100, anchor: 'left', font: 'jost', size: 64 }).show(
      s.said('and three simple laws'),
    );
  },

  // Scene 2: The idea of a power
  (s) => {
    const all = s.group();
    const p = s
      .math(['3', '{}^{4}'], { parent: all, x: 960, y: 360, size: 200, gap: 0 })
      .show(0, 0.4);
    const b3 = s.bounds(p.part(0));
    const b4 = s.bounds(p.part(1), '.msupsub .mtight');
    const base = s.said('The big number at the bottom');
    s.line(b3.x - 16, 380, 640, 380, { parent: all, color: 'skyDeep', width: 2 }).draw(base, 0.4);
    s.text('base', { parent: all, x: 560, y: 380, size: 44, color: 'skyDeep' }).show(base + 0.3);
    const index = s.said('The small raised number');
    s.ringAround(p.part(1), { parent: all, pad: 14, sel: '.msupsub .mtight' }).draw(index, 0.6);
    s.line(b4.x2 + 22, b4.cy, 1290, 250, { parent: all, color: 'brass', width: 2 }).draw(
      index + 0.5,
      0.4,
    );
    s.text('index', { parent: all, x: 1360, y: 250, size: 44, color: 'brassDeep' }).show(
      index + 0.8,
    );
    const means = s.said('means three times');
    const xs = row(4, 900, 166);
    xs.forEach((x, i) => {
      s.block('3', x, 640, { parent: all }).enter(means + i * 0.2, { dx: -60 });
      if (i)
        s.math('\\times', { parent: all, x: x - 83, y: 640, size: 52 }).show(means + 0.2 + i * 0.2);
    });
    ['Work it out', 'nine', 'twenty-seven', 'eighty-one'].forEach((words, i) =>
      s
        .text(['3', '9', '27', '81'][i], {
          parent: all,
          x: xs[i],
          y: 740,
          size: 40,
          color: 'muted',
        })
        .show(s.said(words)),
    );
    s.math('= 81', { parent: all, x: xs[3] + 100, y: 640, size: 72, anchor: 'left' }).show(
      s.said('eighty-one') + 0.4,
    );
    const own = s.said('And a number on its own');
    all.hide(own - 0.5, 0.4);
    s.math('5 = 5^{\\brassDeep{1}}', { x: 960, y: 540, size: 120 }).show(own);
  },

  // Scene 3: Multiplying, add the indices
  (s) => {
    const top = s.math(['a^3 \\times a^2', '= a^5'], { x: 960, y: 200, size: 96 });
    top.part(0).show(0);
    top.part(1).show(s.said('So a cubed times a squared is'));
    const cubed = s.said('A cubed is three');
    const squared = s.said('A squared is two');
    const ink = [420, 540, 660].map((x, i) => s.block('a', x, 480).show(cubed + i * 0.15));
    const sky = [1220, 1340].map((x, i) =>
      s.block('a', x, 480, { color: 'skyDeep' }).show(squared + i * 0.15),
    );
    const push = s.said('Push the rows together');
    s.math('\\times', { x: 1060, y: 480, size: 64 }).show(squared).hide(push, 0.18);
    const final = row(5, 960, 120);
    [...ink, ...sky].forEach((b, i) => b.move(push + 0.2, { x: final[i] }, 0.26, 'out'));
    const count = s.said('and count');
    final.forEach((x, i) =>
      s.text(String(i + 1), { x, y: 400, size: 32, color: 'muted' }).pop(count + i * 0.3),
    );
    s.bracket(final[0] - 48, final[4] + 48, 548, { below: true }).draw(s.said("Five a's"), 0.6);
    s.text('3 + 2 = 5 factors', { x: 960, y: 610, size: 36 }).show(
      s.said('three plus two is five'),
    );
    const first = s.said('That is the first law');
    const law = s.math('a^m \\times a^n = a^{m+n}', { x: 960, y: 860, size: 72 }).show(first);
    s.boxAround(law, { color: 'line', pad: 24, radius: 20 }).show(first);
  },

  // Scene 4: Dividing, subtract the indices
  (s) => {
    const top = s.math(['a^5 \\div a^2', '= a^3'], { x: 960, y: 160, size: 96 });
    top.part(0).show(0);
    top.part(1).show(s.said('That is a cubed'));
    const xs = row(5, 960, 120);
    const onTop = s.said("five a's on top");
    const up = xs.map((x, i) => s.block('a', x, 400).show(onTop + i * 0.12));
    s.line(560, 480, 1360, 480, { width: 3 }).draw(onTop + 0.6, 0.5);
    const under = s.said("two a's underneath");
    const down = [0, 1].map((i) => s.block('a', xs[i], 560).show(under + i * 0.12));
    const cancel = s.said('Every a on the bottom');
    const pairs = s.said('Two pairs cancel');
    const leftOver = s.said("three a's are left");
    [0, 1].forEach((i) => {
      const t = cancel + i * 1.5;
      for (const b of [up[i], down[i]]) {
        b.color(t, 'danger', 0.18);
        const bb = s.bounds(b);
        const l = s
          .line(bb.x + 14, bb.y2 - 14, bb.x2 - 14, bb.y + 14, { color: 'danger', width: 4 })
          .draw(t + 0.1, 0.18, 'out');
        l.fade(pairs, 0.3);
        b.fade(pairs, 0.3);
      }
    });
    const left = row(3, 960, 120);
    up.slice(2).forEach((b, i) =>
      b
        .color(leftOver, 'brass', 0.18, 'border-color')
        .color(leftOver, 'brassDeep', 0.18, 'color')
        .move(leftOver + 0.3, { x: left[i], y: 720 }, 0.26, 'out'),
    );
    s.math('5 - 2 = 3', { x: 960, y: 840, size: 56 }).show(s.said('Five take away two'));
    const second = s.said('The second law');
    const law = s.math('a^m \\div a^n = a^{m-n}', { x: 960, y: 960, size: 64 }).show(second);
    s.boxAround(law, { color: 'line', pad: 20, radius: 20 }).show(second);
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
    const second = s.said('Second: four');
    const third = s.said('Third, from a bakery');
    const c1 = card('Example 1', 0, second - 0.3);
    s.math('5^6 \\times 5^3', { parent: c1, x: 480, y: 400 }).show(s.said('First: five'));
    s.math('= 5^{\\skyDeep{6+3}}', { parent: c1, x: 480, y: 520 }).show(
      s.said('Same base, so add'),
    );
    s.math('= 5^9', { parent: c1, x: 480, y: 640 }).show(s.said('The answer is five'));

    const c2 = card('Example 2', second, third - 0.3);
    const e = s
      .math(['4', 'y^3', '\\times', '5', 'y^6'], { parent: c2, x: 480, y: 400, gap: 0.12 })
      .show(second + 0.3);
    const front = s.said('Multiply the numbers at the front');
    e.part(0).color(front, 'brassDeep');
    e.part(3).color(front, 'brassDeep');
    s.math('4 \\times 5 = 20', { parent: c2, x: 480, y: 510, size: 56, color: 'brassDeep' }).show(
      s.said('four times five is twenty'),
    );
    s.math('3 + 6 = 9', { parent: c2, x: 480, y: 610, size: 56, color: 'skyDeep' }).show(
      s.said('Then add the indices of y'),
    );
    s.math('20y^9', { parent: c2, x: 480, y: 760, size: 96 }).show(
      s.said('Twenty y to the power nine'),
    );

    const c3 = card('Example 3', third);
    const box = s.group();
    s.path(
      'M 1280 440 L 1520 440 L 1520 620 L 1280 620 Z M 1280 440 L 1340 390 L 1580 390 L 1520 440 M 1580 390 L 1580 570 L 1520 620',
      { parent: box, width: 2 },
    );
    s.math('4^3 \\text{ kahk}', { parent: box, x: 1400, y: 690, size: 52 });
    box.show(s.said('A carton holds'), 0.3);
    s.math(['4^7 \\div 4^3', '= 4^{7-3}', '= 4^4'], { parent: c3, x: 480, y: 400, size: 60 }).write(
      s.said('Divide: four to the seven'),
      1.2,
    );
    const four = s.said('is four to the power four') + 0.6;
    const w = s
      .math(['4^4 =', '4', '\\times 4', '\\times 4', '\\times 4', '= 256'], {
        parent: c3,
        x: 480,
        y: 530,
        size: 52,
        gap: 0.2,
      })
      .write(four, 0.4);
    [2, 3, 4].forEach((i, n) => {
      const b = s.bounds(w.part(i));
      s.text(['16', '64', '256'][n], {
        parent: c3,
        x: b.cx + 10,
        y: 600,
        size: 32,
        color: 'muted',
      }).show(four + 1.5 + n * 0.6);
    });
    s.text('256 cartons', { parent: c3, x: 480, y: 740, font: 'jost', size: 72 }).show(
      s.said('two hundred and fifty-six'),
    );
  },

  // Scene 6: The zero index and negative bases
  (s) => {
    const a = s.group();
    s.math('5^3 \\div 5^3', { parent: a, x: 960, y: 200, size: 80 }).show(0);
    const one = s.said('Any number divided by itself');
    const law = s.said('But the law says');
    s.arrow('M 900 250 Q 640 290 580 360', { parent: a, color: 'ink', width: 2 }).draw(one, 0.6);
    s.arrow('M 1020 250 Q 1280 290 1340 360', { parent: a, color: 'ink', width: 2 }).draw(law, 0.6);
    const l = s.math('= 1', { parent: a, x: 560, y: 420 }).show(one + 0.6);
    const ll = s
      .text('a number ÷ itself', { parent: a, x: 560, y: 495, size: 30, color: 'muted' })
      .show(one + 1);
    const r = s
      .math('= 5^{3-3} = 5^0', { parent: a, x: 1360, y: 420 })
      .show(s.said('three minus three'));
    const same = s.said('Both are the same calculation');
    l.move(same, { x: 960, y: 560 }, 0.4).hide(same + 0.2, 0.3);
    r.move(same, { x: 960, y: 560 }, 0.4).hide(same + 0.2, 0.3);
    ll.hide(same, 0.2);
    const must = s.said('so five to the zero must be one');
    const z = s.math('5^0 = 1', { parent: a, x: 960, y: 560, size: 80 }).show(must);
    s.boxAround(z, { parent: a, pad: 22, radius: 20 }).draw(must + 0.2, 0.6);
    a.hide(s.said('A pattern agrees') - 0.4, 0.4);
    const care = s.said('Negative bases need care');
    const steps = ['two to the four', 'then eight', 'four, two', 'two, and dividing', 'gives one'];

    const ys = [300, 410, 520, 630, 740];
    ['2^4 = 16', '2^3 = 8', '2^2 = 4', '2^1 = 2', '2^0 = 1'].forEach((t, i) => {
      const at = s.said(steps[i]);
      const m = s.math(t, { x: 900, y: ys[i], anchor: 'left', size: 60 }).show(at, 0.26);
      m.hide(care - 0.3, 0.3);
      if (i) {
        const arr = s
          .arrow(`M 1150 ${ys[i - 1] + 10} Q 1210 ${(ys[i - 1] + ys[i]) / 2} 1150 ${ys[i] - 10}`, {
            color: 'skyDeep',
            width: 2,
            head: 10,
          })
          .draw(at - 0.2, 0.3);
        const lab = s
          .math('\\div 2', {
            x: 1240,
            y: (ys[i - 1] + ys[i]) / 2,
            size: 40,
            color: 'skyDeep',
            anchor: 'left',
          })
          .show(at);
        arr.hide(care - 0.3, 0.3);
        lab.hide(care - 0.3, 0.3);
      }
      if (i === 4)
        s.underline(m)
          .draw(s.said('Any number except zero'), 0.5)
          .hide(care - 0.3, 0.3);
    });
    const powers = [care, s.said('Minus two squared'), s.said('Minus two cubed')];
    powers.push(powers[2] + 1.2);

    [
      ['(-2)^1 =', '-2', 'danger', 'odd'],
      ['(-2)^2 =', '4', 'success', 'even'],
      ['(-2)^3 =', '-8', 'danger', 'odd'],
      ['(-2)^4 =', '16', 'success', 'even'],
    ].forEach(([lhs, v, c, kind], i) => {
      const y = 330 + i * 130;
      s.math([lhs, v], { x: 760, y, anchor: 'left', size: 64, colors: [null, c] }).show(powers[i]);
      s.text(kind, { x: 1220, y, anchor: 'left', size: 36, color: 'muted' }).show(
        s.said(`an ${kind} index`),
      );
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
    const bases = s.said('He multiplied the bases');
    s.ringAround(w.part(2), { parent: a, color: 'danger', pad: 8 }).draw(bases, 0.5);
    const wb = s.bounds(w);
    s.cross({ cx: wb.x2 + 70, cy: wb.cy, w: 36, h: 36 }, bases + 0.5, {
      parent: a,
      r: 18,
      width: 4,
    });
    s.math('3^4 \\times 3^2 = \\success{3}^6', { parent: a, x: 960, y: 580, size: 80 }).wipe(
      s.said('But the base never changes'),
      0.7,
    );
    const fours = s.said('four threes');
    const twos = s.said('two more threes');
    row(6, 960, 112).forEach((x, i) =>
      s
        .block('3', x, 760, { parent: a, color: i < 4 ? 'ink' : 'skyDeep' })
        .show(i < 4 ? fours + i * 0.25 : twos + (i - 4) * 0.25, 0.26),
    );
    const same = s.said('And remember, the laws');
    a.hide(same - 0.4, 0.4);
    const n = s
      .math(['2^3 \\times 5^2', '\\neq', '10^5'], {
        x: 960,
        y: 420,
        size: 88,
        colors: [null, 'danger', null],
      })
      .show(s.said('Two cubed times five squared'));
    s.math('2^3 \\times 5^2 = 8 \\times 25 = 200', { x: 960, y: 600, size: 72 }).wipe(
      s.said('It is eight times'),
      0.8,
    );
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
    const said = [
      'A power is a base',
      'To multiply powers',
      'To divide, subtract',
      'Any number except zero',
      'And a negative base',
    ];
    rows.forEach((t, i) => {
      const y = 220 + i * 110;
      const at = s.said(said[i]);
      s.text(t, { parent: list, x: 200, y, anchor: 'left', size: 40 }).show(at);
      s.line(200, y + 55, 1100, y + 55, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    // The card takes the list's place: rows left half-visible under it would read as clipped.
    list.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 540, w: 1240, h: 240, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: $(2x^5 \\times 3x^2) \\div x^4$', {
      parent: card,
      x: 960,
      y: 540,
      font: 'jost',
      size: 64,
    });
    card.show(turn, 0.3);
    const pause = s.group();
    s.line(1752, 104, 1752, 136, { parent: pause, color: 'muted', width: 5 });
    s.line(1768, 104, 1768, 136, { parent: pause, color: 'muted', width: 5 });
    const pauseAt = s.said('Pause the video');
    pause.show(pauseAt, 0.3);
    s.compassArc(1760, 120, 34, pauseAt, 0.6);
  },
]);
