/* Scenes for "Constructing and solving equations" (Year 8, lesson 2.10). One function per scene
 * of script.md; a step that goes with words takes its time from them (s.said), so it appears
 * when the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */

// Small unit weights: outlined brass squares in rows, centred on cx, standing on y.
const units = (s, n, cx, y, perRow, o = {}) => {
  const size = 36;
  const gap = 8;
  const rowW = perRow * size + (perRow - 1) * gap;
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / perRow);
    const c = i % perRow;
    return s.box({
      ...o,
      x: cx - rowW / 2 + size / 2 + c * (size + gap),
      y: y - size / 2 - r * (size + gap),
      w: size,
      h: size,
      radius: 8,
      stroke: 3,
      color: 'brass',
    });
  });
};

lessonVideo([
  // Scene 1: Hook
  (s) => {
    s.text('Constructing and solving equations', { x: 960, y: 130, font: 'jost', size: 52 }).show(
      0,
      0.4,
    );
    const books = s.said('three notebooks');
    [720, 840, 960].forEach((x, i) =>
      s.block('?', x, 440, { color: 'skyDeep' }).pop(books + i * 0.2),
    );
    const pen = s.said('a pen for five pounds');
    s.block('5', 1240, 440).pop(pen);
    s.text('pen', { x: 1240, y: 530, size: 32, color: 'muted' }).show(pen + 0.2);
    s.text('total: 20 pounds', { x: 960, y: 620, size: 44 }).show(s.said('He pays twenty pounds'));
    s.text('How much is one notebook?', { x: 960, y: 710, size: 40, color: 'muted' }).show(
      s.said('How much is one notebook'),
    );
    s.math('3n + 5 = 20', { x: 960, y: 850, size: 80 }).show(s.said('Today we turn stories'), 0.4);
  },

  // Scene 2: The balance
  (s) => {
    s.text('Let one notebook cost $n$ pounds', { x: 960, y: 130, size: 40 }).show(0, 0.3);
    const eq = s.math(['3n + 5', '= 20'], { x: 960, y: 240, size: 72 });
    eq.part(0).show(s.said('three n plus five'));
    eq.part(1).show(s.said('That equals twenty'));
    const bal = s.said('Think of a balance');
    s.line(320, 620, 1600, 620, { width: 5 }).draw(bal, 0.5);
    s.path('M 960 624 L 920 690 L 1000 690 Z', { width: 3 }).draw(bal, 0.5);
    const ns = [420, 530, 640].map((x) =>
      s.block('n', x, 566, { color: 'skyDeep', size: 48 }).show(bal + 0.3),
    );
    const left = units(s, 5, 820, 616, 5);
    const right = units(s, 20, 1340, 616, 10);
    [...left, ...right].forEach((u) => u.show(bal + 0.5));
    const take = s.said('Take five away from both sides');
    [...left, ...right.slice(15)].forEach((u) => {
      u.color(take, 'danger', 0.2, 'border-color');
      u.hide(take + 1, 0.4);
    });
    s.math('3n = 15', { x: 960, y: 340, size: 72 }).show(s.said('Three n equals fifteen'));
    const div = s.said('Now divide both sides by three');
    ns.slice(1).forEach((b) => b.fade(div, 0.25));
    right.slice(5, 15).forEach((u) => u.fade(div, 0.25));
    s.math('n = 5', { x: 960, y: 440, size: 72, color: 'success' }).show(s.said('n equals five'));
    s.text('one notebook: 5 pounds', { x: 960, y: 770, size: 44, font: 'jost' }).show(
      s.said('One notebook costs five pounds'),
    );
    s.math('3 \\times 5 + 5 = 20', { x: 960, y: 870, size: 56, color: 'muted' }).show(
      s.said('Check'),
    );
  },

  // Scene 3: Brackets
  (s) => {
    s.math('3(x + 4) = 33', { x: 960, y: 220, size: 80 }).show(0, 0.3);
    s.math('3 \\times x = 3x', { x: 660, y: 330, size: 48, color: 'muted' }).show(
      s.said('Three times x is three x'),
    );
    s.math('3 \\times 4 = 12', { x: 1260, y: 330, size: 48, color: 'muted' }).show(
      s.said('Three times four is twelve'),
    );
    s.math('3x + 12 = 33', { x: 960, y: 440, size: 72 }).show(s.said('So three x plus twelve'));
    s.math('3x = 21', { x: 960, y: 560, size: 72 }).show(s.said('Three x equals twenty-one'));
    s.math('x = 7', { x: 960, y: 680, size: 72, color: 'success' }).show(s.said('x equals seven'));
    const alt = s.math(['x + 4 = 11', ',\\; x = 7'], {
      x: 960,
      y: 830,
      size: 60,
      color: 'skyDeep',
    });
    alt.part(0).show(s.said('Then x plus four equals eleven'));
    alt.part(1).show(s.said('so x is seven again'));
  },

  // Scene 4: The unknown on both sides
  (s) => {
    const eq = s.math(['5x + 3 =', '2x', '+ 18'], { x: 960, y: 220, size: 80 }).show(0, 0.3);
    const smaller = s.said('Here that is two x');
    s.ringAround(eq.part(1), { pad: 10 }).draw(smaller, 0.5);
    s.math('-2x', { x: 600, y: 340, size: 48, color: 'danger' }).show(smaller + 0.5);
    s.math('-2x', { x: 1320, y: 340, size: 48, color: 'danger' }).show(smaller + 0.5);
    s.math('3x + 3 = 18', { x: 960, y: 340, size: 72 }).show(s.said('So three x plus three'));
    s.math('3x = 15', { x: 960, y: 450, size: 72 }).show(s.said('Three x equals fifteen'));
    s.math('x = 5', { x: 960, y: 560, size: 72, color: 'success' }).show(s.said('x equals five'));
    const a = s.math(['5 \\times 5 + 3', '= 28'], { x: 960, y: 700, size: 60 });
    a.part(0).show(s.said('Five fives plus three'));
    a.part(1)
      .show(s.said('is twenty-eight'))
      .color(s.said('is twenty-eight') + 0.3, 'success');
    const b = s.math(['2 \\times 5 + 18', '= 28'], { x: 960, y: 800, size: 60 });
    b.part(0).show(s.said('Two fives plus eighteen'));
    const also = s.said('is also twenty-eight');
    b.part(1)
      .show(also)
      .color(also + 0.3, 'success');
  },

  // Scene 5: Build an equation
  (s) => {
    s.rect(560, 300, 480, 320, { width: 3 }).draw(0, 0.6);
    s.text('perimeter 40 cm', { x: 800, y: 460, size: 36 }).show(s.said('Its perimeter is forty'));
    const w = s.said('Let the width be x');
    s.math('x', { x: 520, y: 460, size: 52, color: 'brassDeep', anchor: 'right' }).show(w);
    s.math('x', { x: 1080, y: 460, size: 52, color: 'brassDeep', anchor: 'left' }).show(w);
    const l = s.said('Then the length is x plus four');
    s.math('x + 4', { x: 800, y: 255, size: 52, color: 'skyDeep' }).show(l);
    s.math('x + 4', { x: 800, y: 670, size: 52, color: 'skyDeep' }).show(l);
    const col = { x: 1160, size: 60, anchor: 'left' };
    s.math('P = 4x + 8', { ...col, y: 320 }).show(s.said('That makes four x plus eight'));
    s.math('4x + 8 = 40', { ...col, y: 420 }).show(s.said('So four x plus eight equals forty'));
    s.math('4x = 32', { ...col, y: 520 }).show(s.said('Four x equals thirty-two'));
    s.math('x = 8', { ...col, y: 620, color: 'success' }).show(s.said('So x equals eight'));
    s.text('8 cm wide, 12 cm long', { x: 960, y: 800, size: 48, font: 'jost' }).show(
      s.said('The rectangle is eight'),
    );
  },

  // Scene 6: Equations with fractions
  (s) => {
    s.line(960, 250, 960, 780, { color: 'line', width: 2 }).draw(0, 0.4);
    s.text('$x$ on top', { x: 640, y: 270, size: 36, color: 'muted' }).show(0, 0.3);
    s.text('$x$ underneath', { x: 1280, y: 270, size: 36, color: 'muted' }).show(0, 0.3);
    s.math('\\frac{x + 4}{3} = 5', { x: 640, y: 390, size: 72 }).show(0, 0.3);
    s.text('$\\times 3$ on both sides', { x: 640, y: 510, size: 34, color: 'skyDeep' }).show(
      s.said('Multiply both sides by three'),
    );
    s.math('x + 4 = 15', { x: 640, y: 600, size: 64 }).show(s.said('x plus four equals fifteen'));
    s.math('x = 11', { x: 640, y: 700, size: 64, color: 'success' }).show(
      s.said('So x equals eleven'),
    );
    s.math('\\frac{24}{x} = 6', { x: 1280, y: 390, size: 72 }).show(
      s.said('Now the unknown is underneath'),
    );
    s.text('$\\times x$ on both sides', { x: 1280, y: 510, size: 34, color: 'skyDeep' }).show(
      s.said('Multiply both sides by x'),
    );
    s.math('24 = 6x', { x: 1280, y: 600, size: 64 }).show(s.said('Twenty-four equals six x'));
    s.math('x = 4', { x: 1280, y: 700, size: 64, color: 'success' }).show(s.said('x equals four'));
    s.math('24 \\div 4 = 6', { x: 960, y: 860, size: 56, color: 'muted' }).show(s.said('Check'));
  },

  // Scene 7: A harder story
  (s) => {
    s.text('Hana is 3 times as old as Tarek', { x: 960, y: 230, size: 44, font: 'jost' }).show(
      0,
      0.3,
    );
    const let_ = s.said('Let Tarek be t');
    s.text('now', { x: 900, y: 320, size: 34, color: 'muted' }).show(let_);
    s.text('in 5 years', { x: 1260, y: 320, size: 34, color: 'muted' }).show(let_);
    s.text('Tarek', { x: 620, y: 400, size: 36, anchor: 'left' }).show(let_);
    s.text('Hana', { x: 620, y: 480, size: 36, anchor: 'left' }).show(let_);
    s.math('t', { x: 900, y: 400, size: 52 }).show(let_ + 0.4);
    s.math('3t', { x: 900, y: 480, size: 52 }).show(s.said('Then Hana is three t'));
    s.math('t + 5', { x: 1260, y: 400, size: 52 }).show(s.said('Tarek is t plus five'));
    s.math('3t + 5', { x: 1260, y: 480, size: 52 }).show(s.said('and Hana is three t plus five'));
    s.math('3t + 5 = 2(t + 5)', { x: 960, y: 580, size: 60 }).show(
      s.said('So three t plus five equals two lots'),
    );
    s.math('3t + 5 = 2t + 10', { x: 960, y: 670, size: 60 }).show(s.said('is two t plus ten'));
    const last = s.math(['t + 5 = 10', ',\\; t = 5'], { x: 960, y: 760, size: 60 });
    last.part(0).show(s.said('Then t plus five equals ten'));
    last.part(1).show(s.said('so t equals five'));
    const end = s.text(['Hana is 15.', 'Check: $20 = 2 \\times 10$'], {
      x: 960,
      y: 860,
      size: 44,
      gap: 0.6,
    });
    end.part(0).show(s.said('Hana is fifteen'));
    end.part(1).show(s.said('In five years, they are'));
  },

  // Scene 8: Mistakes, summary and your turn
  (s) => {
    const m = s.group();
    s.text('Two mistakes', { parent: m, x: 960, y: 220, size: 48, font: 'jost' }).show(0, 0.3);
    s.math('3(x + 4) \\neq 3x + 4', { parent: m, x: 960, y: 340, size: 60, color: 'danger' }).show(
      s.said('is not three x plus four'),
    );
    s.math('3(x + 4) = 3x + 12', { parent: m, x: 960, y: 430, size: 60, color: 'success' }).show(
      s.said('Multiply every term'),
    );
    s.math('\\frac{24}{x} = 6: \\; x \\neq 144', {
      parent: m,
      x: 960,
      y: 550,
      size: 60,
      color: 'danger',
    }).show(s.said('x is not one hundred'));
    s.math('24 = 6x, \\; x = 4', { parent: m, x: 960, y: 660, size: 60, color: 'success' }).show(
      s.said('Multiply both sides by x instead'),
    );
    const sum = s.said('To sum up');
    m.hide(sum - 0.4, 0.4);
    const list = s.group();
    [
      ['Do the same to both sides', 'Do the same to both sides'],
      ['Undo in the opposite order', 'Undo the operations'],
      ['Take the smaller $x$ term away', 'Take the smaller x term away'],
      ['Multiply to clear a fraction', 'Multiply to clear a fraction'],
      ['Check by substituting', 'And always check'],
    ].forEach(([t, words], i) => {
      const y = 250 + i * 110;
      const at = s.said(words);
      s.text(t, { parent: list, x: 620, y, anchor: 'left', size: 40 }).show(at);
      s.line(620, y + 50, 1300, y + 50, {
        parent: list,
        color: 'line',
        width: 2,
        layer: 'under',
      }).draw(at, 0.5);
    });
    const turn = s.said('Now your turn');
    list.hide(turn - 0.3, 0.4);
    const card = s.group();
    s.box({ parent: card, x: 960, y: 480, w: 1000, h: 240, radius: 20, color: 'brass', stroke: 3 });
    s.text('Your turn: $\\frac{x + 10}{4} = x - 2$', {
      parent: card,
      x: 960,
      y: 480,
      font: 'jost',
      size: 56,
    });
    card.show(turn, 0.3);
    const pauseAt = s.said('Pause the video');
    const pause = s.group();
    s.line(948, 680, 948, 720, { parent: pause, color: 'muted', width: 6 });
    s.line(972, 680, 972, 720, { parent: pause, color: 'muted', width: 6 });
    pause.show(pauseAt, 0.3);
    s.compassArc(960, 700, 44, pauseAt, 0.6);
  },
]);
