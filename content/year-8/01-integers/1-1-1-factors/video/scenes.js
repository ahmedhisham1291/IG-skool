/* Scenes for "Factors" (Year 8, lesson 1.1, part 1): the pilot of the slow and detailed style.
 * One function per scene of script.md. Every step is timed by the words that say it (s.said),
 * and each sentence adds one new thing to the page. Rendered by tooling/lesson-video. */
/* global lessonVideo */

const KAHK = { color: 'brassDeep', r: 14 };

// Places of n dots in `rows` equal rows (the last row may be shorter), centred on (cx, cy).
function grid(n, rows, cx, cy, gap = 56) {
  const cols = Math.ceil(n / rows);
  return Array.from({ length: n }, (_, k) => {
    const r = Math.floor(k / cols);
    const c = k % cols;
    return { x: cx + (c - (cols - 1) / 2) * gap, y: cy + (r - (rows - 1) / 2) * gap };
  });
}
const moveDots = (dots, places, t) => dots.forEach((d, k) => d.move(t, places[k], 0.6));

// The rectangle round a grid of dots of `rows` rows (dots of radius 14, a gap of `pad`).
function frame(n, rows, cx, cy, gap = 56, pad = 34) {
  const cols = Math.ceil(n / rows);
  const w = (cols - 1) * gap + 2 * pad;
  const h = (rows - 1) * gap + 2 * pad;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

const big = (s, v, x, y, t, o = {}) =>
  s.text(String(v), { x, y, font: 'jost', size: 56, ...o }).show(t);
const title = (s, words, y = 120) => s.text(words, { x: 960, y, font: 'jost', size: 48 }).show(0);

/* The factor-pair method: the number at the top, a line down the middle, one row per number
 * tried. Left numbers at x = 860, right numbers at x = 1060, the working at x = 420. */
const LEFT = 860;
const RIGHT = 1060;
const WORK = 420;
function work(s, parts, y, t0, t1) {
  const m = s.math(parts, { x: WORK, y, size: 44, color: 'muted' });
  m.part(0).show(t0);
  if (parts.length > 1) m.part(1).show(t1);
  return m;
}
function ladderTop(s, n, tNumber, tLine, yEnd) {
  big(s, n, 960, 200, tNumber, { size: 72 });
  s.line(960, 250, 960, yEnd, { color: 'skyDeep', width: 3 }).draw(tLine, 1.2, 'out');
}
function readArrows(s, yTop, yBottom, tDown, tUp) {
  s.arrow(`M 790 ${yTop} L 790 ${yBottom}`, { color: 'brass', width: 3 }).draw(tDown, 1.2);
  s.arrow(`M 1130 ${yBottom} L 1130 ${yTop}`, { color: 'brass', width: 3 }).draw(tUp, 1.2);
}
// A list of factors, each number shown as the voice says it. `spoken` is the list as narrated
// ("One, two, three"); each number is timed by the words from it to the end of the list, which
// are unique in the scene (the last number by the two words before it, half a second later).
function factorList(s, values, spoken, y, o = {}) {
  const words = spoken.split(', ');
  const parts = values.map((v, i) => (i < values.length - 1 ? `${v},` : `${v}`));
  const list = s.text(parts, { x: 960, y, font: 'jost', size: 52, gap: 0.35, ...o });
  list.parts.forEach((p, i) => {
    const last = i === words.length - 1;
    const t = last
      ? s.said(words.slice(i - 1).join(', ')) + 0.5
      : s.said(words.slice(i).join(', '));
    p.show(t);
  });
  return list;
}
const ring = (s, item, t, color = 'skyDeep') => s.ringAround(item, { color, pad: 18 }).draw(t, 0.5);

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Factors', { x: 960, y: 150, font: 'jost', size: 64 }).show(0);
    s.line(840, 205, 1080, 205, { color: 'brass', width: 3 }).draw(0.3, 0.6, 'out');
    // A loose pile: 24 places spread round the middle of the tray, fixed so every render is the same.
    const pile = Array.from({ length: 24 }, (_, k) => {
      const a = k * 2.4;
      const d = 40 + ((k * 37) % 120);
      return { x: 960 + d * 1.6 * Math.cos(a), y: 560 + d * Math.sin(a) };
    });
    const tPile = s.said('twenty-four pieces');
    const dots = pile.map((p, k) => s.dot(p.x, p.y, KAHK).show(tPile + k * 0.08, 0.2));
    s.rect(600, 350, 720, 420, { radius: 28, color: 'ink', width: 3 }).draw(
      s.said('on a tray'),
      1.2,
    );
    const rows = grid(24, 4, 960, 560, 64);
    moveDots(dots, rows, s.said('in equal rows'));
    const tSame = s.said('Every row must have');
    [0, 1, 2, 3].forEach((r) => {
      const y = 560 + (r - 1.5) * 64 + 26;
      s.line(780, y, 1140, y, { color: 'skyDeep', width: 3 }).draw(tSame + r * 0.6, 0.5);
    });
    s.text('Nothing left over', { x: 960, y: 830, size: 34, color: 'muted' }).show(
      s.said('no piece can be left over'),
    );
    s.text('?', { x: 1460, y: 560, font: 'jost', size: 120, color: 'brassDeep' }).show(
      s.said('How many different ways'),
      0.4,
    );
  },

  // Scene 2: What a factor is
  (s) => {
    title(s, 'Is it a factor?', 120);
    s.text('A factor divides a number exactly.', { x: 960, y: 205, size: 36 }).show(
      s.said('A factor of a number divides'),
    );
    s.text('nothing left over', { x: 960, y: 255, size: 30, color: 'muted' }).show(
      s.said('Exactly means'),
    );
    // Test four: six rows of four, one row as each is said.
    const A = 700;
    s.text('rows of 4', { x: A, y: 320, font: 'jost', size: 36, color: 'skyDeep' }).show(
      s.said("Let's test the number four"),
    );
    ['one row', 'Two rows', 'Three rows', 'Four rows', 'Five rows', 'Six rows'].forEach((w, r) => {
      const t = s.said(w);
      for (let c = 0; c < 4; c++) s.dot(A + (c - 1.5) * 56, 380 + r * 52, KAHK).show(t, 0.25);
    });
    const exact = s.math(['24 \\div 4 =', '6'], { x: A, y: 710, size: 44 });
    exact.part(0).show(s.said('twenty-four divided by four'));
    exact.part(1).show(s.said('six, exactly'));
    s.text('4 is a factor of 24', { x: A, y: 770, size: 32, color: 'success' }).show(
      s.said('Four is a factor'),
    );
    // Test five: four full rows of five, and four pieces left over.
    const B = 1200;
    s.text('rows of 5', { x: B, y: 320, font: 'jost', size: 36, color: 'skyDeep' }).show(
      s.said("Now let's test five"),
    );
    ['one row', 'Two rows', 'Three rows', 'Four rows'].forEach((w, r) => {
      const t = s.said(w, 2);
      for (let c = 0; c < 5; c++) s.dot(B + (c - 2) * 56, 380 + r * 52, KAHK).show(t, 0.25);
    });
    const tLeft = s.said('Four pieces are left over');
    for (let c = 0; c < 4; c++)
      s.dot(B + (c - 2) * 56, 380 + 4 * 52, { ...KAHK, color: 'danger' }).show(tLeft, 0.25);
    s.ellipse(B - 28, 588, 140, 34, {
      color: 'danger',
      width: 3,
      allow: 'a ring round the pieces left over',
    }).draw(tLeft + 0.6, 0.6);
    const rem = s.math(['24 \\div 5 =', '4 \\text{ remainder } 4'], { x: B, y: 710, size: 44 });
    rem.part(0).show(s.said('twenty-four divided by five'));
    rem.part(1).show(s.said('is four, remainder four'));
    s.text('5 is not a factor of 24', { x: B, y: 770, size: 32, color: 'danger' }).show(
      s.said('Five is not a factor'),
    );
  },

  // Scene 3: Factor pairs
  (s) => {
    title(s, 'Factor pairs', 120);
    const C = { x: 560, y: 520 };
    const dots = grid(24, 6, C.x, C.y).map((p) => s.dot(p.x, p.y, KAHK).show(0));
    const box = (rows, t, gap) => {
      const f = frame(24, rows, C.x, C.y, gap);
      return s.rect(f.x, f.y, f.w, f.h, { radius: 14, color: 'ink', width: 3 }).draw(t, 1.0);
    };
    let last = box(6, s.said('make a rectangle'));
    s.math('4 \\times 6 = 24', { x: 1360, y: 300, size: 52 }).show(s.said('Four times six is'));
    s.text('4 and 6: a factor pair', { x: 1360, y: 380, size: 34, color: 'skyDeep' }).show(
      s.said('a factor pair'),
    );
    const pairs = [
      [1, 'One row of twenty-four', 'One times twenty-four', '1 \\times 24', 36],
      [2, 'Two rows of twelve', 'Two times twelve', '2 \\times 12', 56],
      [3, 'Three rows of eight', 'Three times eight', '3 \\times 8', 56],
      [4, 'Four rows of six', 'Four times six.', '4 \\times 6', 56],
    ].map(([rows, shape, product, tex, gap], i) => {
      const t = s.said(shape);
      last.hide(t, 0.3);
      moveDots(dots, grid(24, rows, C.x, C.y, gap), t + 0.2);
      last = box(rows, t + 0.9, gap);
      return s.math(tex, { x: 1360, y: 520 + i * 70, size: 52 }).show(s.said(product));
    });
    const tOnce = s.said('two factors at once');
    pairs.forEach((p, i) => p.pulse(tOnce + i * 0.4));
  },

  // Scene 4: The factor-pair method
  (s) => {
    title(s, 'Find every factor of 24', 110);
    ladderTop(s, 24, s.said('Write twenty-four at the top'), s.said('Draw a line down'), 660);
    // 1 and 24
    work(s, ['1 \\times 24 = 24'], 300, s.said('One times twenty-four'));
    big(s, 1, LEFT, 300, s.said('Write one on the left'));
    big(s, 24, RIGHT, 300, s.said('twenty-four on the right'));
    // 2, 3 and 4: try, divide, write the pair.
    const rows = [
      [2, 12, 380, 'try two', 'Twenty-four divided by two', 'is twelve', 'two and twelve'],
      [3, 8, 460, 'Try three', 'Twenty-four divided by three', 'is eight', 'three and eight'],
      [4, 6, 540, 'Try four', 'Twenty-four divided by four', 'is six', 'four and six'],
    ].map(([a, b, y, tryW, divW, ansW, pairW]) => {
      big(s, a, LEFT, y, s.said(tryW));
      work(s, [`24 \\div ${a} =`, `${b}`], y, s.said(divW), s.said(ansW));
      return big(s, b, RIGHT, y, s.said(pairW));
    });
    // 5 is skipped.
    const five = big(s, 5, LEFT, 620, s.said('Try five'), { color: 'danger' });
    s.text('not exact', { x: WORK, y: 620, size: 34, color: 'muted' }).show(
      s.said('Five does not divide'),
    );
    s.cross(five, s.said('we skip five'));
    // 6 is already on the right: stop.
    big(s, 6, LEFT, 700, s.said('Try six'), { color: 'muted' });
    ring(s, rows[2], s.said('already on the right side'), 'brass');
    s.text('Stop: the pairs have met', { x: 1180, y: 700, anchor: 'left', size: 32 }).show(
      s.said('The pairs have met'),
    );
    readArrows(s, 285, 555, s.said('Go down the left side'), s.said('up the right side'));
    factorList(
      s,
      [1, 2, 3, 4, 6, 8, 12, 24],
      'One, two, three, four, six, eight, twelve, twenty-four',
      790,
    );
    s.text('24 has 8 factors', { x: 960, y: 870, font: 'jost', size: 44, color: 'success' }).show(
      s.said('has eight factors'),
    );
    s.text('8 ways to fill the tray', { x: 960, y: 940, size: 34, color: 'brassDeep' }).show(
      s.said('eight ways'),
    );
  },

  // Scene 5: Do it with me: 36
  (s) => {
    title(s, 'Find every factor of 36', 110);
    ladderTop(s, 36, s.said('Write thirty-six at the top'), s.said('draw the line'), 630);
    big(s, 1, LEFT, 300, s.said('Start with one'));
    work(s, ['1 \\times 36 = 36'], 300, s.said('One times thirty-six'));
    big(s, 36, RIGHT, 300, s.said('One times thirty-six') + 0.8);
    [
      [2, 18, 375, 'Next, two', 'Thirty-six divided by two', 'is eighteen'],
      [3, 12, 450, 'Next, three', 'Thirty-six divided by three', 'is twelve'],
      [4, 9, 525, 'Next, four', 'Thirty-six divided by four', 'is nine'],
    ].forEach(([a, b, y, tryW, divW, ansW]) => {
      big(s, a, LEFT, y, s.said(tryW));
      work(s, [`36 \\div ${a} =`, `${b}`], y, s.said(divW), s.said(ansW));
      big(s, b, RIGHT, y, s.said(ansW) + 0.8);
    });
    const five = big(s, 5, LEFT, 600, s.said('Next, five'), { color: 'danger' });
    s.text('1 left over', { x: WORK, y: 600, size: 34, color: 'muted' }).show(
      s.said('There is one left over'),
    );
    s.cross(five, s.said('Skip it'));
    // 6 pairs with itself: written once, on the line.
    const six = big(s, 6, 960, 690, s.said('Next, six'));
    work(s, ['6 \\times 6 = 36'], 690, s.said('Six times six is'));
    six.pulse(s.said('pairs with itself'));
    ring(s, six, s.said('six only once'), 'brass');
    s.text('7 is bigger than 6: stop', { x: 1180, y: 690, anchor: 'left', size: 32 }).show(
      s.said('seven is bigger than six'),
    );
    readArrows(s, 285, 540, s.said('Read down'), s.said('then up'));
    factorList(
      s,
      [1, 2, 3, 4, 6, 9, 12, 18, 36],
      'One, two, three, four, six, nine, twelve, eighteen, thirty-six',
      790,
    );
    s.text('36 has 9 factors', { x: 960, y: 870, font: 'jost', size: 44, color: 'success' }).show(
      s.said('has nine factors'),
    );
  },

  // Scene 6: A common mistake
  (s) => {
    s.text("Omar's list: the factors of 36", { x: 960, y: 150, size: 34, color: 'muted' }).show(0);
    const omar = factorList(
      s,
      [2, 3, 4, 6, 6, 9, 12, 18],
      'Two, three, four, six, six, nine, twelve, eighteen',
      260,
      {
        color: 'ink',
      },
    );
    s.text('Missing: 1 and 36', { x: 960, y: 360, size: 36, color: 'danger' }).show(
      s.said('forgot one and thirty-six'),
    );
    s.text('1 is a factor of every whole number', { x: 960, y: 430, size: 32 }).show(
      s.said('every whole number'),
    );
    s.math('36 \\div 36 = 1', { x: 960, y: 500, size: 44 }).show(
      s.said('thirty-six divided by thirty-six'),
    );
    s.cross(omar.part(4), s.said('Omar wrote six twice'));
    s.text('6 × 6 is one pair: write 6 once', { x: 960, y: 590, size: 32 }).show(
      s.said('only one pair'),
    );
    const good = factorList(
      s,
      [1, 2, 3, 4, 6, 9, 12, 18, 36],
      'One, two, three, four, six, nine, twelve, eighteen, thirty-six',
      720,
      {
        color: 'success',
      },
    );
    s.boxAround(good, { pad: 22 }).draw(s.said('eighteen, thirty-six') + 1.2, 0.8);
  },

  // Scene 7: Your turn: 30
  (s) => {
    title(s, 'Your turn', 110);
    const tAsk = s.said('Find all the factors of thirty');
    const card = s.box({ x: 960, y: 420, w: 900, h: 200, radius: 20, stroke: 2, color: 'line' });
    const ask = s.text('Find all the factors of 30.', { x: 960, y: 420, font: 'jost', size: 48 });
    card.show(tAsk);
    ask.show(tAsk);
    const tPause = s.said('Pause the video now');
    const pause = s.text('Pause the video', { x: 960, y: 590, size: 34, color: 'muted' });
    pause.show(tPause);
    const arc = s.compassArc(1340, 250, 40, tPause, 4);
    const tCheck = s.said("Let's check");
    [card, ask, pause, arc.group].forEach((it) => it.hide(tCheck, 0.4));
    ladderTop(s, 30, tCheck + 0.5, tCheck + 0.9, 630);
    const pairs = [
      [1, 30, 300, 'One times thirty'],
      [2, 15, 375, 'Two times fifteen'],
      [3, 10, 450, 'Three times ten'],
    ];
    pairs.forEach(([a, b, y, w]) => {
      const t = s.said(w);
      big(s, a, LEFT, y, t);
      big(s, b, RIGHT, y, t + 0.6);
    });
    const four = big(s, 4, LEFT, 525, s.said('Four?'), { color: 'danger' });
    work(
      s,
      ['30 \\div 4 =', '7 \\text{ remainder } 2'],
      525,
      s.said('Thirty divided by four'),
      s.said('is seven, remainder two'),
    );
    s.cross(four, s.said('So four is not a factor'));
    const tFive = s.said('Five times six');
    big(s, 5, LEFT, 600, tFive);
    const six = big(s, 6, RIGHT, 600, tFive + 0.6);
    big(s, 6, LEFT, 680, s.said('The next number is six'), { color: 'muted' });
    ring(s, six, s.said('six is already on the right'), 'brass');
    s.text('Stop', { x: 1180, y: 680, anchor: 'left', font: 'jost', size: 40 }).show(
      s.said('Stop.'),
    );
    readArrows(s, 285, 615, s.said('Down the left'), s.said('then up the right'));
    factorList(
      s,
      [1, 2, 3, 5, 6, 10, 15, 30],
      'One, two, three, five, six, ten, fifteen, thirty',
      790,
    );
    s.text('30 has 8 factors', { x: 960, y: 870, font: 'jost', size: 44, color: 'success' }).show(
      s.said('has eight factors'),
    );
  },

  // Scene 8: Summary
  (s) => {
    const head = s.text('Factors: summary', { x: 960, y: 130, font: 'jost', size: 48 }).show(0);
    [
      ['A factor of a number divides', 'A factor divides a number exactly: nothing left over'],
      ['Factors come in pairs', 'Factors come in pairs that multiply to make the number'],
      ['start at one and work up', 'Start at 1 and work up'],
      ['Write each pair', 'Write each pair on the two sides of a line'],
      ['Stop when the pairs meet', 'Stop when the pairs meet'],
      ['Remember one', 'Remember 1 and the number itself'],
      ['A number that pairs with itself', 'A number that pairs with itself is written once'],
    ].forEach(([words, line], i) => {
      const t = s.said(words);
      const y = 230 + i * 80;
      s.dot(276, y, { color: 'brass', r: 7 }).show(t);
      s.text(line, { x: 300, y, anchor: 'left', size: 34 }).show(t);
    });
    const tWays = s.said('eight ways');
    grid(24, 4, 1600, 540, 28).forEach((p) =>
      s.dot(p.x, p.y, { color: 'brassDeep', r: 8 }).show(tWays),
    );
    s.rect(1505, 470, 190, 140, { radius: 14, color: 'ink', width: 2 }).draw(tWays, 0.8);
    s.text('24: 8 ways', { x: 1600, y: 660, font: 'jost', size: 34 }).show(tWays + 0.4);
    head.pulse(s.said('Now try the practice questions'));
  },
]);
