/* Scenes for "Bearings" (Year 8, lesson 14.1). One function per scene of script.md; a step that
 * goes with words takes its time from them (s.said), so it appears when the voice says them.
 * Every point comes from a bearing and a distance, every north line goes straight up, and every
 * arc runs clockwise between two bearings, so each angle is drawn at its true size.
 * Rendered by tooling/lesson-video. */
/* global lessonVideo */

/** The point at distance r on bearing b (degrees clockwise from north) from p; y points down. */
const at = (p, r, b) => {
  const a = (b * Math.PI) / 180;
  return [p[0] + r * Math.sin(a), p[1] - r * Math.cos(a)];
};
const xy = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

/** An arc of radius r round p, clockwise from bearing b1 to bearing b2. */
const arcD = (p, r, b1, b2) => {
  const sweep = (((b2 - b1) % 360) + 360) % 360;
  return `M ${xy(at(p, r, b1))} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${xy(at(p, r, b2))}`;
};
/** The middle of that arc, pushed out to radius r, for its label. */
const arcMid = (p, r, b1, b2) => at(p, r, b1 + ((((b2 - b1) % 360) + 360) % 360) / 2);

/** A north line: an arrow from p straight up (same x), with N above its tip. */
const north = (s, p, len) =>
  s.arrow(`M ${xy(p)} L ${xy([p[0], p[1] - len])}`, { color: 'muted', width: 4, head: 18 });
const northN = (s, p, len) =>
  s.text('N', { x: p[0], y: p[1] - len - 36, size: 34, color: 'muted', font: 'jost' });
/** Shows a north line with its N: drawn on at t, or shown at once when draw is false. */
const showNorth = (s, p, len, t, draw = true) => {
  if (draw) north(s, p, len).draw(t, 0.6);
  else north(s, p, len).show(t, 0.4);
  northN(s, p, len).show(draw ? t + 0.4 : t, 0.4);
};
/** The line from p on bearing b, length len. */
const ray = (s, p, b, len, o = {}) => {
  const e = at(p, len, b);
  return s.line(p[0], p[1], e[0], e[1], { color: 'ink', width: 5, ...o });
};
const label = (s, p, t, o = {}) =>
  s.text(t, { x: p[0], y: p[1], size: 40, font: 'jost', color: 'ink', ...o });

const strike = (s, item, t) => {
  const b = s.bounds(item);
  return s
    .line(b.cx - b.w / 2 - 8, b.cy, b.cx + b.w / 2 + 8, b.cy, {
      color: 'danger',
      width: 5,
      allow: 'a strike-through over the claim it marks wrong',
    })
    .draw(t, 0.4);
};
const arc = (s, p, r, b1, b2, color = 'brass') => s.path(arcD(p, r, b1, b2), { color, width: 6 });
// The scale drawing of scenes 6 and 7: 1 cm on the drawing is 50 px, and 1 cm represents 50 m.
const CM = 50;
const CAMP = [560, 520];
const T1 = at(CAMP, 6 * CM, 60);
const T = at(T1, 8 * CM, 150);
const bearingOf = (p, q) => (Math.atan2(q[0] - p[0], p[1] - q[1]) * 180) / Math.PI;
const BT = (bearingOf(CAMP, T) + 360) % 360; // about 113.1
const dotAt = (s, p, t, o = {}) => s.dot(p[0], p[1], { r: 11, ...o }).show(t, 0.4);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Bearings', { x: 960, y: 140, size: 64, font: 'jost' }).show(0, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 330, w: 1300, h: 170, radius: 28, color: 'line', stroke: 2 });
    s.text('Clue 1: walk 300 m on a bearing of 060°,', { parent: card, x: 960, y: 300, size: 40 });
    s.text('then 400 m on a bearing of 150°.', { parent: card, x: 960, y: 362, size: 40 });
    card.show(s.said('the first clue'), 0.4);
    s.text('Ayman: “a bearing is just north-east!”', {
      x: 960,
      y: 520,
      size: 38,
      color: 'muted',
    }).show(s.said('a fancy word for north-east'));
    const C0 = [860, 700];
    dotAt(s, C0, s.said('you will find the treasure'));
    label(s, [C0[0] - 80, C0[1] + 6], 'camp', { size: 32, font: 'inter', color: 'muted' }).show(
      s.said('you will find the treasure'),
    );
    s.text('?', { x: 1080, y: 690, font: 'jost', size: 84, color: 'brassDeep' }).pop(
      s.said('the way back to camp'),
    );
  },

  // Scene 2: The bearing of B from A
  (s) => {
    const A = [640, 760];
    const B = at(A, 440, 65);
    s.text('The bearing of B from A', { x: 960, y: 150, size: 56, font: 'jost' }).show(0, 0.4);
    dotAt(s, A, 0);
    label(s, [A[0] - 40, A[1] + 40], 'A', { size: 48, font: 'inter' }).show(0, 0.4);
    dotAt(s, B, 0);
    label(s, at(B, 50, 65), 'B', { size: 48, font: 'inter' }).show(0, 0.4);
    const rules = ['1. Start at north', '2. Turn clockwise', '3. Use three figures'];
    const ruleAt = [
      s.said('measured from north'),
      s.said('turning clockwise'),
      s.said('written with three figures'),
    ];
    rules.forEach((r, i) =>
      s.text(r, { x: 1180, y: 360 + 80 * i, size: 40, anchor: 'left' }).show(ruleAt[i]),
    );
    showNorth(s, A, 400, s.said('Draw a north line at A'));
    arc(s, A, 130, 0, 65).draw(s.said('then turn clockwise'), 1);
    ray(s, A, 65, 440).draw(s.said('until you face B'), 0.6);
    label(s, arcMid(A, 190, 0, 65), '065°', { color: 'brassDeep', size: 48 }).show(
      s.said('the bearing is zero six five'),
    );
    s.math('8^\\circ \\to 008^\\circ', { x: 1340, y: 640, size: 52 }).show(
      s.said('written zero zero eight'),
    );
    s.math('\\text{north} \\to 000^\\circ', { x: 1340, y: 720, size: 52 }).show(
      s.said('north itself'),
    );
  },

  // Scene 3: Compass points
  (s) => {
    const O = [960, 560];
    const R = 300;
    const pts = [
      ['N', 0],
      ['NE', 45],
      ['E', 90],
      ['SE', 135],
      ['S', 180],
      ['SW', 225],
      ['W', 270],
      ['NW', 315],
    ];
    const cue = {
      E: s.said('East is a quarter turn'),
      S: s.said('South is one eight zero'),
      W: s.said('west is two seven zero'),
      NE: s.said('north-east is zero four five'),
      SE: s.said('south-east is one three five'),
      SW: s.said('South-west is two two five'),
      NW: s.said('north-west is three one five'),
    };
    dotAt(s, O, 0);
    north(s, O, R).show(0, 0.4);
    pts.forEach(([name, b]) => {
      const main = b % 90 === 0;
      if (b > 0)
        ray(s, O, b, R, { color: main ? 'ink' : 'muted', width: main ? 5 : 4 }).draw(
          cue[name],
          0.6,
        );
      const t = b === 0 ? 0 : cue[name];
      const lp = at(O, R + 70, b);
      const lift = b === 0 ? -40 : 0;
      s.text(name, { x: lp[0], y: lp[1] - 24 + lift, size: 36, font: 'jost' }).show(t, 0.4);
      s.text(`${String(b).padStart(3, '0')}°`, {
        x: lp[0],
        y: lp[1] + 22 + lift,
        size: 34,
        font: 'jost',
        color: 'brassDeep',
      }).show(t + 0.3, 0.4);
    });
    const claim = s.text('Ayman: north-west = 045°', {
      x: 1560,
      y: 420,
      size: 34,
      color: 'muted',
    });
    claim.show(s.said('Ayman measures north-west anticlockwise'));
    strike(s, claim, s.said('the wrong corner of the camp'));
    s.text('045° is north-east', { x: 1560, y: 490, size: 34, color: 'danger' }).show(
      s.said('the wrong corner of the camp'),
    );
  },

  // Scene 4: Bearings over 180 degrees. 360 − 50 = 310; 180 + 50 = 230.
  (s) => {
    const P = [620, 560];
    const Q = [1300, 420];
    [P, Q].forEach((p) => {
      dotAt(s, p, 0);
      showNorth(s, p, 260, 0, false);
    });
    const fifty = s.said('This line is fifty degrees anticlockwise');
    ray(s, P, 310, 340).draw(fifty, 0.6);
    arc(s, P, 90, 310, 360, 'skyDeep').draw(fifty + 0.6, 0.5);
    label(s, arcMid(P, 140, 310, 360), '50°', { color: 'skyDeep' }).show(fifty + 0.9);
    const full = s.said('take it away from a full turn');
    arc(s, P, 60, 0, 310).draw(full, 1.2);
    const diff = s.math(['360^\\circ - 50^\\circ', '= 310^\\circ'], { x: 620, y: 740, size: 52 });
    diff.part(0).show(s.said('three hundred and sixty minus fifty'));
    const res = s.said('is three hundred and ten');
    diff.part(1).show(res);
    label(s, arcMid(P, 105, 0, 310), '310°', { size: 36, color: 'brassDeep' }).show(res);
    const sum = s.math(['180^\\circ + 50^\\circ', '= 230^\\circ'], { x: 1620, y: 640, size: 52 });
    sum.part(0).show(s.said('one hundred and eighty plus fifty'));
    sum.part(1).show(s.said('one hundred and eighty plus fifty') + 1.5);
    s.line(Q[0], Q[1], Q[0], Q[1] + 330, { color: 'muted', width: 3, dash: '12 10' }).draw(
      s.said('To draw a bearing of two hundred and thirty'),
      0.6,
    );
    const past = s.said('turn fifty degrees past south');
    ray(s, Q, 230, 340).draw(past, 0.6);
    arc(s, Q, 130, 180, 230, 'skyDeep').draw(past + 0.5, 0.5);
    label(s, arcMid(Q, 180, 180, 230), '50°', { color: 'skyDeep' }).show(past + 0.8);
  },

  // Scene 5: Back bearings. 065 + 180 = 245; 310 − 180 = 130.
  (s) => {
    const A = [520, 700];
    const B = at(A, 680, 65);
    s.line(A[0], A[1], B[0], B[1], { color: 'ink', width: 5 }).show(0, 0.4);
    [A, B].forEach((p) => dotAt(s, p, 0));
    label(s, [A[0] - 40, A[1] + 40], 'A', { size: 48, font: 'inter' }).show(0, 0.4);
    label(s, at(B, 56, 120), 'B', { size: 48, font: 'inter' }).show(0, 0.4);
    showNorth(s, A, 340, 0, false);
    arc(s, A, 110, 0, 65).show(0, 0.4);
    label(s, arcMid(A, 165, 0, 65), '065°', { color: 'brassDeep' }).show(0, 0.4);
    showNorth(s, B, 260, s.said('Draw a north line at B'));
    arc(s, B, 80, 0, 245).draw(s.said('which is half a turn'), 1.2);
    const sum = s.said('is two hundred and forty-five');
    s.math('065^\\circ + 180^\\circ = 245^\\circ', { x: 1600, y: 420, size: 48 }).show(sum);
    label(s, arcMid(B, 125, 0, 245), '245°', { color: 'brassDeep' }).show(sum);
    s.text('more than 180°: subtract 180°', { x: 1600, y: 560, size: 36 }).show(
      s.said('subtract one hundred and eighty instead'),
    );
    s.math('310^\\circ - 180^\\circ = 130^\\circ', { x: 1600, y: 640, size: 48 }).show(
      s.said('is one three zero'),
    );
    const par = s.said('the two north lines are parallel');
    [A, B].forEach((p) =>
      s
        .path(
          `M ${xy([p[0] - 14, p[1] - 180])} L ${xy([p[0], p[1] - 196])} L ${xy([p[0] + 14, p[1] - 180])}`,
          { color: 'muted', width: 4 },
        )
        .show(par, 0.4),
    );
    s.text('parallel north lines', { x: 1600, y: 730, size: 34, color: 'muted' }).show(par);
  },

  // Scene 6: A scale drawing. 1 cm represents 50 m: 300 m is 6 cm, 400 m is 8 cm.
  (s) => {
    dotAt(s, CAMP, 0);
    label(s, [CAMP[0] - 70, CAMP[1] + 40], 'camp', {
      size: 32,
      font: 'inter',
      color: 'muted',
    }).show(0, 0.4);
    const sc = s.said('The scale is one centimetre represents fifty metres');
    s.text('scale: 1 cm represents 50 m', { x: 1240, y: 260, size: 38, anchor: 'left' }).show(sc);
    s.math('= 1 : 5000', { x: 1240, y: 330, size: 44, anchor: 'left' }).show(
      s.said('one to five thousand'),
    );
    s.math('300 \\text{ m} \\div 50 = 6 \\text{ cm}', {
      x: 1240,
      y: 420,
      size: 44,
      anchor: 'left',
    }).show(s.said('becomes six centimetres'));
    s.math('400 \\text{ m} \\div 50 = 8 \\text{ cm}', {
      x: 1240,
      y: 500,
      size: 44,
      anchor: 'left',
    }).show(s.said('becomes eight centimetres'));
    const leg1 = s.said('a six centimetre line on zero six zero');
    showNorth(s, CAMP, 200, leg1 - 1);
    arc(s, CAMP, 70, 0, 60).draw(leg1, 0.5);
    label(s, arcMid(CAMP, 115, 0, 60), '060°', { size: 34, color: 'brassDeep' }).show(leg1 + 0.4);
    s.arrow(`M ${xy(CAMP)} L ${xy(T1)}`, { color: 'ink', width: 5, head: 22 }).draw(
      leg1 + 0.4,
      0.8,
    );
    label(s, at(at(CAMP, 3 * CM, 60), 44, 150), '6 cm', { size: 32, font: 'inter' }).show(leg1 + 1);
    const nl = s.said('draw a new north line');
    showNorth(s, T1, 200, nl);
    const leg2 = s.said('an eight centimetre line on one five zero');
    arc(s, T1, 70, 0, 150).draw(leg2, 0.6);
    label(s, arcMid(T1, 115, 0, 150), '150°', { size: 34, color: 'brassDeep' }).show(leg2 + 0.4);
    s.arrow(`M ${xy(T1)} L ${xy(T)}`, { color: 'ink', width: 5, head: 22 }).draw(leg2 + 0.4, 0.8);
    label(s, at(at(T1, 4 * CM, 150), 50, 60), '8 cm', { size: 32, font: 'inter' }).show(leg2 + 1);
    dotAt(s, T, leg2 + 1.2, { color: 'success' });
    const wrong = s.said('instead of from north');
    const W = at(T1, 8 * CM, 210);
    s.line(T1[0], T1[1], W[0], W[1], { color: 'danger', width: 4, dash: '14 12' }).draw(wrong, 0.8);
    label(s, [W[0] + 10, W[1] + 44], 'Ayman: the lake', {
      size: 32,
      font: 'inter',
      color: 'danger',
    }).show(s.said('ends up in the lake'));
  },

  // Scene 7: Measure back. The camp to the treasure is 10 cm (the legs meet at a right angle).
  (s) => {
    dotAt(s, CAMP, 0);
    label(s, [CAMP[0] - 70, CAMP[1] + 40], 'camp', {
      size: 32,
      font: 'inter',
      color: 'muted',
    }).show(0, 0.4);
    showNorth(s, CAMP, 200, 0, false);
    s.line(CAMP[0], CAMP[1], T1[0], T1[1], { color: 'line', width: 4 }).show(0, 0.4);
    s.line(T1[0], T1[1], T[0], T[1], { color: 'line', width: 4 }).show(0, 0.4);
    dotAt(s, T, 0, { color: 'success' });
    label(s, [T[0] + 150, T[1] + 10], 'treasure', {
      size: 32,
      font: 'inter',
      color: 'success',
    }).show(0, 0.4);
    const meas = s.said('measure the straight line');
    ray(s, CAMP, BT, 10 * CM, { color: 'skyDeep' }).draw(meas, 0.8);
    const ten = s.said('It is ten centimetres long');
    label(s, at(at(CAMP, 5 * CM, BT), 48, BT - 90), '10 cm', { size: 34, font: 'inter' }).show(ten);
    s.math('10 \\times 50 = 500 \\text{ m}', { x: 1240, y: 300, size: 44, anchor: 'left' }).show(
      s.said('five hundred metres from the camp'),
    );
    const brg = s.said('the bearing of the treasure is about one one three');
    arc(s, CAMP, 110, 0, BT).draw(brg - 1, 0.8);
    label(s, at(CAMP, 165, 87), '113°', { size: 34, color: 'brassDeep' }).show(brg);
    s.math('\\text{about } 113^\\circ', { x: 1240, y: 390, size: 44, anchor: 'left' }).show(brg);
    const back = s.said('about two nine three');
    showNorth(s, T, 200, s.said('To walk straight back'));
    arc(s, T, 60, 0, (BT + 180) % 360).draw(back - 1, 1);
    s.math('113^\\circ + 180^\\circ = 293^\\circ', {
      x: 1240,
      y: 480,
      size: 44,
      anchor: 'left',
    }).show(back);
    s.text('way back: about 293°', {
      x: 1240,
      y: 570,
      size: 40,
      anchor: 'left',
      color: 'success',
    }).show(back);
  },

  // Scene 8: Summary and your turn. 4.5 × 50 = 225 m; 300 − 180 = 120.
  (s) => {
    s.text('Summary', { x: 960, y: 150, font: 'jost', size: 52 }).show(0, 0.3);
    const list = s.group();
    [
      ['from north, clockwise, three figures', 'a bearing starts at north'],
      ['stand at the point after “from”; way back: ± 180°', 'Stand at the point'],
      ['scale drawing: scale every distance, new north line at each turn', 'In a scale drawing'],
    ].forEach(([t, words], i) => {
      const at0 = s.said(words);
      s.dot(300, 250 + i * 80, { parent: list, color: 'brass', r: 7 }).show(at0, 0.3);
      s.text(t, { parent: list, x: 330, y: 250 + i * 80, anchor: 'left', size: 34 }).show(at0, 0.3);
    });
    const turn = s.said('Here is your turn');
    const card = s.group();
    s.box({ parent: card, x: 960, y: 560, w: 1300, h: 150, radius: 28, color: 'line', stroke: 2 });
    s.text('Your turn: 1 cm is 50 m. The mosque is 4.5 cm from camp on 300°.', {
      parent: card,
      x: 960,
      y: 530,
      size: 34,
    });
    s.text('How far is it, and what is the bearing back to camp?', {
      parent: card,
      x: 960,
      y: 590,
      size: 34,
    });
    card.show(turn, 0.4);
    s.compassArc(1660, 560, 30, s.said('Pause the video'), 0.6);
    s.math('4.5 \\times 50 = 225 \\text{ m}', { x: 700, y: 690, size: 44 }).show(
      s.said('two hundred and twenty-five metres'),
    );
    s.math('300^\\circ - 180^\\circ = 120^\\circ', { x: 1220, y: 690, size: 44 }).show(
      s.said('gives one two zero'),
    );
    s.text('225 m, back on 120°', {
      x: 960,
      y: 760,
      size: 40,
      font: 'jost',
      color: 'success',
    }).show(s.said('gives one two zero') + 0.5);
  },
]);
