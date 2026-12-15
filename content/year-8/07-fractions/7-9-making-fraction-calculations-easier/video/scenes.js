/* Scenes for "Making fraction calculations easier" (Year 8, lesson 7.9). One function per scene
 * of script.md; a step that goes with words takes its time from them (s.said), so it appears when
 * the voice says them. Bars, squares and number-line points are placed from their values, so every
 * picture is to scale. Rendered by tooling/lesson-video. */
/* global lessonVideo */

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Making fraction calculations easier', { x: 960, y: 250, font: 'jost', size: 56 }).show(
      0,
    );
    const card = s.group();
    s.box({ parent: card, x: 960, y: 420, w: 760, h: 170, radius: 20, color: 'line', stroke: 2 });
    s.text('One tray of basbousa', { parent: card, x: 960, y: 385, size: 36, color: 'muted' });
    s.math('\\frac{3}{4} \\text{ kg of semolina}', { parent: card, x: 960, y: 455, size: 56 });
    card.show(s.said('Each tray of basbousa'), 0.3);
    s.text('Friday: 17 trays', { x: 740, y: 570, size: 40, color: 'skyDeep' }).show(
      s.said('seventeen trays on Friday'),
    );
    s.text('Saturday: 3 trays', { x: 1180, y: 570, size: 40, color: 'success' }).show(
      s.said('three trays on Saturday'),
    );
    s.math(['\\frac{3}{4} \\times 17 + \\frac{3}{4} \\times 3 =', '?'], {
      x: 960,
      y: 690,
      size: 72,
      colors: [null, 'brassDeep'],
    }).show(s.said('Laila writes'));
    s.text('no calculator', { x: 960, y: 800, size: 36, color: 'muted' }).show(
      s.said('without a calculator'),
    );
  },

  // Scene 2: Reorder and regroup
  (s) => {
    s.math('\\frac{2}{7} + \\frac{3}{5} + \\frac{5}{7}', { x: 960, y: 250, size: 72 }).show(0);
    s.text('commutative law: any order', { x: 960, y: 335, size: 32, color: 'muted' }).show(
      s.said('This is the commutative law'),
    );
    s.text('associative law: any pair first', { x: 960, y: 385, size: 32, color: 'muted' }).show(
      s.said('This is the associative law'),
    );
    // One whole is 600 px: sevenths are 600 / 7 px, fifths 120 px.
    const U = 600;
    const X = 560;
    const bar1 = s.group();
    for (let i = 0; i < 7; i += 1) {
      s.rect(X + (U * i) / 7, 440, U / 7, 80, {
        parent: bar1,
        fill: i < 2 ? 'tile' : 'successSoft',
        color: i < 2 ? 'skyDeep' : 'success',
        width: 2,
      });
    }
    s.rect(X, 440, U, 80, { parent: bar1, width: 4 });
    s.math('\\frac{2}{7}', { parent: bar1, x: X + U / 7, y: 565, size: 44, color: 'skyDeep' });
    s.math('\\frac{5}{7}', {
      parent: bar1,
      x: X + (U * 4.5) / 7,
      y: 565,
      size: 44,
      color: 'success',
    });
    bar1.show(s.said('So add the sevenths first'), 0.4);
    s.math('= 1', { x: 1250, y: 480, size: 56 }).show(s.said('fills one whole bar'));
    const bar2 = s.group();
    s.rect(X, 610, U, 80, { parent: bar2, color: 'line', width: 2, dash: '10 8' });
    for (let i = 0; i < 3; i += 1) {
      s.rect(X + (U * i) / 5, 610, U / 5, 80, {
        parent: bar2,
        fill: 'tile',
        color: 'skyDeep',
        width: 2,
      });
    }
    s.math('\\frac{3}{5}', { parent: bar2, x: 1250, y: 650, size: 48 });
    bar2.show(s.said('That leaves one'), 0.4);
    const ans = s.math(['1 + \\frac{3}{5}', '= 1\\frac{3}{5}'], {
      x: 960,
      y: 775,
      size: 64,
      colors: [null, 'success'],
    });
    ans.part(0).show(s.said('That leaves one'));
    ans.part(1).show(s.said('The answer is one and three fifths'));
  },

  // Scene 3: Reorder a product, keep the signs
  (s) => {
    const a = s.group();
    s.math('\\frac{5}{9} \\times 13 \\times 9', { parent: a, x: 960, y: 250, size: 72 });
    a.show(0);
    s.math('= \\left(\\frac{5}{9} \\times 9\\right) \\times 13', {
      parent: a,
      x: 960,
      y: 380,
      size: 64,
    }).show(s.said('Move the nine'));
    const r = s.math(['= 5 \\times 13', '= 65'], {
      parent: a,
      x: 960,
      y: 510,
      size: 64,
      colors: [null, 'success'],
    });
    r.part(0).show(s.said('Five ninths of nine is five'));
    r.part(1).show(s.said('is sixty-five'));
    const watch = s.said('Watch the signs');
    a.hide(watch - 0.3, 0.4);
    const b = s.math(['\\frac{5}{8}', '- \\frac{1}{3}', '+ \\frac{3}{8}'], {
      x: 960,
      y: 300,
      size: 72,
    });
    b.show(watch);
    s.ringAround(b.part(1), { color: 'brass', pad: 14 }).draw(s.said('the minus belongs'), 0.6);
    s.math('= \\frac{5}{8} + \\frac{3}{8} - \\frac{1}{3}', { x: 960, y: 450, size: 64 }).show(
      s.said('Keep it with that number'),
    );
    const c = s.math(['= 1 - \\frac{1}{3}', '= \\frac{2}{3}'], {
      x: 960,
      y: 600,
      size: 64,
      colors: [null, 'success'],
    });
    c.part(0).show(s.said('Five eighths plus three eighths is one'));
    c.part(1).show(s.said('which is two thirds'));
  },

  // Scene 4: Take out a common factor
  (s) => {
    const all = s.group();
    s.math('\\frac{3}{4} \\times 17 + \\frac{3}{4} \\times 3', {
      parent: all,
      x: 960,
      y: 230,
      size: 64,
    });
    all.show(0);
    const eq = s.math(['= \\frac{3}{4} \\times (17 + 3)', '= \\frac{3}{4} \\times 20'], {
      parent: all,
      x: 960,
      y: 320,
      size: 56,
    });
    eq.part(0).show(s.said('So add the trays first'));
    eq.part(1).show(s.said('Seventeen plus three is twenty'));
    // Twenty unit squares of 80 px; three quarters of each (60 px) shaded from the bottom.
    const S = 80;
    const G = 16;
    const X = 960 - (10 * S + 9 * G) / 2;
    const sq = s.group({ parent: all });
    for (let k = 0; k < 20; k += 1) {
      const x = X + (k % 10) * (S + G);
      const y = 380 + Math.floor(k / 10) * (S + 20);
      const blue = k < 17;
      s.rect(x, y + S / 4, S, (3 * S) / 4, {
        parent: sq,
        fill: blue ? 'tile' : 'successSoft',
        stroke: null,
        layer: 'under',
      });
      // Diagonal hatching inside the shaded three quarters (80 by 60 px), every 20 px.
      const yb = y + S;
      const hs = (3 * S) / 4;
      const starts = [];
      for (let c = 20; c < hs; c += 20) starts.push([x, yb - c]);
      for (let c = 0; c < S; c += 20) starts.push([x + c, yb]);
      starts.forEach(([sx, sy]) => {
        const t = Math.min(x + S - sx, sy - (yb - hs));
        s.line(sx, sy, sx + t, sy - t, {
          parent: sq,
          color: blue ? 'skyDeep' : 'success',
          width: 1.5,
          layer: 'under',
        });
      });
      for (let q = 1; q < 4; q += 1) {
        s.line(x, y + (q * S) / 4, x + S, y + (q * S) / 4, {
          parent: sq,
          color: q === 1 ? (blue ? 'skyDeep' : 'success') : 'line',
          width: q === 1 ? 2 : 1.5,
        });
      }
      s.rect(x, y, S, S, { parent: sq, color: blue ? 'skyDeep' : 'success', width: 3 });
    }
    sq.show(s.said('Each square here is one whole'), 0.5);
    const res = s.math(['20 \\times \\frac{3}{4} =', '15 \\text{ kg}'], {
      parent: all,
      x: 960,
      y: 650,
      size: 64,
      colors: [null, 'success'],
    });
    res.part(0).show(s.said('Twenty lots of three quarters'));
    res.part(1).show(s.said('is fifteen'));
    s.text('distributive law', { parent: all, x: 960, y: 740, size: 40, color: 'muted' }).show(
      s.said('This is the distributive law'),
    );
    const split = s.said('It also helps to split');
    all.hide(split - 0.3, 0.4);
    s.math('12 \\times 2\\frac{5}{6}', { x: 960, y: 300, size: 72 }).show(split);
    s.math('= 12 \\times 2 + 12 \\times \\frac{5}{6}', { x: 960, y: 430, size: 64 }).show(
      s.said('is twelve times two'),
    );
    const t = s.math(['= 24 + 10', '= 34'], {
      x: 960,
      y: 560,
      size: 64,
      colors: [null, 'success'],
    });
    t.part(0).show(s.said('That is twenty-four'));
    t.part(1).show(s.said('which is thirty-four'));
  },

  // Scene 5: Cancel before you multiply
  (s) => {
    s.text('Cancel before you multiply', { x: 960, y: 230, font: 'jost', size: 52 }).show(0);
    const frac = (cx, top, bottom, color) => {
      const g = s.group();
      const n = s.text(top, { parent: g, x: cx, y: 395, font: 'jost', size: 88, color });
      s.line(cx - 70, 460, cx + 70, 460, { parent: g, width: 4, color: color || 'ink' });
      const d = s.text(bottom, { parent: g, x: cx, y: 525, font: 'jost', size: 88, color });
      return { g, n, d };
    };
    const A = frac(700, '14', '15');
    const B = frac(1020, '25', '28');
    A.g.show(0);
    B.g.show(0);
    s.text('×', { x: 860, y: 460, font: 'jost', size: 72, color: 'muted' }).show(0);
    const strike = (item, t, color) => {
      const b = s.bounds(item);
      s.line(b.x - 6, b.y2 - 14, b.x2 + 6, b.y + 14, {
        color,
        width: 5,
        allow: 'strike-through of a cancelled number',
      }).draw(t, 0.4);
    };
    const t1 = s.said('Fourteen and twenty-eight share fourteen');
    strike(A.n, t1, 'skyDeep');
    strike(B.d, t1 + 0.4, 'skyDeep');
    const t1b = s.said('They become one and two');
    s.text('1', { x: 700, y: 300, font: 'jost', size: 60, color: 'skyDeep' }).show(t1b);
    s.text('2', { x: 1020, y: 620, font: 'jost', size: 60, color: 'skyDeep' }).show(t1b + 0.6);
    const t2 = s.said('Twenty-five and fifteen share five');
    strike(B.n, t2, 'brassDeep');
    strike(A.d, t2 + 0.4, 'brassDeep');
    const t2b = s.said('They become five and three');
    s.text('5', { x: 1020, y: 300, font: 'jost', size: 60, color: 'brassDeep' }).show(t2b);
    s.text('3', { x: 700, y: 620, font: 'jost', size: 60, color: 'brassDeep' }).show(t2b + 0.6);
    s.math('1 \\times 5 = 5', { x: 800, y: 730, size: 52 }).show(s.said('one times five is five'));
    s.math('3 \\times 2 = 6', { x: 1120, y: 730, size: 52 }).show(s.said('three times two is six'));
    const ans = s.said('The answer is five sixths');
    s.text('=', { x: 1170, y: 460, font: 'jost', size: 72, color: 'muted' }).show(ans);
    frac(1290, '5', '6', 'success').g.show(ans);
  },

  // Scene 6: Estimate to check
  (s) => {
    const nl = s.numberLine({ x1: 560, x2: 1360, y: 600, min: 0, max: 10, step: 1 });
    nl.group.show(0);
    const top = s.math(['2\\frac{7}{8} \\times 3\\frac{1}{9}', '\\approx 3 \\times 3', '= 9'], {
      x: 960,
      y: 240,
      size: 64,
    });
    top.part(0).show(s.said('Take two and seven eighths'));
    top.part(1).show(s.said('That is about three times three'));
    top.part(2).show(s.said('which is nine'));
    const x9 = nl.xOf(9);
    s.path(`M ${x9} 670 l -14 24 h 28 z`, { fill: 'brass', color: 'brass', width: 2 }).show(
      s.said('which is nine'),
    );
    s.text('estimate', { x: x9, y: 730, size: 32, color: 'brassDeep' }).show(
      s.said('which is nine'),
    );
    const ex = s.math(
      ['= \\frac{23}{8} \\times \\frac{28}{9}', '= \\frac{161}{18}', '= 8\\frac{17}{18}'],
      { x: 960, y: 360, size: 56 },
    );
    ex.part(0).show(s.said('Twenty-three eighths times'));
    ex.part(1).show(s.said('one hundred and sixty-one eighteenths'));
    ex.part(2).show(s.said('That is eight and seventeen eighteenths'));
    const xe = nl.xOf(161 / 18);
    s.dot(xe, 600, { r: 12, color: 'success' }).show(s.said('close to nine'));
    s.text('exact', { x: xe, y: 520, size: 32, color: 'success' }).show(s.said('close to nine'));
    const xw = nl.xOf(6 + 7 / 72);
    const wrongAt = s.said('That gives about six');
    s.dot(xw, 600, { r: 12, color: 'danger' }).show(wrongAt);
    const lab = s.math('\\danger{6\\tfrac{7}{72}}', { x: xw, y: 515, size: 44 });
    lab.show(wrongAt);
    const lb = s.bounds(lab);
    s.cross({ cx: lb.x - 40, cy: lb.cy, w: 36, h: 36 }, s.said('So it must be wrong'), {
      r: 18,
      width: 4,
    });
    s.text('multiplies only the parts', { x: 960, y: 800, size: 32, color: 'danger' }).show(
      s.said('A common mistake'),
    );
  },

  // Scene 7: Harder calculations
  (s) => {
    s.text('Harder calculations', { x: 960, y: 230, size: 40, color: 'muted' }).show(0);
    const a = s.group();
    const q = s.math(
      ['2\\frac{3}{5} \\times', '1\\frac{1}{4}', '- \\frac{3}{5} \\times', '1\\frac{1}{4}'],
      { parent: a, x: 960, y: 330, size: 64 },
    );
    q.show(s.said('Two and three fifths'));
    const both = s.said('One and a quarter is in both parts');
    s.ringAround(q.part(1), { parent: a, color: 'brass', pad: 10 }).draw(both, 0.5);
    s.ringAround(q.part(3), { parent: a, color: 'brass', pad: 10 }).draw(both + 0.3, 0.5);
    s.math('= \\left(2\\frac{3}{5} - \\frac{3}{5}\\right) \\times 1\\frac{1}{4}', {
      parent: a,
      x: 960,
      y: 460,
      size: 60,
    }).show(s.said('so take it out'));
    const r = s.math(['= 2 \\times \\frac{5}{4}', '= 2\\frac{1}{2}'], {
      parent: a,
      x: 960,
      y: 590,
      size: 60,
      colors: [null, 'success'],
    });
    r.part(0).show(s.said('Two times five quarters'));
    r.part(1).show(s.said('is two and a half'));
    const next = s.said('Next');
    a.hide(next - 0.3, 0.4);
    const b = s.group();
    s.math('3\\frac{3}{4} \\div \\frac{5}{8} \\times \\frac{2}{3}', {
      parent: b,
      x: 960,
      y: 330,
      size: 64,
    }).show(next);
    s.math('= \\frac{15}{4} \\times \\frac{8}{5} \\times \\frac{2}{3}', {
      parent: b,
      x: 960,
      y: 460,
      size: 60,
    }).show(s.said('Fifteen quarters'));
    const r2 = s.math(['= 2 \\times 2', '= 4'], {
      parent: b,
      x: 960,
      y: 590,
      size: 60,
      colors: [null, 'success'],
    });
    r2.part(0).show(s.said('Only two times two is left'));
    r2.part(1).show(s.said('so the answer is four'));
    const care = s.said('Be careful');
    b.hide(care - 0.3, 0.4);
    s.math('\\success{(a + b) \\div c = a \\div c + b \\div c}', { x: 960, y: 400, size: 60 }).show(
      s.said('A sum divided by a number can be split'),
    );
    s.math('\\danger{a \\div (b + c) \\ne a \\div b + a \\div c}', {
      x: 960,
      y: 540,
      size: 60,
    }).show(s.said('A number divided by a sum cannot'));
  },

  // Scene 8: Recap and your turn
  (s) => {
    s.text('Recap', { x: 960, y: 230, font: 'jost', size: 64 }).show(0);
    const list = s.group();
    const rows = [
      ['Reorder to make whole numbers', 'Add or multiply in any order'],
      ['Keep each minus sign with its number', 'Keep each minus sign'],
      ['Take out a common factor', 'Take out a common factor'],
      ['Cancel a top with a bottom first', 'Cancel a top with a bottom'],
      ['Estimate to check', 'Estimate to check'],
      ['Say which strategy you chose, and why', 'say which strategy you chose'],
    ];
    rows.forEach(([t, words], i) => {
      const y = 320 + i * 82;
      const at = s.said(words);
      s.text(t, { parent: list, x: 560, y, anchor: 'left', size: 40 }).show(at);
      s.line(560, y + 40, 1360, y + 40, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    list.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 560, w: 1000, h: 220, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: $\\frac{5}{8} \\times 11 + \\frac{5}{8} \\times 5$', {
      parent: card,
      x: 960,
      y: 560,
      font: 'jost',
      size: 56,
    });
    card.show(turn, 0.3);
    const pause = s.group();
    s.line(952, 384, 952, 416, { parent: pause, color: 'muted', width: 5 });
    s.line(968, 384, 968, 416, { parent: pause, color: 'muted', width: 5 });
    const pauseAt = s.said('Pause the video');
    pause.show(pauseAt, 0.3);
    s.compassArc(960, 400, 34, pauseAt, 0.6);
  },
]);
