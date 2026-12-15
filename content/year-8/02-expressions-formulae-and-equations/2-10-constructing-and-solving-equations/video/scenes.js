/* Scenes for "Constructing and solving equations" (Year 8, lesson 2.10). One function per scene
 * of script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// A pan balance: a post, a beam that can tip, and a flat pan on a short stem at each end.
// Items stand on the pans; a pan moves up or down with its end of the beam.
const TIP = 8;
function balance(s, cx, by, half) {
  s.line(cx, by, cx, by + 300, { color: 'ink', width: 4, layer: 'under' }).show(0);
  s.line(cx - 110, by + 300, cx + 110, by + 300, { color: 'ink', width: 4 }).show(0);
  const beam = s.line(cx - half, by, cx + half, by, { color: 'ink', width: 6 }).show(0);
  s.dot(cx, by, { color: 'brassDeep', r: 10 }).show(0);
  const pan = (ex) => {
    const g = s.group({ ox: ex, oy: by });
    s.line(ex, by, ex, by - 34, { parent: g, color: 'ink', width: 3 });
    s.line(ex - 200, by - 34, ex + 200, by - 34, { parent: g, color: 'ink', width: 4 });
    return g.show(0);
  };
  const left = pan(cx - half);
  const right = pan(cx + half);
  const drop = Math.round(half * Math.sin((TIP * Math.PI) / 180));
  // Tips towards the heavier side at t and comes back level `hold` seconds later.
  const tip = (t, side, hold = 1.6) => {
    const k = side === 'left' ? 1 : -1;
    beam.rot.add(t, -k * TIP, 0.5, 'inOut');
    left.dy.add(t, k * drop, 0.5, 'inOut');
    right.dy.add(t, -k * drop, 0.5, 'inOut');
    beam.rot.add(t + hold, 0, 0.5, 'inOut');
    left.dy.add(t + hold, 0, 0.5, 'inOut');
    right.dy.add(t + hold, 0, 0.5, 'inOut');
  };
  return { left, right, tip, top: by - 36 };
}
// Items standing on a pan, centred on x; each is a melon (letter) or a weight (kilograms).
function load(s, pan, x, top, items) {
  const widths = items.map((it) => (it.kg ? 96 : it.w || 84));
  const total = widths.reduce((a, b) => a + b, 0) + (items.length - 1) * 10;
  let left = x - total / 2;
  return items.map((it, i) => {
    const w = widths[i];
    const cx = left + w / 2;
    left += w + 10;
    const o = it.kg
      ? {
          w,
          h: 64,
          radius: 10,
          color: 'brassDeep',
          fill: 'surface',
          label: `${it.kg} kg`,
          math: false,
          size: 40,
        }
      : { w, h: w, radius: w / 2, color: 'skyDeep', fill: 'tile', label: it.letter, size: 40 };
    return s.box({ parent: pan, x: cx, y: top - o.h / 2 - 2, ...o });
  });
}
const tick = (s, x, y, t) =>
  s
    .path(`M ${x - 14} ${y} L ${x - 4} ${y + 11} L ${x + 16} ${y - 13}`, {
      color: 'success',
      width: 4,
    })
    .draw(t, 0.3);
const line = (s, tex, x, y, t, o = {}) => s.math(tex, { x, y, size: 52, ...o }).show(t);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Constructing and solving equations', { x: 960, y: 120, font: 'jost', size: 56 }).show(
      0,
    );
    s.line(760, 180, 1160, 180, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    const b = balance(s, 960, 520, 420);
    const lt = s.said('three watermelons and a two-kilogram weight');
    load(s, b.left, 540, b.top, [
      { letter: 'w' },
      { letter: 'w' },
      { letter: 'w' },
      { kg: 2 },
    ]).forEach((it, i) => it.show(lt + i * 0.3));
    const rt = s.said('one watermelon and a ten-kilogram weight');
    load(s, b.right, 1380, b.top, [{ letter: 'w' }, { kg: 10 }]).forEach((it, i) =>
      it.show(rt + i * 0.3),
    );
    const guess = s.said('each one weighs five kilograms');
    s.text('level: both sides weigh the same', { x: 960, y: 300, size: 32, color: 'muted' })
      .show(s.said('perfectly level'))
      .hide(guess - 0.4, 0.3);
    s.text('Hamza: 5 kg each?', { x: 960, y: 300, size: 36, color: 'danger' }).show(guess);
    const no = s.said('does not agree with him');
    s.text('3 × 5 + 2 = 17 kg', { x: 540, y: 660, font: 'jost', size: 34 }).show(no);
    s.text('5 + 10 = 15 kg', { x: 1380, y: 660, font: 'jost', size: 34 }).show(no);
    b.tip(no + 0.4, 'left');
    s.text('?', { x: 960, y: 900, font: 'jost', size: 110, color: 'brassDeep' }).show(
      s.said('the real weight'),
      0.4,
    );
  },

  // Scene 2: Formula, expression or equation
  (s) => {
    const cols = [
      ['Expression', 480],
      ['Formula', 960],
      ['Equation', 1440],
    ];
    cols.forEach(([t, x]) => s.text(t, { x, y: 240, font: 'jost', size: 48 }).show(0));
    const ex = s.said('like three w plus two');
    line(s, '3w + 2', 480, 360, ex);
    s.text('no = sign', { x: 480, y: 450, size: 30, color: 'muted' }).show(ex + 0.3);
    const fo = s.said('cost equals twelve times');
    line(s, 'C = 12k', 960, 360, fo);
    s.text('a rule: C and k can change', { x: 960, y: 450, size: 30, color: 'muted' }).show(
      fo + 0.3,
    );
    const eq = s.said('Three w plus two equals');
    line(s, '3w + 2 = w + 10', 1440, 360, eq, { size: 48 });
    s.text('an unknown: solve it', { x: 1440, y: 450, size: 30, color: 'muted' }).show(eq + 0.3);
    s.text('Solution: the value of w that makes both sides equal', {
      x: 960,
      y: 640,
      size: 36,
    }).show(s.said('Its solution is'));
  },

  // Scene 3: Do the same to both sides
  (s) => {
    const b = balance(s, 560, 470, 300);
    const bags = load(s, b.left, 260, b.top, [
      { letter: 'x', w: 64 },
      { letter: 'x', w: 64 },
      { letter: 'x', w: 64 },
      { letter: 'x', w: 64 },
      { kg: 3 },
    ]);
    bags.forEach((it) => it.show(0));
    const right23 = load(s, b.right, 860, b.top, [{ kg: 23 }])[0].show(0);
    line(s, '4x + 3 = 23', 1340, 300, s.said('so four x plus three'));
    const off = s.said('Take three kilograms off both sides');
    s.text('−3 on both sides', { x: 1340, y: 380, size: 30, color: 'muted' }).show(off);
    bags[4].hide(off + 0.3, 0.3);
    line(s, '4x = 20', 1340, 450, s.said('and four x equals twenty'));
    right23.hide(off + 0.6, 0.3);
    load(s, b.right, 860, b.top, [{ kg: 20 }])[0].show(off + 0.9);
    const div = s.said('Divide both sides by four');
    s.text('÷4 on both sides', { x: 1340, y: 530, size: 30, color: 'muted' }).show(div);
    line(s, 'x = 5', 1340, 600, s.said('so x equals five'));
    const chk = s.said('Check it');
    line(s, '4 \\times 5 + 3 = 23', 1300, 720, chk, { color: 'success' });
    tick(s, 1560, 720, chk + 0.4);
  },

  // Scene 4: Brackets: two ways
  (s) => {
    line(s, '3(x - 2) = 24', 960, 220, 0, { size: 64 });
    const one = s.said('The first way is');
    s.text('Multiply out', { x: 560, y: 340, size: 34, color: 'muted' }).show(one);
    line(s, '3x - 6 = 24', 560, 440, s.said('Three x minus six'));
    line(s, '3x = 30', 560, 540, s.said('so three x equals thirty'));
    const a1 = line(s, 'x = 10', 560, 640, s.said('and x equals ten'));
    const two = s.said('The second way is');
    s.text('Divide by 3 first', { x: 1360, y: 340, size: 34, color: 'muted' }).show(two);
    line(s, 'x - 2 = 8', 1360, 440, s.said('Then x minus two equals eight'));
    const a2 = line(s, 'x = 10', 1360, 540, s.said('so x equals ten'));
    const same = s.said('Both ways give the same answer');
    a1.color(same, 'success');
    a2.color(same, 'success');
    s.text('fewer steps', { x: 1360, y: 640, size: 32, color: 'success' }).show(
      s.said('fewer steps'),
    );
  },

  // Scene 5: Build an equation from a shape
  (s) => {
    // Angles 40° at A, 60° at B and 80° at C: AC = 600 × sin 60° / sin 80° = 527.6.
    const A = [260, 700];
    const B = [860, 700];
    const C = [
      A[0] + 527.6 * Math.cos((40 * Math.PI) / 180),
      A[1] - 527.6 * Math.sin((40 * Math.PI) / 180),
    ];
    s.path(`M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${C[0].toFixed(1)} ${C[1].toFixed(1)} Z`, {
      color: 'ink',
      width: 3,
      fill: 'tile',
    }).show(0);
    s.math('a^\\circ', { x: 215, y: 735, size: 40 }).show(0);
    s.math('(a + 20)^\\circ', { x: 960, y: 735, size: 40 }).show(0);
    s.math('2a^\\circ', { x: C[0], y: C[1] - 45, size: 40 }).show(0);
    s.text('Angles in a triangle: 180°', { x: 1340, y: 240, size: 36 }).show(
      s.said('The angles in a triangle add up'),
    );
    line(s, 'a + (a + 20) + 2a = 180', 1340, 340, s.said('So a plus a plus twenty'), { size: 48 });
    line(s, '4a + 20 = 180', 1340, 440, s.said('Collect like terms'), { size: 48 });
    line(s, '4a = 160', 1340, 530, s.said('Then four a is'), { size: 48 });
    line(s, 'a = 40', 1340, 620, s.said('and a is forty'), { size: 48 });
    const all = s.said('The angles are forty');
    line(s, '40^\\circ + 60^\\circ + 80^\\circ = 180^\\circ', 1300, 740, all, {
      size: 44,
      color: 'success',
    });
    tick(s, 1620, 740, all + 0.6);
  },

  // Scene 6: Fractions in equations
  (s) => {
    line(s, '\\dfrac{x}{5} + 4 = 7', 560, 260, 0);
    line(s, '\\dfrac{x}{5} = 3', 560, 420, s.said('Take four from both sides'));
    line(s, 'x = 15', 560, 560, s.said('so x equals fifteen'));
    const sweets = s.said('Thirty-six sweets are shared');
    const dots = [];
    for (let k = 0; k < 36; k++) {
      const r = Math.floor(k / 6);
      const c = k % 6;
      dots.push(
        s.dot(1260 + c * 40, 270 + r * 40, { color: 'brassDeep', r: 11 }).show(sweets, 0.3),
      );
    }
    const groups = s.said('each child gets four');
    dots.forEach((d, k) => {
      const g = Math.floor(k / 4);
      const i = k % 4;
      d.move(
        groups,
        {
          x: 1360 + ((g % 3) - 1) * 130 + (i % 2 ? 18 : -18),
          y: 360 + (Math.floor(g / 3) - 1) * 110 + (i < 2 ? -18 : 18),
        },
        0.6,
      );
    });
    line(s, '\\dfrac{36}{c} = 4', 1360, 600, s.said('So thirty-six over c'));
    line(s, '36 = 4c', 1360, 700, s.said('and thirty-six equals four c'));
    line(s, 'c = 9', 1360, 790, s.said('so there are nine children'), { color: 'success' });
  },

  // Scene 7: The unknown on both sides
  (s) => {
    const b = balance(s, 640, 470, 330);
    const lm = load(s, b.left, 310, b.top, [
      { letter: 'w' },
      { letter: 'w' },
      { letter: 'w' },
      { kg: 2 },
    ]);
    const rm = load(s, b.right, 970, b.top, [{ letter: 'w' }, { kg: 10 }]);
    [...lm, ...rm].forEach((it) => it.show(0));
    line(s, '3w + 2 = w + 10', 1560, 240, 0, { size: 48 });
    const off = s.said('Take one watermelon off each side');
    lm[2].hide(off, 0.4);
    rm[0].hide(off, 0.4);
    line(s, '2w + 2 = 10', 1560, 330, s.said('which leaves two w plus two'), { size: 48 });
    const kg = s.said('Take two kilograms off each side');
    lm[3].hide(kg, 0.4);
    rm[1].hide(kg + 0.4, 0.3);
    load(s, b.right, 970, b.top, [{ kg: 8 }])[0].show(kg + 0.7);
    line(s, '2w = 8', 1560, 420, s.said('so two w equals eight'), { size: 48 });
    line(s, 'w = 4 \\text{ kg}', 1560, 510, s.said('weighs four kilograms'), {
      size: 48,
      color: 'success',
    });
    const cut = s.said('Hamza tried a shortcut');
    s.text('Hamza', { x: 960, y: 690, size: 30, color: 'muted' }).show(cut);
    line(s, '3w = w + 10 + 2', 960, 750, s.said('kept it as plus two'), {
      size: 44,
      color: 'danger',
    });
    line(s, 'w = 6\\,?', 1340, 750, s.said('got six kilograms'), { size: 44, color: 'danger' });
    line(s, '3 \\times 6 + 2 = 20 \\quad 6 + 10 = 16', 960, 840, s.said('three sixes plus two'), {
      size: 40,
    });
    line(s, '20 \\ne 16', 1440, 840, s.said('The scale tips again'), { size: 40, color: 'danger' });
    line(s, '10 - 2, \\text{ not } 10 + 2', 960, 930, s.said('gives ten minus two'), {
      size: 40,
      color: 'success',
    });
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    [
      ['An equation: an unknown and an = sign', 'An equation has an unknown'],
      ['Same thing to both sides; undo in reverse order', 'Do the same thing'],
      ['Unknown on both sides: take the smaller term off', 'When the unknown is on both sides'],
      ['Check by substituting', 'Always check your answer'],
    ].forEach(([t, words], i) => {
      const at = s.said(words);
      const y = 250 + i * 110;
      s.dot(554, y, { parent: list, color: 'brass', r: 7 }).show(at, 0.3);
      s.text(t, { parent: list, x: 580, y, anchor: 'left', size: 36 }).show(at, 0.3);
    });
    const turn = s.said('Your turn');
    list.hide(turn - 0.4, 0.3);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 320, w: 1120, h: 200, radius: 28, color: 'line', stroke: 2 });
    s.text('4 pineapples + 1 kg balance 2 pineapples + 7 kg.', {
      parent: card,
      x: 960,
      y: 290,
      size: 36,
    });
    s.text('How heavy is one pineapple?', { parent: card, x: 960, y: 350, size: 36 });
    card.show(turn, 0.4);
    s.compassArc(960, 480, 30, s.said('Pause the video'), 0.6);
    line(s, '4p + 1 = 2p + 7', 960, 600, s.said('Four p plus one'), { size: 48 });
    line(s, '2p + 1 = 7', 960, 690, s.said('to get two p plus one'), { size: 48 });
    const ans = s.math(['2p = 6,', 'p = 3 \\text{ kg}'], { x: 960, y: 780, size: 48 });
    ans.part(0).show(s.said('So two p is six'));
    ans
      .part(1)
      .color(s.said('weighs three kilograms'), 'success')
      .show(s.said('weighs three kilograms'));
    s.text('Hamza: "I knew it all along."', { x: 960, y: 890, size: 32, color: 'muted' }).show(
      s.said('Hamza says'),
    );
  },
]);
