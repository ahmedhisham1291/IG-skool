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

lessonVideo([
  // Scene 1: Hook
  (s) => {
    const H = [760, 760];
    s.dot(H[0], H[1], { r: 11 }).show(0, 0.4);
    label(s, [H[0] - 10, H[1] + 50], 'harbour', { size: 34, font: 'inter', color: 'muted' }).show(
      0,
      0.4,
    );
    showNorth(s, H, 380, 0, false);
    const ne = s.said('heading north-east');
    ray(s, H, 45, 520).draw(ne, 0.8);
    label(s, at(H, 600, 45), 'north-east', { size: 34, font: 'inter', color: 'muted' }).show(
      ne + 0.6,
    );
    const off = s.said('A few degrees off course');
    ray(s, H, 53, 520, { color: 'danger', width: 4, dash: '14 12' }).draw(off, 0.8);
    label(s, at(H, 480, 62), '8° off', { size: 34, color: 'danger' }).show(off + 0.6);
    s.text('Bearings', { x: 960, y: 150, size: 72, font: 'jost' }).show(s.said('use bearings'));
    const one = s.said('one exact angle');
    s.path(arcD(H, 120, 0, 45), { color: 'brass', width: 6 }).draw(one, 0.6);
    label(s, arcMid(H, 175, 0, 45), '045°', { color: 'brassDeep' }).show(one + 0.5);
  },

  // Scene 2: The bearing of B from A
  (s) => {
    const A = [640, 760];
    const B = at(A, 440, 65);
    s.text('The bearing of B from A', { x: 960, y: 150, size: 56, font: 'jost' }).show(0, 0.4);
    s.dot(A[0], A[1], { r: 11 }).show(0, 0.4);
    label(s, [A[0] - 40, A[1] + 40], 'A', { size: 48, font: 'inter' }).show(0, 0.4);
    s.dot(B[0], B[1], { r: 11 }).show(0, 0.4);
    label(s, at(B, 50, 65), 'B', { size: 48, font: 'inter' }).show(0, 0.4);
    showNorth(s, A, 400, s.said('draw a north line at A'));
    s.path(arcD(A, 130, 0, 65), { color: 'brass', width: 6 }).draw(s.said('turn clockwise'), 1);
    ray(s, A, 65, 440).draw(s.said('until you face B'), 0.6);
    const rules = ['1. Start at north', '2. Turn clockwise', '3. Use three figures'];
    const ruleAt = [s.said('First, draw'), s.said('Second, turn'), s.said('three figures')];
    rules.forEach((r, i) =>
      s.text(r, { x: 1180, y: 360 + 80 * i, size: 40, anchor: 'left' }).show(ruleAt[i]),
    );
    label(s, arcMid(A, 190, 0, 65), '065°', { color: 'brassDeep', size: 48 }).show(
      s.said('the bearing is zero six five'),
    );
    s.math('8^\\circ \\to 008^\\circ', { x: 1340, y: 660, size: 52 }).show(
      s.said('zero zero eight'),
    );
    s.math('\\text{north} \\to 000^\\circ', { x: 1340, y: 740, size: 52 }).show(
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
      S: s.said('South is'),
      W: s.said('West is'),
      NE: s.said('North-east is'),
      SE: s.said('South-east is'),
      SW: s.said('South-west is'),
      NW: s.said('north-west is'),
    };
    const half = s.said('The points in between');
    s.dot(O[0], O[1], { r: 11 }).show(0, 0.4);
    north(s, O, R).show(0, 0.4);
    pts.forEach(([name, b]) => {
      const main = b % 90 === 0;
      if (b > 0)
        ray(s, O, b, R, { color: main ? 'ink' : 'muted', width: main ? 5 : 4 }).draw(
          main ? cue[name] : half,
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
  },

  // Scene 4: Bearings over 180 degrees
  (s) => {
    const P = [620, 560];
    const Q = [1300, 420];
    [P, Q].forEach((p) => {
      s.dot(p[0], p[1], { r: 11 }).show(0, 0.4);
      showNorth(s, p, 260, 0, false);
    });
    const sixty = s.said('This line is sixty degrees');
    ray(s, P, 300, 340).draw(sixty, 0.6);
    s.path(arcD(P, 90, 300, 360), { color: 'skyDeep', width: 6 }).draw(sixty + 0.6, 0.5);
    label(s, arcMid(P, 140, 300, 360), '60°', { color: 'skyDeep' }).show(sixty + 0.9);
    s.path(arcD(P, 60, 0, 300), { color: 'brass', width: 5 }).draw(
      s.said('Clockwise, the turn'),
      1.2,
    );
    const diff = s.math(['360^\\circ - 60^\\circ', '= 300^\\circ'], { x: 620, y: 740, size: 52 });
    diff.part(0).show(s.said('Three hundred and sixty minus sixty'));
    const three = s.said('sixty is three hundred');
    diff.part(1).show(three);
    label(s, arcMid(P, 105, 0, 300), '300°', { size: 36, color: 'brassDeep' }).show(three);
    const sum = s.math(['180^\\circ + 30^\\circ', '= 210^\\circ'], { x: 1620, y: 560, size: 52 });
    sum.part(0).show(s.said('think one hundred and eighty plus thirty'));
    sum.part(1).show(s.said('think one hundred and eighty plus thirty') + 1.5);
    s.line(Q[0], Q[1], Q[0], Q[1] + 330, { color: 'muted', width: 3, dash: '12 10' }).draw(
      s.said('Carry the north line down'),
      0.6,
    );
    const past = s.said('thirty degrees clockwise past south');
    ray(s, Q, 210, 340).draw(past, 0.6);
    s.path(arcD(Q, 130, 180, 210), { color: 'skyDeep', width: 6 }).draw(past + 0.5, 0.5);
    label(s, arcMid(Q, 180, 180, 210), '30°', { color: 'skyDeep' }).show(past + 0.8);
    s.text('between 180° and 270°', { x: 1620, y: 640, size: 32, color: 'muted' }).show(
      s.said('points south-west'),
    );
  },

  // Scene 5: Back bearings
  (s) => {
    const A = [520, 700];
    const B = at(A, 680, 70);
    s.line(A[0], A[1], B[0], B[1], { color: 'ink', width: 5 }).show(0, 0.4);
    [A, B].forEach((p) => s.dot(p[0], p[1], { r: 11 }).show(0, 0.4));
    label(s, [A[0] - 40, A[1] + 40], 'A', { size: 48, font: 'inter' }).show(0, 0.4);
    label(s, at(B, 56, 120), 'B', { size: 48, font: 'inter' }).show(0, 0.4);
    showNorth(s, A, 340, 0, false);
    s.path(arcD(A, 110, 0, 70), { color: 'brass', width: 6 }).show(0, 0.4);
    label(s, arcMid(A, 165, 0, 70), '070°', { color: 'brassDeep' }).show(0, 0.4);
    showNorth(s, B, 260, s.said('Draw a north line at B'));
    s.path(arcD(B, 80, 0, 250), { color: 'brass', width: 6 }).draw(s.said('half a turn'), 1.2);
    const sum = s.said('is two hundred and fifty');
    s.math('070^\\circ + 180^\\circ = 250^\\circ', { x: 1600, y: 420, size: 48 }).show(sum);
    label(s, arcMid(B, 125, 0, 250), '250°', { color: 'brassDeep' }).show(sum);
    s.text('less than 180°: add 180°', { x: 1600, y: 560, size: 36 }).show(
      s.said('add one hundred and eighty'),
    );
    s.text('more than 180°: subtract 180°', { x: 1600, y: 630, size: 36 }).show(
      s.said('subtract one hundred and eighty'),
    );
    s.math('290^\\circ - 180^\\circ = 110^\\circ', { x: 1600, y: 720, size: 48 }).show(
      s.said('is one hundred and ten'),
    );
  },

  // Scene 6: Parallel north lines
  (s) => {
    const A = [520, 700];
    const B = at(A, 680, 70);
    s.line(A[0], A[1], B[0], B[1], { color: 'ink', width: 5 }).show(0, 0.4);
    [A, B].forEach((p) => s.dot(p[0], p[1], { r: 11 }).show(0, 0.4));
    label(s, [A[0] - 40, A[1] + 40], 'A', { size: 48, font: 'inter' }).show(0, 0.4);
    label(s, at(B, 56, 120), 'B', { size: 48, font: 'inter' }).show(0, 0.4);
    showNorth(s, A, 340, 0, false);
    showNorth(s, B, 260, 0, false);
    s.path(arcD(A, 110, 0, 70), { color: 'brass', width: 6 }).show(0, 0.4);
    label(s, arcMid(A, 160, 0, 70), '70°', { color: 'brassDeep' }).show(0, 0.4);
    const par = s.said('they are parallel');
    [A, B].forEach((p) =>
      s
        .path(
          `M ${xy([p[0] - 14, p[1] - 180])} L ${xy([p[0], p[1] - 196])} L ${xy([p[0] + 14, p[1] - 180])}`,
          {
            color: 'muted',
            width: 4,
          },
        )
        .show(par, 0.4),
    );
    s.path(arcD(B, 90, 250, 360), { color: 'skyDeep', width: 6 }).draw(
      s.said('the angle at B are co-interior'),
      0.6,
    );
    label(s, arcMid(B, 140, 250, 360), '110°', { color: 'skyDeep' }).show(
      s.said('is one hundred and ten degrees'),
    );
    s.math('70^\\circ + 110^\\circ = 180^\\circ', { x: 1600, y: 360, size: 48 }).show(
      s.said('add up to one hundred and eighty'),
    );
    s.math('360^\\circ - 110^\\circ = 250^\\circ', { x: 1600, y: 440, size: 48 }).show(
      s.said('That is two hundred and fifty again'),
    );
    s.line(B[0], B[1], B[0], B[1] + 300, { color: 'muted', width: 3, dash: '12 10' }).draw(
      s.said('down to point south'),
      0.6,
    );
    const eq = s.said('equal to the angle at A');
    s.path(arcD(B, 120, 180, 250), { color: 'brassDeep', width: 6 }).draw(eq - 1, 0.6);
    label(s, arcMid(B, 170, 180, 250), '70°', { color: 'brassDeep' }).show(eq);
    s.math('180^\\circ + 70^\\circ = 250^\\circ', { x: 1600, y: 560, size: 48 }).show(
      s.said('one hundred and eighty plus seventy'),
    );
  },

  // Scene 7: A journey with two legs
  (s) => {
    const H = [600, 740];
    const B = at(H, 520, 35);
    const C = at(B, 440, 110);
    s.dot(H[0], H[1], { r: 11 }).show(0, 0.4);
    label(s, [H[0] - 40, H[1] + 40], 'H', { size: 48, font: 'inter' }).show(0, 0.4);
    showNorth(s, H, 300, 0, false);
    const leg1 = s.said('on a bearing of zero three five');
    s.arrow(`M ${xy(H)} L ${xy(B)}`, { color: 'ink', width: 5, head: 22 }).draw(leg1, 0.8);
    s.dot(B[0], B[1], { r: 11 }).show(leg1 + 0.8);
    label(s, at(B, 56, 290), 'B', { size: 48, font: 'inter' }).show(leg1 + 0.8);
    s.path(arcD(H, 100, 0, 35), { color: 'brass', width: 6 }).draw(leg1 + 0.4, 0.5);
    label(s, arcMid(H, 160, 0, 35), '035°', { color: 'brassDeep' }).show(leg1 + 0.8);
    showNorth(s, B, 230, leg1 + 1);
    const leg2 = s.said('on a bearing of one one zero');
    s.arrow(`M ${xy(B)} L ${xy(C)}`, { color: 'ink', width: 5, head: 22 }).draw(leg2, 0.8);
    s.dot(C[0], C[1], { r: 11 }).show(leg2 + 0.8);
    label(s, at(C, 56, 110), 'C', { size: 48, font: 'inter' }).show(leg2 + 0.8);
    s.path(arcD(B, 90, 0, 110), { color: 'brass', width: 6 }).draw(leg2 + 0.4, 0.5);
    label(s, arcMid(B, 140, 0, 110), '110°', { color: 'brassDeep' }).show(leg2 + 0.8);
    s.math('35^\\circ + 180^\\circ = 215^\\circ', { x: 1620, y: 300, size: 46 }).show(
      s.said('is two hundred and fifteen'),
    );
    s.path(arcD(B, 60, 110, 215), { color: 'skyDeep', width: 6 }).draw(
      s.said('is the difference'),
      0.6,
    );
    const ans = s.said('is one hundred and five degrees');
    s.math('215^\\circ - 110^\\circ = 105^\\circ', { x: 1620, y: 380, size: 46 }).show(ans);
    label(s, arcMid(B, 110, 110, 215), '105°', { color: 'skyDeep', size: 36 }).show(ans);
    s.math('110^\\circ - 35^\\circ = 75^\\circ', {
      x: 1620,
      y: 520,
      size: 46,
      color: 'danger',
    }).show(s.said('is seventy-five'));
    s.text('the turn, not angle HBC', { x: 1620, y: 590, size: 34, color: 'danger' }).show(
      s.said('how far the ferry turns'),
    );
  },

  // Scene 8: Mistakes and summary
  (s) => {
    s.text('Bearings: summary', { x: 960, y: 150, size: 60, font: 'jost' }).show(0, 0.4);
    const lines = [
      ['starts at north', 'Clockwise from north'],
      ['three figures', 'Three figures: 045°, 008°'],
      ['the word from', 'Stand at the point after “from”'],
      ['the smaller angle', 'Big bearings: 360° − a or 180° + a'],
      ['The way back', 'Back bearing: ± 180°'],
      ['North lines are parallel', 'Parallel north lines: angle facts'],
    ];
    lines.forEach(([cue, t], i) =>
      s.text(t, { x: 960, y: 250 + 76 * i, size: 40 }).show(s.said(cue)),
    );
    s.text('anticlockwise ✗', { x: 700, y: 740, size: 40, color: 'danger' }).show(
      s.said('Measuring anticlockwise'),
    );
    s.text('250° + 180° = 430° ✗', { x: 1180, y: 740, size: 40, color: 'danger' }).show(
      s.said('already more than'),
    );
  },
]);
