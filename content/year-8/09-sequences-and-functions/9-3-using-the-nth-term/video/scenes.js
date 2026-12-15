/* Scenes for "Using the nth term" (Year 8, lesson 9.3). One function per scene of script.md; a
 * step that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Every number drawn is computed from its rule. Rendered by tooling/lesson-video. */
/* global lessonVideo */
const title = (s, t) => s.text(t, { x: 960, y: 96, font: 'jost', size: 56 }).show(0, 0.3);
const neg = (v) => (v < 0 ? '-' + -v : String(v));
// A term box (white, ink line) or a d × n box (tile, sky-deep line).
const termBox = (s, v, x, y, o = {}) =>
  s.box({ x, y, w: 110, h: 84, size: 48, label: neg(v), ...o });
const tableBox = (s, v, x, y, o = {}) =>
  termBox(s, v, x, y, { fill: 'tile', color: 'skyDeep', textColor: 'ink', ...o });
// A hop from one box to the next, drawn over the top, with its label.
const hop = (s, x1, x2, y, t, label, color = 'skyDeep') => {
  s.path(`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 50} ${x2} ${y}`, { color, width: 3 }).draw(t, 0.4);
  s.text(label, { x: (x1 + x2) / 2, y: y - 50, size: 32, color, font: 'jost' }).show(t + 0.2);
};
const up = (s, x, y1, y2, t) =>
  s.arrow(`M ${x} ${y1} L ${x} ${y2}`, { color: 'brassDeep', width: 3 }).draw(t, 0.4);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    title(s, 'Seats in the school hall');
    const rows = [7, 11, 15, 19];
    const cues = [
      s.said('Row one has seven seats'),
      s.said('eleven'),
      s.said('fifteen'),
      s.said('nineteen'),
    ];
    rows.forEach((count, r) => {
      if (count !== 7 + 4 * r) throw new Error('rows go up by four');
      const y = 300 + r * 80;
      const g = s.group();
      for (let i = 0; i < count; i += 1) {
        const x = 960 + (i - (count - 1) / 2) * 40;
        s.rect(x - 15, y - 18, 30, 36, {
          parent: g,
          radius: 8,
          color: 'ink',
          width: 2,
          fill: 'surface',
        });
      }
      g.show(cues[r], 0.4);
      s.text(`${count} seats`, { x: 1440, y, size: 34, anchor: 'left', color: 'muted' }).show(
        cues[r],
      );
    });
    s.text('Row 50: ? seats', { x: 960, y: 660, size: 52, font: 'jost' }).show(
      s.said('How many seats are in row fifty?'),
    );
    s.math('+4 \\;\\; +4 \\;\\; +4 \\; \\dots \\; \\text{forty-nine times}', {
      x: 960,
      y: 760,
      size: 44,
      color: 'muted',
    }).show(s.said('That is forty-nine additions'));
    s.text('A rule that jumps straight to any row', {
      x: 960,
      y: 880,
      size: 40,
      color: 'brassDeep',
    }).show(s.said('Today we learn a rule'));
  },

  // Scene 2: From position to term
  (s) => {
    title(s, 'From position to term');
    const xs = [760, 920, 1080, 1240];
    const term = (n) => 4 * n + 3;
    s.text('Position', { x: 640, y: 300, size: 36, anchor: 'right', color: 'muted' }).show(0);
    s.text('Term', { x: 640, y: 460, size: 36, anchor: 'right', color: 'muted' }).show(0);
    xs.forEach((x, i) => termBox(s, i + 1, x, 300, { color: 'line', textColor: 'ink' }).show(0));
    const fours = s.said('go up in fours');
    const at = [
      s.said('Position one gives seven'),
      s.said('Position two gives eleven'),
      fours,
      fours,
    ];
    xs.forEach((x, i) => termBox(s, term(i + 1), x, 460).pop(at[i] + (i === 3 ? 0.4 : 0)));
    [s.said('Four times one is four'), s.said('Four times two is eight')].forEach((t, i) => {
      tableBox(s, 4 * (i + 1), xs[i], 590, { w: 80, h: 64, size: 40 }).show(t);
      s.text('+3', { x: xs[i] + 74, y: 590, size: 32, color: 'brassDeep', font: 'jost' }).show(
        t + 1.2,
      );
    });
    s.math('\\text{term} = 4 \\times \\text{position} + 3', { x: 960, y: 700, size: 52 }).show(
      s.said('four times its position, plus three'),
    );
    const rule = s.math(['\\text{nth term} =', '4n + 3'], { x: 960, y: 790, size: 56 });
    rule.part(1).show(s.said('four n plus three'));
    rule.part(0).show(s.said('This is the enth term'));
    const fifty = s.math(['4 \\times 50 + 3', '= \\brassDeep{203}'], { x: 960, y: 880, size: 52 });
    fifty.part(0).show(s.said('four times fifty'));
    fifty.part(1).show(s.said('two hundred and three seats'));
  },

  // Scene 3: Any term from the nth term
  (s) => {
    title(s, 'Any term from the nth term');
    s.math('\\text{nth term} = 4n - 1', { x: 960, y: 230, size: 60 }).show(0);
    const lines = [
      [1, 'For the first term', 'is three'],
      [2, 'For the second term', 'is seven'],
      [10, 'The tenth term', 'which is thirty-nine'],
      [100, 'And the hundredth term', 'three hundred and ninety-nine'],
    ];
    lines.forEach(([n, ask, ans], i) => {
      const eq = s.math(
        [`n = ${n}\\text{:}\\;\\;`, `4 \\times ${n} - 1`, `= \\brassDeep{${4 * n - 1}}`],
        {
          x: 620,
          y: 360 + i * 110,
          size: 52,
          anchor: 'left',
        },
      );
      eq.part(0).show(s.said(ask));
      eq.part(1).show(s.said(ask) + 0.6);
      eq.part(2).show(s.said(ans));
    });
    s.text('No counting needed', { x: 960, y: 840, size: 40, color: 'muted' }).show(
      s.said('No counting needed'),
    );
  },

  // Scene 4: Finding the nth term
  (s) => {
    title(s, 'Finding the nth term');
    const d = 3;
    const c = 2;
    const xs = [720, 880, 1040, 1200];
    xs.forEach((x, i) => termBox(s, d * (i + 1) + c, x, 300).show(0));
    s.text('Sequence', { x: 600, y: 300, size: 34, anchor: 'right', color: 'muted' }).show(0);
    const by = s.said('go up by three');
    xs.slice(1).forEach((x, i) => hop(s, xs[i] + 20, x - 20, 250, by + i * 0.3, '+3'));
    const table = s.said('Three n gives');
    s.math('3n', { x: 600, y: 560, size: 44, anchor: 'right', color: 'muted' }).show(table);
    xs.forEach((x, i) => tableBox(s, d * (i + 1), x, 560).show(table + 0.3 * i));
    const more = s.said('two more than three n');
    xs.forEach((x, i) => {
      up(s, x, 512, 348, more + 0.2 * i);
      s.text('+2', { x: x + 40, y: 430, size: 32, color: 'brassDeep', font: 'jost' }).show(
        more + 0.6,
      );
    });
    s.math('\\text{nth term} = 3n + 2', { x: 960, y: 700, size: 56 }).show(
      s.said('three n plus two'),
    );
    const check = s.math(['3 \\times 4 + 2', '= 14'], { x: 960, y: 800, size: 48 });
    check.part(0).show(s.said('Check the fourth term'));
    check.part(1).show(s.said('is fourteen'));
    s.math('\\text{adjustment} = 5 - 3 = \\brassDeep{2}', { x: 960, y: 890, size: 48 }).show(
      s.said('Five minus three is two'),
    );
  },

  // Scene 5: Is it a term?
  (s) => {
    title(s, 'Is it a term?');
    const col = (x, lines) =>
      lines.forEach(([tex, words], i) =>
        s.math(tex, { x, y: 330 + i * 90, size: 48 }).show(s.said(words)),
      );
    s.math('65 \\, ?', { x: 700, y: 230, size: 52, color: 'muted' }).show(0);
    s.math('90 \\, ?', { x: 1220, y: 230, size: 52, color: 'muted' }).show(0);
    col(700, [
      ['3n + 2 = 65', 'Set the rule equal'],
      ['3n = 63', 'three n is sixty-three'],
      ['n = 21', 'n is twenty-one'],
      ['\\success{\\text{yes: term } 21}', 'Sixty-five is the twenty-first term'],
    ]);
    col(1220, [
      ['3n + 2 = 90', 'What about ninety?'],
      ['3n = 88', 'Three n is eighty-eight'],
      ['n = 29.33\\dots', 'about twenty-nine point three'],
      ['\\danger{\\text{not a term}}', 'so ninety is not a term'],
    ]);
    // A number line from 56 to 95 with the terms of 3n + 2.
    const X = (v) => 560 + ((v - 56) / (95 - 56)) * 800;
    const y = 740;
    const line = s.group();
    s.line(X(56) - 20, y, X(95) + 20, y, { parent: line, width: 3 });
    for (let n = 18; n <= 31; n += 1) {
      const v = 3 * n + 2;
      s.line(X(v), y - 14, X(v), y + 14, { parent: line, width: 3 });
      if ([56, 65, 89, 92].includes(v))
        s.text(String(v), { parent: line, x: X(v), y: y + 44, size: 28, color: 'muted' });
    }
    line.show(s.said('Set the rule equal'), 0.4);
    s.circle(X(65), y, 20, { color: 'success', width: 4 }).draw(
      s.said('Sixty-five is the twenty-first term'),
      0.4,
    );
    s.line(X(90), y - 34, X(90), y + 20, { color: 'brassDeep', width: 5 }).draw(
      s.said('no position'),
      0.4,
    );
    s.text('90', { x: X(90), y: y - 56, size: 28, color: 'brassDeep' }).show(s.said('no position'));
  },

  // Scene 6: Going down, and patterns
  (s) => {
    title(s, 'Going down, and patterns');
    const top = s.group();
    const xs = [660, 800, 940, 1080];
    const d = -4;
    const c = 35;
    xs.forEach((x, i) => termBox(s, d * (i + 1) + c, x, 280, { parent: top, w: 100 }).show(0));
    const by = s.said('is negative four');
    xs.slice(1).forEach((x, i) => {
      s.path(`M ${xs[i] + 20} 232 Q ${(xs[i] + x) / 2} 186 ${x - 20} 232`, {
        parent: top,
        color: 'skyDeep',
        width: 3,
      }).draw(by + 0.3 * i, 0.4);
      s.text('−4', {
        parent: top,
        x: (xs[i] + x) / 2,
        y: 178,
        size: 32,
        color: 'skyDeep',
        font: 'jost',
      }).show(by + 0.3 * i + 0.2);
    });
    const cmp = s.said('compare with negative four n');
    xs.forEach((x, i) =>
      tableBox(s, d * (i + 1), x, 410, { parent: top, w: 100 }).show(cmp + 0.3 * i),
    );
    s.math('+35', { parent: top, x: 1200, y: 345, size: 40, color: 'brassDeep' }).show(
      s.said('thirty-five more'),
    );
    s.math('\\text{nth term} = 35 - 4n', {
      parent: top,
      x: 1260,
      y: 470,
      size: 44,
      anchor: 'left',
    }).show(s.said('thirty-five minus four n'));
    const pat = s.said('Patterns work the same way');
    top.hide(pat, 0.4);
    // Pattern k: a row of k white tiles with a border all round; tiles 40 px.
    const u = 40;
    const lefts = [600, 800, 1040];
    const counts = [s.said('eight tiles'), s.said('then ten'), s.said('then twelve')];
    const rings = [];
    [1, 2, 3].forEach((k, i) => {
      const g = s.group();
      let border = 0;
      for (let r = 0; r < 3; r += 1)
        for (let q = 0; q < k + 2; q += 1) {
          const white = r === 1 && q >= 1 && q <= k;
          if (!white) border += 1;
          s.rect(lefts[i] + q * u, 500 + r * u, u, u, {
            parent: g,
            color: white ? 'ink' : 'brassDeep',
            width: 2,
            fill: white ? 'surface' : 'tile',
          });
        }
      if (border !== 2 * k + 6) throw new Error('border count');
      g.show(pat + 0.4 + 0.3 * i, 0.4);
      const cx = lefts[i] + ((k + 2) * u) / 2;
      s.text(`Pattern ${k}`, { x: cx, y: 460, size: 28, color: 'muted' }).show(pat + 0.4 + 0.3 * i);
      s.text(String(border), { x: cx, y: 660, size: 40, font: 'jost' }).show(counts[i]);
      if (k === 3) rings.push(lefts[i]);
    });
    s.math('\\text{nth term} = 2n + 6', { x: 960, y: 760, size: 52 }).show(
      s.said('two n plus six'),
    );
    const L3 = rings[0];
    s.rect(L3 + u - 6, 494, 3 * u + 12, u + 12, {
      color: 'skyDeep',
      width: 4,
      radius: 8,
      allow: 'a ring round the top row',
    }).draw(s.said('n tiles on top'), 0.5);
    s.rect(L3 + u - 6, 494 + 2 * u, 3 * u + 12, u + 12, {
      color: 'skyDeep',
      width: 4,
      radius: 8,
      allow: 'a ring round the bottom row',
    }).draw(s.said('n below'), 0.5);
    const ends = s.said('three at each end');
    [L3 - 6, L3 + 4 * u - 6].forEach((x) =>
      s
        .rect(x, 494, u + 12, 3 * u + 12, {
          color: 'brassDeep',
          width: 4,
          radius: 8,
          allow: 'a ring round an end column',
        })
        .draw(ends, 0.5),
    );
  },

  // Scene 7: Square sequences
  (s) => {
    title(s, 'Square sequences');
    const xs = [700, 880, 1080, 1300];
    const sq = s.said('The square numbers are');
    [1, 2, 3, 4].forEach((n, i) => {
      const g = s.group();
      let dots = 0;
      for (let r = 0; r < n; r += 1)
        for (let q = 0; q < n; q += 1) {
          dots += 1;
          s.dot(xs[i] + (q - (n - 1) / 2) * 26, 290 + (r - (n - 1) / 2) * 26, {
            parent: g,
            r: 8,
            color: 'skyDeep',
          });
        }
      if (dots !== n * n) throw new Error('square array');
      g.show(0, 0.3);
      s.text(String(n * n), { x: xs[i], y: 420, size: 48, font: 'jost' }).show(sq + 0.3 * i);
    });
    s.math('n^2', { x: 560, y: 420, size: 48, anchor: 'right' }).show(s.said('is n squared'));
    const diff = s.said('The differences are');
    [1, 2, 3].forEach((i) =>
      s
        .text('+' + ((i + 1) ** 2 - i ** 2), {
          x: (xs[i - 1] + xs[i]) / 2,
          y: 490,
          size: 32,
          color: 'brassDeep',
          font: 'jost',
        })
        .show(diff + 0.4 * i),
    );
    s.text('not linear', { x: 1480, y: 490, size: 34, color: 'brassDeep' }).show(
      s.said('They change'),
    );
    const rows = [
      ['n^2 + 1', (n) => n * n + 1, 'n squared plus one gives', 600],
      ['2n^2', (n) => 2 * n * n, 'Two n squared means', 720],
    ];
    rows.forEach(([tex, f, words, y]) => {
      const t = s.said(words);
      s.math(tex, { x: 560, y, size: 48, anchor: 'right' }).show(t);
      xs.forEach((x, i) => tableBox(s, f(i + 1), x, y).show(t + 0.8 + 0.3 * i));
    });
    s.rect(600, 380, 800, 80, {
      color: 'line',
      width: 3,
      radius: 20,
      allow: 'a hairline box round the square numbers',
    }).draw(s.said('compare the terms with the square numbers'), 0.6);
  },

  // Scene 8: Watch out
  (s) => {
    title(s, 'Watch out');
    const rows = [
      ['Add 4 each time: $4n + \\dots$, not $n + 4$', 'does not make n plus four'],
      ['Adjustment = first term − difference', 'the adjustment is not the first term'],
      ['A term needs a whole-number $n$', 'a number is a term only when'],
    ];
    rows.forEach(([t, words], i) => {
      const at = s.said(words);
      s.text(String(i + 1), {
        x: 560,
        y: 260 + i * 110,
        size: 48,
        font: 'jost',
        color: 'brassDeep',
      }).show(at);
      s.text(t, { x: 610, y: 260 + i * 110, size: 40, anchor: 'left' }).show(at);
    });
    const key = s.said('The enth term takes you');
    const box = s.text('Any position → its term, in one step', {
      x: 960,
      y: 660,
      size: 48,
      font: 'jost',
    });
    box.show(key);
    s.boxAround(box, { color: 'line', pad: 24, radius: 20 }).show(key);
    s.compassArc(960, 860, 50, s.said('try it yourself'), 0.8);
  },
]);
