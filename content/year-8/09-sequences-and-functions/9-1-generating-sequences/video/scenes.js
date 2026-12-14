/* Scenes for "Generating sequences" (Year 8, lesson 9.1). One function per scene of script.md; a
 * step that goes with words takes its time from them (s.said), so it appears when the voice says
 * them. Every matchstick and dot is computed from its pattern and counted before it is drawn.
 * Rendered by tooling/lesson-video. */
/* global lessonVideo */

// A term in a box.
const term = (s, v, x, y, o = {}) =>
  s.box({ x, y, w: o.w || 120, h: 96, label: String(v), size: 52, ...o });
// A jump between two terms: an arc over (dir -1) or under (dir 1) the boxes, with its label.
const hop = (s, x1, x2, y, label, o = {}) => {
  const dir = o.dir || -1;
  const mx = (x1 + x2) / 2;
  const g = s.group({ parent: o.parent });
  s.arrow(`M ${x1 + 30} ${y} Q ${mx} ${y + dir * 90} ${x2 - 30} ${y}`, {
    parent: g,
    color: o.color || 'skyDeep',
    width: 4,
  });
  s.text(label, {
    parent: g,
    x: mx,
    y: y + dir * 82,
    font: 'jost',
    size: 34,
    color: o.color || 'skyDeep',
  });
  return g;
};
// The sticks of k matchstick squares in a row, top-left corner (x0, y0), side u.
const squareSticks = (k, x0, y0, u) => {
  const out = [];
  for (let i = 0; i < k; i++) {
    out.push([x0 + i * u, y0, x0 + (i + 1) * u, y0]);
    out.push([x0 + i * u, y0 + u, x0 + (i + 1) * u, y0 + u]);
  }
  for (let i = 0; i <= k; i++) out.push([x0 + i * u, y0, x0 + i * u, y0 + u]);
  if (out.length !== 3 * k + 1) throw new Error('matchstick count');
  return out;
};
// Draws sticks as matchsticks; the ones not in the pattern before are brass.
const drawSticks = (s, sticks, before, parent) => {
  const old = new Set(before.map(String));
  sticks.forEach((m) => {
    const fresh = before.length > 0 && !old.has(String(m));
    const L = Math.hypot(m[2] - m[0], m[3] - m[1]);
    const ux = (m[2] - m[0]) / L;
    const uy = (m[3] - m[1]) / L;
    const a = [m[0] + ux * 7, m[1] + uy * 7];
    const b = [m[2] - ux * 7, m[3] - uy * 7];
    s.line(a[0], a[1], b[0], b[1], { parent, width: 8, color: fresh ? 'brassDeep' : 'ink' });
    s.dot(b[0], b[1], { parent, r: 7, color: fresh ? 'ink' : 'brassDeep' });
  });
};
// A pattern of k squares centred at (cx, cy).
const squares = (s, k, cx, cy, u, parent) => {
  const x0 = cx - (k * u) / 2;
  const y0 = cy - u / 2;
  const now = squareSticks(k, x0, y0, u);
  const before = k > 1 ? squareSticks(k - 1, x0, y0, u) : [];
  drawSticks(s, now, before, parent);
  return now.length;
};
// A cross of dots: a centre dot and n dots on each of 4 arms.
const cross = (s, n, cx, cy, gap, parent) => {
  const pts = [[cx, cy, 0]];
  for (let k = 1; k <= n; k++)
    pts.push(
      [cx + k * gap, cy, k],
      [cx - k * gap, cy, k],
      [cx, cy + k * gap, k],
      [cx, cy - k * gap, k],
    );
  if (pts.length !== 4 * n + 1) throw new Error('dot count');
  pts.forEach(([x, y, k]) =>
    s.dot(x, y, { parent, r: 9, color: n > 1 && k === n ? 'brassDeep' : 'ink' }),
  );
  return pts.length;
};
// An n by n square of dots centred at (cx, cy).
const dotSquare = (s, n, cx, cy, gap, parent) => {
  let count = 0;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      s.dot(cx + (c - (n - 1) / 2) * gap, cy + (r - (n - 1) / 2) * gap, { parent, r: 9 });
      count++;
    }
  if (count !== n * n) throw new Error('dot count');
  return count;
};
// A triangle of dots with n rows, row r holding r + 1 dots, bottom row at y = by.
const dotTriangle = (s, n, cx, by, gap, parent) => {
  let count = 0;
  for (let r = 0; r < n; r++)
    for (let c = 0; c <= r; c++) {
      s.dot(cx + (c - r / 2) * gap, by - (n - 1 - r) * gap, { parent, r: 9, color: 'skyDeep' });
      count++;
    }
  if (count !== (n * (n + 1)) / 2) throw new Error('dot count');
  return count;
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Generating sequences', { x: 960, y: 130, font: 'jost', size: 60 }).show(0);
    [
      ['One square needs', 1, 580],
      ['Two squares need', 2, 960],
      ['Three squares need', 3, 1380],
    ].forEach(([words, k, cx]) => {
      const at = s.said(words);
      const g = s.group();
      const n = squares(s, k, cx, 400, 110, g);
      s.text(String(n), { parent: g, x: cx, y: 545, font: 'jost', size: 52 });
      g.show(at);
    });
    s.text('10 squares: ? matchsticks', { x: 960, y: 690, font: 'jost', size: 48 }).show(
      s.said('How many'),
    );
    s.math('4,\\ 7,\\ 10,\\ \\dots', { x: 960, y: 820, size: 60, color: 'brassDeep' }).show(
      s.said('A sequence can tell'),
    );
  },

  // Scene 2: Term-to-term rules
  (s) => {
    s.text('Term-to-term rules', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const xs = [520, 740, 960, 1180, 1400];
    term(s, 5, xs[0], 340).show(s.said('the first term is'));
    s.text('1st term', { x: xs[0], y: 430, size: 30, color: 'muted' }).show(
      s.said('the first term is') + 0.3,
    );
    hop(s, xs[0], xs[1], 284, '+4').show(s.said('four more than'));
    [
      ['nine', 9],
      ['thirteen', 13],
      ['seventeen', 17],
      ['twenty-one', 21],
    ].forEach(([words, v], i) => {
      const at = s.said(words);
      term(s, v, xs[i + 1], 340).show(at);
      if (i > 0) hop(s, xs[i], xs[i + 1], 284, '+4').show(at - 0.2);
    });
    [
      ['Fifty', 50],
      ['forty-three', 43],
      ['thirty-six', 36],
    ].forEach(([words, v], i) => term(s, v, xs[i], 620).show(s.said(words)));
    const sub = s.said('subtract seven');
    hop(s, xs[0], xs[1], 564, '−7', { color: 'danger' }).show(sub);
    hop(s, xs[1], xs[2], 564, '−7', { color: 'danger' }).show(sub + 0.3);
    s.text('first term + rule = sequence', {
      x: 960,
      y: 820,
      font: 'jost',
      size: 48,
      color: 'brassDeep',
    }).show(s.said('you need just two things'));
  },

  // Scene 3: Multiplying and linear sequences
  (s) => {
    s.text('Multiply, and linear or not', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const row = s.group();
    const xs = [520, 740, 960, 1180, 1400];
    term(s, 3, xs[0], 380, { parent: row }).show(s.said('Start at three'));
    [
      ['You get six', 6],
      ['twelve', 12],
      ['twenty-four', 24],
      ['forty-eight', 48],
    ].forEach(([words, v], i) => {
      const at = s.said(words);
      term(s, v, xs[i + 1], 380, { parent: row }).show(at);
      hop(s, xs[i], xs[i + 1], 324, '×2', { parent: row, color: 'brassDeep' }).show(at - 0.3);
    });
    const look = s.said('look at the differences');
    row.hide(look - 0.4, 0.4);
    const rx = [600, 820, 1040, 1260];
    const lin = s.group();
    [5, 9, 13, 17].forEach((v, i) => term(s, v, rx[i], 380, { parent: lin, w: 110 }));
    lin.show(s.said('In five, nine'));
    const four = s.said('always four');
    [0, 1, 2].forEach((i) =>
      s
        .text('+4', {
          x: (rx[i] + rx[i + 1]) / 2,
          y: 480,
          font: 'jost',
          size: 36,
          color: 'skyDeep',
        })
        .show(four + i * 0.2),
    );
    s.text('linear', { x: 1480, y: 380, font: 'jost', size: 44, color: 'success' }).show(
      s.said('called linear'),
    );
    const non = s.group();
    [3, 6, 12, 24].forEach((v, i) => term(s, v, rx[i], 640, { parent: non, w: 110 }));
    non.show(s.said('In three, six'));
    const d = s.said('the differences are three');
    ['+3', '+6', '+12'].forEach((t, i) =>
      s
        .text(t, { x: (rx[i] + rx[i + 1]) / 2, y: 740, font: 'jost', size: 36, color: 'danger' })
        .show(d + i * 0.6),
    );
    s.text('not linear', { x: 1500, y: 640, font: 'jost', size: 44, color: 'danger' }).show(
      s.said('not linear'),
    );
  },

  // Scene 4: Patterns of shapes
  (s) => {
    s.text('Patterns of shapes', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const u = 70;
    const centres = [525, 710, 965, 1290];
    const counts = [];
    centres.forEach((cx, i) => {
      const g = s.group();
      counts.push(squares(s, i + 1, cx, 320, u, g));
      g.show(i === 0 ? s.said('Pattern one') : s.said('only three more') + (i - 1) * 0.5);
    });
    const seq = s.said('The sequence is');
    counts.forEach((n, i) => {
      s.text(String(n), { x: centres[i], y: 440, font: 'jost', size: 48 }).show(seq + i * 0.5);
      if (i > 0)
        s.text('+3', {
          x: (centres[i - 1] + centres[i]) / 2,
          y: 440,
          font: 'jost',
          size: 34,
          color: 'brassDeep',
        }).show(s.said('add three'));
    });
    const sum = s.math(['4 + 9 \\times 3', '= 31'], { x: 960, y: 560, size: 64 });
    sum.part(0).show(s.said('Four plus nine'));
    sum.part(1).show(s.said('thirty-one'));
    const dots = s.said('Dots work');
    [
      [1, 680],
      [2, 960],
      [3, 1260],
    ].forEach(([n, cx], i) => {
      const g = s.group();
      const c = cross(s, n, cx, 760, 26, g);
      s.text(c + ' dots', { parent: g, x: cx, y: 885, size: 34 });
      g.show(i === 0 ? dots : s.said('adds four each time') + (i - 1) * 0.6);
    });
  },

  // Scene 5: Missing terms
  (s) => {
    s.text('Missing terms', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const xs = [630, 850, 1070, 1290];
    term(s, 8, xs[0], 290).show(0);
    const q = term(s, '?', xs[1], 290, { color: 'brassDeep' }).show(0);
    term(s, 20, xs[2], 290).show(0);
    term(s, 26, xs[3], 290).show(0);
    s.math('26 - 20 = 6', { x: 960, y: 410, size: 56 }).show(s.said('twenty-six minus twenty'));
    const at = s.said('fourteen');
    q.hide(at - 0.2, 0.2);
    term(s, 14, xs[1], 290, { color: 'brassDeep' }).show(at);
    const X = (v) => 520 + (v - 4) * 60;
    const nl = s.group();
    s.line(X(4) - 20, 700, X(18) + 20, 700, { parent: nl, width: 4 });
    for (let v = 4; v <= 18; v++) {
      s.line(X(v), 688, X(v), 712, { parent: nl, width: 3, color: 'muted' });
      s.text(String(v), { parent: nl, x: X(v), y: 752, size: 28, color: 'muted' });
    }
    s.dot(X(5), 700, { parent: nl, r: 13 });
    s.dot(X(17), 700, { parent: nl, r: 13 });
    nl.show(s.said('With two missing'));
    const jumps = s.said('three jumps');
    const step = (17 - 5) / 3;
    [0, 1, 2].forEach((i) => {
      const a = 5 + i * step;
      const b = a + step;
      s.arrow(`M ${X(a) + 14} 684 Q ${(X(a) + X(b)) / 2} 590 ${X(b) - 14} 684`, {
        color: 'skyDeep',
        width: 4,
      }).draw(jumps + i * 0.5, 0.5);
    });
    const div = s.said('Twelve divided by three');
    s.math('12 \\div 3 = 4', { x: 960, y: 500, size: 56 }).show(div);
    [0, 1, 2].forEach((i) =>
      s
        .text('+4', {
          x: X(5 + i * step + step / 2),
          y: 600,
          font: 'jost',
          size: 32,
          color: 'skyDeep',
        })
        .show(div + 0.5),
    );
    const found = s.said('nine and thirteen');
    s.dot(X(9), 700, { r: 13, color: 'brassDeep' }).pop(found);
    s.dot(X(13), 700, { r: 13, color: 'brassDeep' }).pop(found + 0.4);
  },

  // Scene 6: Non-linear sequences
  (s) => {
    s.text('Non-linear sequences', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const xs = [600, 820, 1060, 1320];
    const top = s.group();
    const sq = s.said('Square numbers');
    const sqv = [1, 2, 3, 4].map((n, i) => {
      const g = s.group({ parent: top });
      const c = dotSquare(s, n, xs[i], 300, 28, g);
      s.text(String(c), { parent: g, x: xs[i], y: 400, font: 'jost', size: 44 });
      g.show(sq + 0.6 + i * 0.6);
      return c;
    });
    const sd = s.said('three, five, seven');
    [0, 1, 2].forEach((i) =>
      s
        .text('+' + (sqv[i + 1] - sqv[i]), {
          parent: top,
          x: (xs[i] + xs[i + 1]) / 2,
          y: 400,
          font: 'jost',
          size: 32,
          color: 'brassDeep',
        })
        .show(sd + i * 0.4),
    );
    const tr = s.said('Triangular numbers');
    const trv = [1, 2, 3, 4].map((n, i) => {
      const g = s.group({ parent: top });
      const c = dotTriangle(s, n, xs[i], 620, 28, g);
      s.text(String(c), { parent: g, x: xs[i], y: 690, font: 'jost', size: 44 });
      g.show(tr + 0.6 + i * 0.6);
      return c;
    });
    const td = s.said('two, three, four');
    [0, 1, 2].forEach((i) =>
      s
        .text('+' + (trv[i + 1] - trv[i]), {
          parent: top,
          x: (xs[i] + xs[i + 1]) / 2,
          y: 690,
          font: 'jost',
          size: 32,
          color: 'brassDeep',
        })
        .show(td + i * 0.4),
    );
    const another = s.said('Here is another');
    top.hide(another - 0.4, 0.4);
    const terms = [4];
    for (let k = 1; k < 6; k++) terms.push(terms[k - 1] + 2 * k);
    const rx = [440, 660, 880, 1100, 1320, 1540];
    const row = s.said('Four, six, ten');
    terms.slice(0, 5).forEach((v, i) => term(s, v, rx[i], 380, { w: 110 }).show(row + i * 0.4));
    const dd = s.said('two, four, six, eight');
    [0, 1, 2, 3].forEach((i) =>
      hop(s, rx[i], rx[i + 1], 436, '+' + (terms[i + 1] - terms[i]), { dir: 1 }).show(dd + i * 0.4),
    );
    s.text('+2 each time', { x: 960, y: 640, font: 'jost', size: 44, color: 'brassDeep' }).show(
      s.said('They go up by two'),
    );
    hop(s, rx[4], rx[5], 436, '+10', { dir: 1, color: 'brassDeep' }).show(
      s.said('difference is ten'),
    );
    term(s, terms[5], rx[5], 380, { w: 110, color: 'brassDeep' }).show(s.said('thirty-four'));
  },

  // Scene 7: Position-to-term rules
  (s) => {
    s.text('Position-to-term rules', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const rule = s.said('Take the rule');
    s.math('\\text{term} = 3n + 2', { x: 960, y: 260, size: 72 }).show(rule);
    const xs = [700, 900, 1100, 1450];
    const ns = [1, 2, 3, 10];
    const table = s.group();
    s.text('position n', { parent: table, x: 470, y: 420, size: 34, color: 'muted' });
    s.text('term', { parent: table, x: 470, y: 600, size: 34, color: 'muted' });
    ns.forEach((n, i) =>
      term(s, n, xs[i], 420, { parent: table, fill: 'tile', color: 'line', textColor: 'ink' }),
    );
    s.text('…', { parent: table, x: 1275, y: 420, font: 'jost', size: 52, color: 'muted' });
    table.show(rule + 0.6);
    const said = [
      ['Three times one plus', '3 \\times 1 + 2 = 5'],
      ['three times two plus', '3 \\times 2 + 2 = 8'],
      ['three times ten plus', '3 \\times 10 + 2 = 32'],
    ];
    const work = [];
    said.forEach(([words, tex], i) => {
      const at = s.said(words);
      const w = s.math(tex, { x: 960, y: 820, size: 56, color: 'brassDeep' }).show(at);
      if (work[i - 1]) work[i - 1].hide(at - 0.3, 0.3);
      work.push(w);
      const idx = i === 2 ? 3 : i;
      term(s, 3 * ns[idx] + 2, xs[idx], 600).show(at + 1.2);
    });
    const at11 = s.said('No list needed');
    term(s, 11, xs[2], 600).show(at11);
    work[2].hide(at11 + 0.6, 0.3);
    const up = s.said('go up by three');
    hop(s, xs[0], xs[1], 656, '+3', { dir: 1 }).show(up);
    hop(s, xs[1], xs[2], 656, '+3', { dir: 1 }).show(up + 0.4);
  },

  // Scene 8: Common mistakes and summary
  (s) => {
    s.text('Watch out', { x: 960, y: 130, font: 'jost', size: 56 }).show(0);
    const cards = s.group();
    [
      [300, '3, 6, 12: add 3', 'multiply by 2', 'does not add three', 'multiplies by two'],
      [470, '3 squares: 12 sticks', '10 sticks', 'not twelve', 'need ten matchsticks'],
      [640, 'n = 4: 3n + 2 = 36', '3 × 4 + 2 = 14', 'not thirty-six', 'is fourteen'],
    ].forEach(([y, wrong, right, w1, w2]) => {
      const a = s.said(w1);
      const bad = s
        .text(wrong, { parent: cards, x: 700, y, font: 'jost', size: 44, color: 'danger' })
        .show(a);
      const b = s.bounds(bad);
      s.line(b.x - 10, y, b.x + b.w + 10, y, {
        parent: cards,
        color: 'danger',
        width: 5,
        allow: 'a strike-through on the wrong claim',
      }).draw(a + 0.6, 0.4);
      s.text(right, { parent: cards, x: 1260, y, font: 'jost', size: 44, color: 'success' }).show(
        s.said(w2),
      );
    });
    const sum = s.said('To sum up');
    cards.hide(sum - 0.3, 0.4);
    s.text('A first term and a rule make a sequence.', { x: 960, y: 300, size: 44 }).show(
      s.said('A first term and a rule'),
    );
    s.text('The differences tell you if it is linear.', { x: 960, y: 380, size: 44 }).show(
      s.said('The differences tell you'),
    );
    s.text('A position-to-term rule gives any term.', { x: 960, y: 460, size: 44 }).show(
      s.said('A position-to-term rule gives'),
    );
    const turn = s.said('Now your turn');
    const card = s.group();
    s.box({ parent: card, x: 960, y: 620, w: 1240, h: 200, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: 1, 3, 6, 10, …', { parent: card, x: 960, y: 585, font: 'jost', size: 48 });
    s.text('What are the next two terms?', { parent: card, x: 960, y: 660, size: 40 });
    card.show(turn, 0.3);
    const pause = s.group();
    s.line(950, 800, 950, 836, { parent: pause, color: 'muted', width: 6 });
    s.line(970, 800, 970, 836, { parent: pause, color: 'muted', width: 6 });
    const at = s.said('Pause the video');
    pause.show(at, 0.3);
    s.compassArc(960, 818, 40, at, 0.6);
  },
]);
