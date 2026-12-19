/* Scenes for the "Perimeter" pilot (not a lesson: kept outside content/, never published).
 * One function per scene of script.md. Every step is timed by the words that say it (s.said).
 * Shapes are drawn side by side; a walker travels round each edge while a total counts up.
 * All lengths are drawn to scale: the pixels per metre of each scene are named beside it. */
/* global lessonVideo */

// A small figure standing with its feet at (x, y); it moves as one group.
function walker(s, x, y, color = 'ink') {
  const g = s.group({ ox: x, oy: y });
  const o = { parent: g, color, width: 6 };
  s.dot(x, y - 82, { parent: g, color, r: 16 });
  s.line(x, y - 64, x, y - 30, o);
  s.line(x - 20, y - 52, x + 20, y - 52, o);
  s.line(x, y - 30, x - 16, y - 4, o);
  s.line(x, y - 30, x + 16, y - 4, o);
  return g;
}

// A little ant: three dots in a row, centred on (x, y).
function ant(s, x, y) {
  const g = s.group({ ox: x, oy: y });
  s.dot(x - 22, y, { parent: g, color: 'ink', r: 8 });
  s.dot(x - 6, y, { parent: g, color: 'ink', r: 10 });
  s.dot(x + 16, y, { parent: g, color: 'ink', r: 14 });
  return g;
}

// The walker `w` goes round `pts` (a closed list of corners), side i starting at steps[i].t and
// lasting steps[i].dur. Each side turns `trail` as it is walked.
function tour(s, w, pts, steps, trail = 'brass', width = 8) {
  return steps.map(({ t, dur }, i) => {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    w.move(t, { x: b.x, y: b.y }, dur, 'linear');
    return s.line(a.x, a.y, b.x, b.y, { color: trail, width }).draw(t, dur, 'linear');
  });
}

// A running total: the sum of the sides walked so far, counting up as the walker moves.
function total(s, lens, steps, o) {
  return s.live(
    (now) => {
      const v = lens.reduce((sum, len, i) => {
        return sum + len * s.prog(now, steps[i].t, steps[i].dur, 'linear');
      }, 0);
      return `${o.prefix}${Math.round(v)} ${o.unit}`;
    },
    { font: 'jost', size: 44, ...o },
  );
}

// Times for a spoken list such as "Ten, plus four, plus six": each item by the words from it to
// the end of the list, which are unique in the scene.
const listTimes = (s, words) => words.map((_, i) => s.said(words.slice(i).join(', ')));

const poly = (pts) => `M ${pts.map((p) => `${p.x} ${p.y}`).join(' L ')} Z`;
const sides = (s, pts, t, step, o = {}) =>
  pts.map((a, i) => {
    const b = pts[(i + 1) % pts.length];
    return s.line(a.x, a.y, b.x, b.y, { color: 'ink', width: 4, ...o }).draw(t + i * step, step);
  });
const grass = (s, pts, t) =>
  s.path(poly(pts), { fill: 'successSoft', stroke: null, layer: 'under' }).show(t, 0.6);
const label = (s, words, x, y, t, o = {}) =>
  s.text(words, { x, y, font: 'jost', size: 40, ...o }).show(t);

lessonVideo([
  // Scene 1: Hook. The pitch, 16 px a metre: 50 m is 800 px, 30 m is 480 px.
  (s) => {
    const P = [
      { x: 560, y: 740 },
      { x: 1360, y: 740 },
      { x: 1360, y: 260 },
      { x: 560, y: 260 },
    ];
    const tMeet = s.said('This is Youssef');
    const you = walker(s, 560, 740).show(tMeet);
    const name = label(s, 'Youssef', 530, 700, tMeet, { size: 34, anchor: 'right' });
    const tPitch = s.said('round the pitch');
    sides(s, P, tPitch, 0.5, { color: 'success' });
    grass(s, P, tPitch + 1.6);
    s.line(960, 260, 960, 740, { color: 'success', width: 2 }).draw(tPitch + 2.2, 0.6);
    s.circle(960, 500, 80, { color: 'success', width: 2 }).draw(tPitch + 2.5, 0.8);
    label(s, '50 m', 960, 800, s.said('fifty metres long'));
    label(s, '30 m', 1395, 500, s.said('thirty metres wide'), { anchor: 'left' });
    const tFlag = s.said('the corner flag');
    s.line(560, 740, 560, 680, { color: 'ink', width: 3 }).draw(tFlag, 0.4);
    s.path('M 560 680 L 600 692 L 560 704 Z', { fill: 'brass', stroke: null }).show(tFlag + 0.4);
    name.hide(s.said('off he goes'));
    const words = ['Along the bottom', 'Up the side', 'Along the top', 'back down to the flag'];
    tour(
      s,
      you,
      P,
      words.map((w, i) => ({ t: s.said(w), dur: i % 2 ? 1.5 : 2 })),
    );
    label(s, '? m', 1620, 500, s.said('How far did he run'), { size: 110, color: 'brassDeep' });
    const tWord = s.said('Perimeter.');
    s.text('Perimeter', { x: 960, y: 130, font: 'jost', size: 64 }).show(tWord);
    s.line(820, 185, 1100, 185, { color: 'brass', width: 3 }).draw(tWord + 0.3, 0.6);
  },

  // Scene 2: The idea. A 3-4-5 flower bed, 120 px a metre: 360, 480 and 600 px.
  (s) => {
    s.text('Perimeter: the distance all the way round', { x: 960, y: 130, size: 40 }).show(
      s.said('Perimeter is the distance'),
    );
    const C = { x: 640, y: 360 };
    const A = { x: 640, y: 720 };
    const B = { x: 1120, y: 720 };
    grass(s, [C, A, B], s.said('The flower bed is a triangle'));
    const side = (p, q, t) => s.line(p.x, p.y, q.x, q.y, { width: 4 }).draw(t, 1);
    const t3 = s.said('This side is three');
    side(C, A, t3);
    label(s, '3 m', 600, 540, t3 + 0.6, { anchor: 'right' });
    s.path('M 640 690 L 670 690 L 670 720', { width: 2 }).draw(t3 + 0.4, 0.4);
    const t4 = s.said('This side is four');
    side(A, B, t4);
    label(s, '4 m', 880, 770, t4 + 0.6);
    const t5 = s.said('this long side is five');
    side(B, C, t5);
    label(s, '5 m', 925, 500, t5 + 0.8, { anchor: 'left' });
    const bug = ant(s, C.x, C.y).show(s.said('The ant starts'));
    const steps = [
      { t: s.said('It walks down three'), dur: 2.2 },
      { t: s.said('Then four more'), dur: 2.6 },
      { t: s.said('Then five more'), dur: 3 },
    ];
    tour(s, bug, [C, A, B], steps);
    total(s, [3, 4, 5], steps, { x: 1500, y: 360, prefix: 'Walked: ', unit: 'm' }).show(steps[0].t);
    const first = s.math(['3', '+ 4', '= 7'], { x: 1500, y: 470, size: 52 });
    first.part(0).show(steps[0].t);
    first.part(1).show(steps[1].t);
    first.part(2).show(s.said('makes seven'));
    const second = s.math(['7 + 5', '= 12 \\text{ m}'], { x: 1500, y: 560, size: 52 });
    second.part(0).show(steps[2].t);
    second.part(1).show(s.said('makes twelve'));
    s.ringAround(second.part(1), { color: 'success', pad: 8 }).draw(
      s.said('flower bed is twelve'),
      0.6,
    );
    s.text('Always a unit: m, cm, km', { x: 960, y: 880, size: 36, color: 'skyDeep' }).show(
      s.said('always has a unit'),
    );
  },

  // Scene 3: Counting on a grid. Squares of 1 cm drawn 90 px wide; origin (600, 740).
  (s) => {
    const U = 110;
    const at = (u, v) => ({ x: 560 + U * u, y: 780 - U * v });
    for (let u = 0; u <= 5; u++)
      s.line(at(u, 0).x, at(0, 0).y, at(u, 0).x, at(0, 4).y, { color: 'line', width: 2 }).show(0);
    for (let v = 0; v <= 4; v++)
      s.line(at(0, 0).x, at(0, v).y, at(5, 0).x, at(0, v).y, { color: 'line', width: 2 }).show(0);
    const L = [at(0, 0), at(4, 0), at(4, 1), at(2, 1), at(2, 3), at(0, 3)];
    const tShape = s.said('a shape on squared paper');
    s.path(poly(L), { fill: 'tile', stroke: null, layer: 'under' }).show(tShape, 0.6);
    sides(s, L, tShape + 0.4, 0.35);
    const tUnit = s.said('one centimetre wide');
    s.rect(1465, 225, 110, 110, { fill: 'tile', color: 'ink', width: 3 }).show(tUnit);
    label(s, '1 cm', 1520, 380, tUnit + 0.3, { size: 34 });
    const dot = s.dot(L[0].x, L[0].y, { color: 'skyDeep', r: 14 }).show(s.said("Let's walk round"));
    const lens = [4, 1, 2, 2, 2, 3];
    const words = [
      'Along the bottom',
      'Up one',
      'Back two',
      'Up two more',
      'Along the top',
      'down three',
    ];
    const steps = words.map((w, i) => ({ t: s.said(w), dur: lens[i] * 0.55 }));
    tour(s, dot, L, steps, 'brass', 6);
    const numbers = [];
    steps.forEach(({ t, dur }, i) => {
      const a = L[i];
      const b = L[(i + 1) % L.length];
      const len = lens[i];
      const dx = (b.x - a.x) / len;
      const dy = (b.y - a.y) / len;
      // Outward from the shape, except on the two sides of the inside corner, where the numbers
      // go just inside so that 7 and 8 do not meet.
      const side = i === 2 || i === 3 ? -1 : 1;
      const nx = (side * -dy) / U;
      const ny = (side * dx) / U;
      for (let k = 0; k < len; k++) {
        const x = a.x + dx * (k + 0.5) + nx * 36;
        const y = a.y + dy * (k + 0.5) + ny * 36;
        numbers.push(
          label(s, String(numbers.length + 1), x, y, t + ((k + 0.5) * dur) / len, {
            size: 28,
            color: 'brassDeep',
          }),
        );
      }
    });
    const add = ['Four', 'plus one', 'plus two', 'plus two', 'plus two', 'plus three'];
    const sum = s.math(['4', '+ 1', '+ 2', '+ 2', '+ 2', '+ 3', '= 14 \\text{ cm}'], {
      x: 1500,
      y: 580,
      size: 48,
    });
    listTimes(s, add).forEach((t, i) => sum.part(i).show(t));
    sum.part(6).show(s.said('That is fourteen'));
    s.circle(615, 725, 76, { color: 'brass', width: 3 }).draw(s.said('A corner square'), 0.6);
    const tTwice = s.said('touch the edge twice');
    numbers[0].pulse(tTwice, 1.4);
    numbers[13].pulse(tTwice + 0.4, 1.4);
    s.text('We count edges, not squares', { x: 960, y: 880, size: 36, color: 'skyDeep' }).show(
      s.said('We count edges'),
    );
  },

  // Scene 4: A rectangle, side by side. The pitch at 12 px a metre: 600 by 360 px.
  (s) => {
    const P = [
      { x: 300, y: 660 },
      { x: 900, y: 660 },
      { x: 900, y: 300 },
      { x: 300, y: 300 },
    ];
    grass(s, P, 0);
    sides(s, P, 0, 0.3, { color: 'success' });
    const lb = { size: 36 };
    const bottom = label(s, '50 m', 600, 705, 0, lb);
    const right = label(s, '30 m', 925, 480, 0, { ...lb, anchor: 'left' });
    const you = walker(s, 300, 660).show(0);
    const words = [
      'Along the bottom, fifty',
      'Up the side, thirty',
      'Along the top, fifty',
      'Down the side, thirty',
    ];
    const steps = words.map((w, i) => ({ t: s.said(w), dur: i % 2 ? 1.6 : 2.2 }));
    tour(s, you, P, steps);
    const top = label(s, '50 m', 600, 340, steps[2].t + 1, lb);
    const left = label(s, '30 m', 280, 480, steps[3].t + 0.8, { ...lb, anchor: 'right' });
    total(s, [50, 30, 50, 30], steps, { x: 1430, y: 230, prefix: 'Total: ', unit: 'm' }).show(
      s.said('keep a running total'),
    );
    const X = 1430;
    s.math('50', { x: X, y: 330, size: 48 }).show(s.said('The total is fifty'));
    const rows = [
      ['50 + 30', '= 80', 'Fifty plus thirty', 'is eighty', 410],
      ['80 + 50', '= 130', 'Eighty plus fifty', 'is one hundred and thirty', 490],
      ['130 + 30', '= 160', 'One hundred and thirty plus', 'is one hundred and sixty', 570],
    ].map(([sumTex, ans, w1, w2, y]) => {
      const m = s.math([sumTex, ans], { x: X, y, size: 48 });
      m.part(0).show(s.said(w1));
      m.part(1).show(s.said(w2));
      return m;
    });
    s.ringAround(rows[2].part(1), { color: 'success' }).draw(s.said('Youssef ran'), 0.6);
    const tLong = s.said('two long sides');
    [0, 2].forEach((i) => {
      const a = P[i];
      const b = P[(i + 1) % 4];
      s.line(a.x, a.y, b.x, b.y, { color: 'skyDeep', width: 10 }).draw(tLong + i * 0.3, 0.8);
    });
    [bottom, top].forEach((it) => it.color(tLong + 0.6, 'skyDeep'));
    const tShort = s.said('two short sides');
    [1, 3].forEach((i) => {
      const a = P[i];
      const b = P[(i + 1) % 4];
      s.line(a.x, a.y, b.x, b.y, { color: 'brassDeep', width: 10 }).draw(tShort + i * 0.2, 0.8);
    });
    [right, left].forEach((it) => it.color(tShort + 0.6, 'brassDeep'));
    you.hide(tLong, 0.3);
    const f = s.math(
      ['2 \\times (\\skyDeep{50} + \\brassDeep{30})', '= 2 \\times 80', '= 160 \\text{ m}'],
      { x: 960, y: 800, size: 52 },
    );
    f.part(0).show(s.said('add one long side'));
    f.part(1).show(s.said('Two times eighty'));
    f.part(2).show(s.said('is one hundred and sixty', 2));
    const rule = s.text('Perimeter = 2 × (length + width)', {
      x: 960,
      y: 920,
      font: 'jost',
      size: 44,
    });
    rule.show(s.said('For a rectangle'));
    s.boxAround(rule, { pad: 18 }).draw(s.said('For a rectangle') + 0.5, 0.8);
  },

  // Scene 5: Do it with me: missing sides. The L-shaped garden at 50 px a metre, corner (560, 760).
  (s) => {
    const m = (u, v) => ({ x: 560 + 50 * u, y: 760 - 50 * v });
    const G = [m(0, 0), m(10, 0), m(10, 4), m(6, 4), m(6, 8), m(0, 8)];
    const tGarden = s.said('an L-shaped garden');
    grass(s, G, tGarden + 1.8);
    sides(s, G, tGarden, 0.35);
    label(s, '10 m', 810, 800, s.said('The bottom is ten'));
    label(s, '8 m', 525, 560, s.said('The left side is eight'), { anchor: 'right' });
    label(s, '6 m', 710, 400, s.said('The top is six'));
    label(s, '4 m', 1095, 660, s.said('The short side on the right is four'), { anchor: 'left' });
    const tNo = s.said('Two sides have no label');
    const q1 = label(s, '?', 960, 600, tNo, { color: 'danger', size: 48 });
    const q2 = label(s, '?', 900, 460, tNo + 0.4, { color: 'danger', size: 48, anchor: 'left' });
    const over = (i, color, t) => {
      const a = G[i];
      const b = G[(i + 1) % G.length];
      return s.line(a.x, a.y, b.x, b.y, { color, width: 10 }).draw(t, 0.8);
    };
    const marks = [
      over(0, 'brass', s.said('Look at the bottom')),
      over(4, 'skyDeep', s.said('The top is only six')),
      over(2, 'danger', s.said('the missing step across')),
    ];
    const w1 = s.math(['10 - 6', '= 4 \\text{ m}'], { x: 1480, y: 300, size: 52 });
    w1.part(0).show(s.said('ten minus six'));
    const tFour = s.said('It is four metres');
    w1.part(1).show(tFour);
    q1.hide(tFour, 0.3);
    label(s, '4 m', 960, 600, tFour + 0.3, { color: 'success' });
    marks.forEach((it) => it.hide(s.said('Now look at the left side') - 0.2, 0.3));
    const marks2 = [
      over(5, 'brass', s.said('Now look at the left side')),
      over(1, 'skyDeep', s.said('The short side on the right is four', 2)),
      over(3, 'danger', s.said('the missing side going up')),
    ];
    const w2 = s.math(['8 - 4', '= 4 \\text{ m}'], { x: 1480, y: 380, size: 52 });
    w2.part(0).show(s.said('eight minus four'));
    const tToo = s.said('four metres too');
    w2.part(1).show(tToo);
    q2.hide(tToo, 0.3);
    label(s, '4 m', 900, 460, tToo + 0.3, { color: 'success', anchor: 'left' });
    const tRound = s.said('walk all the way round');
    marks2.forEach((it) => it.hide(tRound, 0.3));
    const you = walker(s, G[0].x, G[0].y).show(tRound);
    const words = ['Ten', 'plus four', 'plus four', 'plus four', 'plus six', 'plus eight'];
    const steps = listTimes(s, words).map((t) => ({ t, dur: 1.1 }));
    tour(s, you, G, steps);
    total(s, [10, 4, 4, 4, 6, 8], steps, { x: 1480, y: 520, prefix: 'Total: ', unit: 'm' }).show(
      tRound,
    );
    const sum = s.math(['10', '+ 4', '+ 4', '+ 4', '+ 6', '+ 8', '= 36 \\text{ m}'], {
      x: 1480,
      y: 620,
      size: 44,
    });
    steps.forEach(({ t }, i) => sum.part(i).show(t));
    sum.part(6).show(s.said('That is thirty-six'));
    s.ringAround(sum.part(6), { color: 'success' }).draw(s.said('That is thirty-six') + 0.6, 0.6);
  },

  // Scene 6: Two common mistakes. Left: the garden at 30 px a metre. Right: 6 cm by 4 cm at 60 px a cm.
  (s) => {
    s.text('Two common mistakes', { x: 960, y: 120, font: 'jost', size: 48 }).show(0);
    const m = (u, v) => ({ x: 300 + 30 * u, y: 620 - 30 * v });
    const G = [m(0, 0), m(10, 0), m(10, 4), m(6, 4), m(6, 8), m(0, 8)];
    grass(s, G, 0);
    sides(s, G, 0, 0.1);
    const small = { size: 28 };
    label(s, '10 m', 450, 650, 0, small);
    label(s, '8 m', 285, 500, 0, { ...small, anchor: 'right' });
    label(s, '6 m', 390, 405, 0, small);
    label(s, '4 m', 615, 560, 0, { ...small, anchor: 'left' });
    const omar = s.math(['10', '+ 8', '+ 6', '+ 4', '= 28 \\text{ m}'], {
      x: 450,
      y: 705,
      size: 44,
    });
    listTimes(s, ['Ten', 'plus eight', 'plus six', 'plus four']).forEach((t, i) =>
      omar.part(i).show(t),
    );
    omar.part(4).show(s.said('He got twenty-eight'));
    const tOut = s.said('He left out');
    [2, 3].forEach((i) => {
      const a = G[i];
      const b = G[(i + 1) % G.length];
      s.line(a.x, a.y, b.x, b.y, { color: 'danger', width: 9 }).draw(tOut + (i - 2) * 0.4, 0.6);
    });
    s.line(280, 705, 620, 705, {
      color: 'danger',
      width: 4,
      allow: 'a line through the wrong sum',
    }).draw(tOut + 1, 0.5);
    s.text('Count every side: 36 m', { x: 450, y: 762, size: 30, color: 'success' }).show(
      s.said('count every side'),
    );
    // Right: perimeter and area on the same rectangle.
    const R = { x: 1080, y: 300, w: 360, h: 240 };
    const tRect = s.said('Here is a rectangle');
    for (let u = 1; u < 6; u++)
      s.line(R.x + 60 * u, R.y, R.x + 60 * u, R.y + R.h, { color: 'line', width: 2 }).show(tRect);
    for (let v = 1; v < 4; v++)
      s.line(R.x, R.y + 60 * v, R.x + R.w, R.y + 60 * v, { color: 'line', width: 2 }).show(tRect);
    const corners = [
      { x: R.x, y: R.y + R.h },
      { x: R.x + R.w, y: R.y + R.h },
      { x: R.x + R.w, y: R.y },
      { x: R.x, y: R.y },
    ];
    sides(s, corners, tRect, 0.3);
    label(s, '6 cm', 1260, 265, tRect + 0.6, small);
    label(s, '4 cm', 1460, 420, tRect + 0.9, { ...small, anchor: 'left' });
    sides(s, corners, s.said('round the edge'), 0.6, { color: 'brass', width: 10 });
    const p = s.math(['\\text{Perimeter} = 6 + 4 + 6 + 4', '= 20 \\text{ cm}'], {
      x: 1260,
      y: 610,
      size: 40,
    });
    p.part(0).show(s.said('Six plus four plus six'));
    p.part(1).show(s.said('is twenty centimetres'));
    const tSq = s.said('Count the squares');
    for (let k = 0; k < 24; k++) {
      const x = R.x + 60 * (k % 6);
      const y = R.y + 60 * Math.floor(k / 6);
      const t = tSq + k * 0.12;
      s.rect(x + 3, y + 3, 54, 54, { fill: 'tile', stroke: null, layer: 'under' }).show(t, 0.15);
      label(s, String(k + 1), x + 30, y + 30, t, { size: 26, color: 'skyDeep' });
    }
    s.math('\\text{Area} = 24 \\text{ cm}^2', { x: 1260, y: 680, size: 40 }).show(
      s.said('area is twenty-four square'),
    );
    s.text('Perimeter: the fence', { x: 1240, y: 750, size: 32, color: 'brassDeep' }).show(
      s.said('Perimeter is the fence'),
    );
    s.text('Area: the carpet', { x: 1240, y: 805, size: 32, color: 'skyDeep' }).show(
      s.said('Area is the carpet'),
    );
  },

  // Scene 7: Your turn. The garden, 12 m by 7 m, at 50 px a metre: 600 by 350 px.
  (s) => {
    s.text('Your turn', { x: 960, y: 110, font: 'jost', size: 44 }).show(0);
    const P = [
      { x: 660, y: 670 },
      { x: 1260, y: 670 },
      { x: 1260, y: 320 },
      { x: 660, y: 320 },
    ];
    const tGarden = s.said('a rectangular garden');
    sides(s, P, tGarden, 0.4);
    grass(s, P, tGarden + 1.4);
    label(s, '12 m', 960, 715, s.said('twelve metres long'));
    label(s, '7 m', 1285, 495, s.said('seven metres wide'), { anchor: 'left' });
    // The goat: a body, a head, four legs and a horn.
    const goat = s.group({ ox: 900, oy: 520 });
    const gl = { parent: goat, color: 'ink', width: 4 };
    [880, 892, 908, 920].forEach((x) => s.line(x, 530, x, 556, gl));
    s.ellipse(900, 520, 34, 18, { parent: goat, fill: 'surface', color: 'ink', width: 3 });
    s.circle(940, 500, 12, { parent: goat, fill: 'surface', color: 'ink', width: 3 });
    s.line(944, 488, 952, 474, gl);
    goat.show(s.said('keep her goat inside'));
    const ask = label(s, 'Fence: ? m', 960, 220, s.said('How many metres of fence'), { size: 44 });
    const tPause = s.said('Pause the video now');
    const arc = s.compassArc(1560, 300, 40, tPause, 4);
    const pause = s.text('Pause the video', { x: 1560, y: 380, size: 32, color: 'muted' });
    pause.show(tPause);
    const tReady = s.said('Ready?');
    [arc.group, pause].forEach((it) => it.hide(tReady, 0.3));
    const a = s.math(['12 + 7', '= 19'], { x: 1560, y: 470, size: 52 });
    a.part(0).show(s.said('Add the length and the width'));
    a.part(1).show(s.said('is nineteen'));
    const b = s.math(['2 \\times 19', '= 38 \\text{ m}'], { x: 1560, y: 560, size: 52 });
    b.part(0).show(s.said('Then double it'));
    b.part(1).show(s.said('is thirty-eight'));
    const tFence = s.said('thirty-eight metres of fence');
    ask.hide(tFence, 0.3);
    label(s, 'Fence: 38 m', 960, 220, tFence + 0.3, { size: 44, color: 'success' });
    const fence = P.map((p, i) => {
      const q = P[(i + 1) % 4];
      return s.line(p.x, p.y, q.x, q.y, { color: 'brass', width: 9 }).draw(tFence + i * 0.6, 0.6);
    });
    const tHalf = s.said('fenced two sides');
    [fence[2], fence[3]].forEach((it) => it.color(tHalf, 'danger'));
    s.text('only 12 + 7 = 19 m of fence', { x: 1560, y: 660, size: 30, color: 'danger' }).show(
      tHalf,
    );
    goat.move(s.said('The goat walks out'), { x: 560, y: 520 }, 1.8);
  },

  // Scene 8: Summary. A small pitch at 8 px a metre: 400 by 240 px.
  (s) => {
    s.text('Perimeter: summary', { x: 960, y: 120, font: 'jost', size: 48 }).show(0);
    const P = [
      { x: 1380, y: 660 },
      { x: 1780, y: 660 },
      { x: 1780, y: 420 },
      { x: 1380, y: 420 },
    ];
    grass(s, P, 0);
    sides(s, P, 0, 0.2, { color: 'success' });
    [
      ['Perimeter is the distance', 'The distance all the way round a shape'],
      ['Walk round the edge', 'Walk round the edge and add every side'],
      ['Find any missing sides', 'Find any missing sides first'],
      ['For a rectangle', 'Rectangle: 2 × (length + width)'],
      ['Always write the unit', 'Always write the unit: m, cm, km'],
    ].forEach(([w, line], i) => {
      const t = s.said(w);
      const y = 260 + i * 90;
      s.dot(236, y, { color: 'brass', r: 7 }).show(t);
      s.text(line, { x: 260, y, anchor: 'left', size: 36 }).show(t);
    });
    const you = walker(s, 1380, 660).show(s.said('Walk round the edge'));
    const tWalk = s.said('Walk round the edge') + 0.5;
    tour(
      s,
      you,
      P,
      [0, 1, 2, 3].map((i) => ({ t: tWalk + i * 0.9, dur: 0.9 })),
    );
    const tFence = s.said('perimeter is the fence');
    s.text('fence', { x: 1580, y: 710, size: 32, color: 'brassDeep' }).show(tFence);
    const tCarpet = s.said('area is the carpet');
    s.rect(1392, 432, 376, 216, { fill: 'tile', stroke: null, layer: 'under' }).show(tCarpet, 0.6);
    s.text('carpet', { x: 1580, y: 540, size: 32, color: 'skyDeep' }).show(tCarpet);
    s.text('Next time: the area of the pitch', { x: 960, y: 820, size: 36, color: 'muted' }).show(
      s.said('about the area'),
    );
  },
]);
