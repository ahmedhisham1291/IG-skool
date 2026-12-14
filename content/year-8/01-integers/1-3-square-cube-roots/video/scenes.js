/* Scenes for "Square roots and cube roots" (Year 8, lesson 1.3). One function per scene of
 * script.md; cue times are the script's seconds, and a step that goes with words takes its time
 * from them (s.said), so it appears when the voice says them. Rendered by tooling/lesson-video. */
/* global lessonVideo */
lessonVideo([
  // Scene 1: Hook
  (s) => {
    const g = s.group({ ox: 960, oy: 440 });
    s.tiles({ parent: g, x: 660, y: 140, cols: 12, rows: 12, size: 50, t: 0, dur: 3 });
    const tiles = s.said('with one hundred and forty-four');
    const side = s.said('How many tiles');
    s.rect(660, 140, 600, 600, { parent: g, width: 3 }).draw(tiles, 1);
    s.text('144 tiles', { parent: g, x: 960, y: 780, font: 'jost', size: 48 }).show(tiles);
    s.bracket(660, 1260, 122, { parent: g }).draw(side, 0.6);
    s.text('?', { parent: g, x: 960, y: 84, font: 'jost', size: 56, color: 'brassDeep' }).show(
      side + 0.3,
    );
    g.move(s.said('And here is a stranger'), { x: 380, scale: 0.6 }, 0.8);
    const q = s
      .math(['? \\times ? =', '-16'], { x: 1300, y: 450, size: 72, colors: [null, 'danger'] })
      .show(s.said('Which number'), 0.4);
    const end = s.said('By the end of this video');
    g.fade(end, 0.3, 0.6);
    q.fade(end, 0.3, 0.6);
  },

  // Scene 2: Squares of positive and negative numbers
  (s) => {
    s.tiles({
      parent: s.group({ ox: 475, oy: 425 }),
      x: 300,
      y: 250,
      cols: 5,
      rows: 5,
      size: 70,
      fill: 'tile',
      stroke: 'ink',
      t: 0,
      dur: 1.5,
    });
    const a = s
      .math(['5^2', '=', '5 \\times 5', '=', '25'], { x: 1000, y: 330, anchor: 'left' })
      .write(s.said('Five squared means'), 0.5);
    const b = s.math(['(-5)^2', '=', '(\\danger{-5}) \\times (\\danger{-5})', '=', '25'], {
      x: 1000,
      y: 520,
      anchor: 'left',
      colors: [null, null, null, null, 'success'],
    });
    const minus = s.said('Now try minus five squared');
    [0, 1, 2].forEach((i) => b.part(i).show(minus + i * 0.5));
    s.text('negative × negative = positive', {
      x: 1000,
      y: 610,
      anchor: 'left',
      size: 36,
      color: 'skyDeep',
    }).show(s.said('A negative times a negative'));
    const also = s.said('so that is also twenty-five');
    b.part(3).show(also);
    b.part(4).show(also + 0.5);
    const same = s.said('So five and minus five');
    s.boxAround(a.part(4), { pad: 8, color: 'brass' }).draw(same, 0.6);
    s.boxAround(b.part(4), { pad: 8, color: 'brass' }).draw(same + 0.3, 0.6);
    const any = s.said('In fact, any number');
    ['3^2 = 9', '(-3)^2 = 9', '0^2 = 0', '(-7)^2 = 49'].forEach((tex, i) =>
      s.math(tex, { x: 420 + i * 360, y: 900, size: 52 }).show(any + i * 0.6),
    );
  },

  // Scene 3: Two square roots, and the symbol √
  (s) => {
    const nl = s.numberLine({ x1: 260, x2: 1660, y: 700, min: -6, max: 6 });
    nl.axis.draw(0, 1);
    nl.ticks.forEach((t, i) => t.show(0.3 + i * 0.05));
    nl.labels.forEach((t, i) => t.show(0.3 + i * 0.05));
    const top = s.group();
    const box25 = s
      .box({
        parent: top,
        x: 960,
        y: 260,
        w: 150,
        h: 104,
        color: 'brass',
        textColor: 'ink',
        label: '25',
        size: 60,
      })
      .show(s.said('For twenty-five'));
    const two = s.said('two answers');
    const x5 = nl.xOf(5);
    const xm5 = nl.xOf(-5);
    s.arrow(`M ${x5} 684 C ${x5} 420 1220 260 1048 260`, { parent: top, color: 'skyDeep' }).draw(
      two,
      1.5,
    );
    const left = s
      .arrow(`M ${xm5} 684 C ${xm5} 420 700 260 872 260`, { parent: top, color: 'danger' })
      .draw(two, 1.5);
    s.dot(x5, 700, { parent: top, color: 'skyDeep', r: 11 }).pop(two);
    const dm = s.dot(xm5, 700, { parent: top, color: 'danger', r: 11 }).pop(two);
    s.text('square roots of 25: $\\pm 5$', { parent: top, x: 960, y: 384, size: 40 }).show(
      s.said('We write them together'),
    );
    const sign = s.said('But the square root sign');
    left.fade(sign, 0.2);
    dm.fade(sign, 0.2);
    const root = s.math(['\\sqrt{25}', '=', '5'], { parent: top, x: 960, y: 860, size: 80 });
    root.part(0).show(sign);
    const five = s.said('is five, not');
    root.part(1).show(five);
    root.part(2).show(five);
    root
      .part(0)
      .color(sign + 0.4, 'brass', 0.3)
      .color(s.said('So the square root of twenty-five'), 'ink', 0.5);
    const solve = s.said('When you solve');
    s.math('x^2 = 25 \\Rightarrow x = \\pm 5', { parent: top, x: 960, y: 975, size: 56 }).show(
      solve,
    );
    left.fade(solve, 1);
    dm.fade(solve, 1);
    top.hide(s.said('Now back to our puzzle'), 0.6);
    const ask = s.said('What squares to give');
    const box16 = s
      .box({ x: 960, y: 260, w: 170, h: 104, color: 'danger', label: '-16', size: 60 })
      .show(ask);
    const pick = (now) => {
      const u = s.prog(now, ask + 0.6, 4, 'linear') * 12;
      const n = Math.min(12, Math.floor(u));
      return -6 + n + (n < 12 ? s.prog(u - n, 0, 1, 'inOut') : 0);
    };
    const mover = s.dot(nl.xOf(-6), 700, { color: 'skyDeep', r: 12 }).show(ask, 0.3);
    mover.hooks.push((now) => s.set(mover.el, '@cx', nl.xOf(pick(now)).toFixed(2)));
    const sq = s
      .live((now) => String(Math.round(pick(now)) ** 2), {
        x: nl.xOf(-6),
        y: 620,
        font: 'jost',
        size: 48,
      })
      .show(ask, 0.3);
    sq.hooks.push((now) => s.set(sq.el, 'left', `${nl.xOf(pick(now)).toFixed(2)}px`));
    s.cross(box16, s.said('so no number on the number line works'), { r: 62 });
    s.text('no real square root', { x: 960, y: 384, size: 40 }).show(
      s.said('A negative number has no real'),
    );
  },

  // Scene 4: Cubes and cube roots
  (s) => {
    // A 2 × 2 × 2 cube: front face, top face and right face, each made of four small faces.
    const u = 110;
    const [px, py] = [55, -44];
    const fx = 255;
    const fy = 414;
    const faces = [];
    const quad = (p, fill, front) =>
      faces.push({
        f: s.path(`M ${p.map((q) => q.join(' ')).join(' L ')} Z`, { fill, width: 3 }),
        front,
      });
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const [x, y] = [fx + i * u, fy + j * u];
        quad(
          [
            [x, y],
            [x + u, y],
            [x + u, y + u],
            [x, y + u],
          ],
          'tile',
          true,
        );
        const [tx, ty] = [fx + i * u + j * px, fy + j * py];
        quad(
          [
            [tx, ty],
            [tx + u, ty],
            [tx + u + px, ty + py],
            [tx + px, ty + py],
          ],
          'surface',
        );
        const [rx, ry] = [fx + 2 * u + i * px, fy + j * u + i * py];
        quad(
          [
            [rx, ry],
            [rx + px, ry + py],
            [rx + px, ry + py + u],
            [rx, ry + u],
          ],
          'paper',
        );
      }
    }
    faces.forEach(({ f }, i) => f.show(i * 0.1, 0.4));
    const eight = s.said('is minus eight');
    faces.forEach(({ f, front }) => {
      f.color(eight, 'danger', 0.5, 'stroke');
      if (front) f.color(eight, 'dangerSoft', 0.5, 'fill');
    });
    s.math(['2^3', '=', '2 \\times 2 \\times 2', '=', '8'], { x: 1150, y: 300 }).write(
      s.said('Two cubed is'),
      0.5,
    );
    const b = s.math(['(-2)^3', '=', '(-2) \\times (-2)', '\\times (-2)', '=', '-8'], {
      x: 1150,
      y: 450,
      colors: [null, null, null, null, 'danger', 'danger'],
    });
    const minus = s.said('Now minus two cubed');
    [0, 1, 2, 3].forEach((i) => b.part(i).show(minus + i * 0.5));
    const pb = s.bounds(b.part(2));
    s.brace(pb.x + 4, pb.x2 - 4, pb.y2 + 6).draw(s.said('Minus two times minus two'), 0.5);
    s.text('+4', { x: pb.cx, y: pb.y2 + 62, font: 'jost', size: 40, color: 'skyDeep' }).show(
      s.said('is plus four'),
    );
    b.part(4).show(eight);
    b.part(5).show(eight + 0.3);
    const top = s.numberLine({ x1: 360, x2: 1600, y: 760, min: -3, max: 3, labelGap: -44 });
    const fmt = (v) => (v < 0 ? '−' + -v : String(v));
    const bot = s.numberLine({
      x1: 360,
      x2: 1600,
      y: 940,
      min: -27,
      max: 27,
      step: 54,
      labelGap: 46,
    });
    for (const v of [-8, -1, 0, 1, 8]) {
      bot.ticks.push(
        s.line(bot.xOf(v), 924, bot.xOf(v), 956, { parent: bot.group, width: 2, layer: 'under' }),
      );
      if (Math.abs(v) === 8 || v === 0)
        bot.labels.push(
          s.text(fmt(v), { parent: bot.group, x: bot.xOf(v), y: 986, font: 'jost', size: 30 }),
        );
    }
    const keeps = s.said('So a cube keeps the sign');
    s.math('n', { x: 250, y: 760, size: 48 }).show(keeps);
    s.math('n^3', { x: 250, y: 940, size: 48 }).show(keeps);
    top.group.show(keeps);
    bot.group.show(keeps);
    [-3, -2, -1, 0, 1, 2, 3].forEach((n, i) => {
      const c = n < 0 ? 'danger' : n > 0 ? 'success' : 'ink';
      s.line(top.xOf(n), 778, bot.xOf(n ** 3), 922, { color: c, width: 2.5 }).draw(
        keeps + 1 + i * 0.3,
        0.4,
      );
    });
    const roots = s.said('The cube root of eight');
    const r = s
      .math(['\\sqrt[3]{8} = 2', '\\qquad', '\\sqrt[3]{-8} = -2'], { x: 1150, y: 610 })
      .show(roots);
    s.underline(r, { gap: 6 }).draw(roots + 0.4, 0.6);
  },

  // Scene 5: Worked example: estimating a root
  (s) => {
    const g = s.group();
    s.tiles({ parent: g, x: 200, y: 200, cols: 12, rows: 12, size: 30 });
    s.rect(200, 200, 360, 360, { parent: g, width: 3 });
    const side = s.said('The side is');
    s.bracket(200, 560, 184, { parent: g }).draw(side, 0.6);
    s.math(['\\sqrt{144}', '=', '12'], { parent: g, x: 1200, y: 300, size: 80 }).write(side, 0.5);
    s.text('12', { parent: g, x: 380, y: 146, font: 'jost', size: 44, color: 'brassDeep' }).show(
      s.said('which is twelve'),
    );
    const forty = s.said('But what if');
    g.hide(forty - 0.5, 0.5);
    const a = s.numberLine({ x1: 300, x2: 1620, y: 400, min: 36, max: 49 });
    const b = s.numberLine({
      x1: 300,
      x2: 1620,
      y: 720,
      min: 6,
      max: 7,
      step: 0.1,
      labelSize: 26,
      format: (v) => v.toFixed(1),
    });
    a.group.show(forty, 0.5);
    b.group.show(forty, 0.5);
    s.math('36 = 6^2', { x: 300, y: 320, size: 48 }).show(s.said('Thirty-six is six squared'));
    s.math('49 = 7^2', { x: 1620, y: 320, size: 48 }).show(s.said('forty-nine is seven squared'));
    const between = s.said('Forty is between them');
    s.dot(a.xOf(40), 330, { color: 'skyDeep', r: 12 })
      .show(between, 0.2)
      .move(between, { y: 400 }, 0.5, 'out');
    s.math('36 < 40 < 49', { x: 960, y: 250 }).show(between + 0.4);
    const xb = b.xOf(Math.sqrt(40));
    // From under the label 40 down to the second line.
    s.dashed(a.xOf(40), 478, xb, 708, s.said('so the square root of forty'), 1.2);
    s.math('6 < \\sqrt{40} < 7', { x: 960, y: 880, size: 72 }).wipe(
      s.said('between six and seven'),
      0.8,
    );
    const closer = s.said('Forty is much closer');
    s.dot(xb, 720, { color: 'skyDeep', r: 12 }).pop(closer);
    s.math('\\approx 6.3', { x: xb + 20, y: 660, size: 48, anchor: 'left', color: 'skyDeep' }).show(
      s.said('It is about six point three'),
    );
  },

  // Scene 6: Worked example: roots in the order of operations
  (s) => {
    const cols = s.group({ ox: 960, oy: 380 });
    s.math('\\brass{\\sqrt{\\ink{16 + 9}}}', { parent: cols, x: 520, y: 260, size: 72 }).wipe(
      0,
      0.6,
    );
    s.math('\\brass{\\sqrt{\\ink{16}}} + 9', { parent: cols, x: 1400, y: 260, size: 72 }).wipe(
      0.8,
      0.6,
    );
    s.math('= \\sqrt{25}', { parent: cols, x: 520, y: 390, size: 72 }).show(s.said('In the first'));
    s.math('= 5', { parent: cols, x: 520, y: 510, size: 72 }).show(s.said('and its root is five'));
    s.math('= 4 + 9', { parent: cols, x: 1400, y: 390, size: 72 }).show(s.said('In the second'));
    s.math('= 13', { parent: cols, x: 1400, y: 510, size: 72 }).show(s.said('to get thirteen'));
    s.math('\\neq', { parent: cols, x: 960, y: 510, size: 88, color: 'danger' }).show(
      s.said('Same numbers, different'),
    );
    const more = s.said('One more');
    cols.move(more - 0.4, { y: 260 }, 0.6).fade(more - 0.4, 0.3, 0.6);
    const e = s
      .math(['2 \\times', '\\sqrt[3]{-27}', '+ 10'], { x: 960, y: 640, size: 72 })
      .show(more);
    const cube = s.said('The cube root is minus three');
    s.boxAround(e.part(1), { color: 'skyDeep', pad: 8, radius: 10 }).draw(cube, 0.5);
    s.math('= 2 \\times (-3) + 10', { x: 960, y: 730, size: 64 }).show(cube + 0.6);
    s.math('= -6 + 10', { x: 960, y: 820, size: 64 }).show(s.said('Two times minus three is'));
    s.math(['=', '4'], { x: 960, y: 910, size: 64, colors: [null, 'success'] }).show(
      s.said('Minus six plus ten'),
    );
  },

  // Scene 7: A common mistake
  (s) => {
    const w = s
      .math(['-', '6^2', '\\;=\\;', '36'], { x: 960, y: 360, size: 96, gap: 0 })
      .show(0, 0.5);
    s.cross(w.part(3), s.said('Look closely'), { r: 52 });
    s.ringAround(w.part(1), { pad: 8 }).draw(s.said('There is no bracket'), 0.6);
    s.text('only 6 is squared', { x: 960, y: 470, size: 36, color: 'skyDeep' }).show(
      s.said('so only the six is squared'),
    );
    s.math(['-6^2', '=', '-(6 \\times 6)', '=', '-36'], {
      x: 960,
      y: 590,
      size: 80,
      colors: [null, null, null, null, 'success'],
    }).write(s.said('Minus six squared is minus'), 0.6);
    const c = s
      .math(['(', '-6', ')^2', '\\;= 36'], { x: 960, y: 760, size: 80, gap: 0 })
      .show(s.said('Only minus six'));
    const bracket = s.said('in a bracket, squared, gives');
    c.part(0).color(bracket, 'brass', 0.3);
    c.part(2).color(bracket, 'brass', 0.3);
  },

  // Scene 8: Recap and your turn
  (s) => {
    const list = s.group();
    s.text('Recap', { parent: list, x: 160, y: 140, font: 'jost', size: 56, anchor: 'left' }).show(
      0,
    );
    const rows = [
      ['$(\\pm 5)^2 = 25$', 'Squaring a positive'],
      ['$x^2 = 25 \\Rightarrow x = \\pm 5$, but $\\sqrt{25} = 5$', 'A positive number has two'],
      ['$\\sqrt{-25}$: no real value', 'A negative number has no'],
      ['$\\sqrt[3]{-8} = -2$', 'Cubes keep their sign'],
      ['$36 < 40 < 49 \\Rightarrow 6 < \\sqrt{40} < 7$', 'To estimate a root'],
      ['$\\sqrt{16 + 9} = 5$', 'And always work out'],
    ];
    rows.forEach(([t, words], i) =>
      s
        .text(t, {
          parent: list,
          x: 160,
          y: 260 + i * 90,
          anchor: 'left',
          size: 40,
          color: i === 2 ? 'danger' : 'ink',
        })
        .show(s.said(words), 0.4),
    );
    const turn = s.said('Now your turn');
    list.hide(turn - 0.5, 0.5);
    const card = s.group();
    s.box({
      parent: card,
      x: 960,
      y: 540,
      w: 1200,
      h: 400,
      radius: 20,
      fill: 'ink',
      color: 'ink',
      stroke: 0,
    });
    s.text('Your turn', {
      parent: card,
      x: 440,
      y: 420,
      font: 'jost',
      size: 48,
      color: 'white',
      anchor: 'left',
    });
    s.math('\\sqrt[3]{-64} + \\sqrt{81}', {
      parent: card,
      x: 960,
      y: 590,
      size: 80,
      color: 'white',
    });
    card.show(turn, 0.5);
    s.compassArc(1480, 420, 40, s.said('Work out the cube root'), 4, { trackColor: 'muted' });
  },
]);
