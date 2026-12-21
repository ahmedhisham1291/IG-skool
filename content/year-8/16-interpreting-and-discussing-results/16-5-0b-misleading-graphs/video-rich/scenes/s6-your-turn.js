// Scene 6, your turn, exam style [3]: likes 45 and 54, axis from 42. (a) looks 12 / 3 = 4 times
// as tall; (b) really 54 / 45 = 1.2 times; (c) start the axis at zero. A 5-second pause first.
// The full-width exam sheet: the question and its chart on top, the three parts in three columns,
// each answer under its part; the pause card sits where the answers will come.
(() => {
  const W = Work;
  const { ink } = St;
  const T6 = D.turn;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const COLS = [90, 700, 1310];
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tShows = S.said('A bar chart shows the likes'),
        tA = S.said('Part a'),
        tB = S.said('Part b'),
        tC = S.said('Part c'),
        tPause = S.said('work it out') + 0.7,
        tReady = S.said('Ready'),
        tMinus1 = S.said('Fifty-four minus forty-two'),
        tMinus2 = S.said('Forty-five minus forty-two'),
        tDiv = S.said('Twelve divided by three'),
        tB2 = S.said('Part b', tReady),
        tReal = S.said('Really, one point two'),
        tC2 = S.said('Part c', tReady),
        tMarks = S.said('Three marks');
      let s = Board.board(t, { label: 'Exam practice' });
      s += ink(t, tShows, 90, 170, 'A bar chart shows the likes on two posts:', { size: 44 });
      s += ink(
        t,
        tShows,
        90,
        230,
        `${T6.a} and ${T6.b}. Its vertical axis starts at ${T6.start}.`,
        {
          size: 44,
        },
      );
      // the chart
      const o = { ...Ch.BIG, x: 1420, y: 390, w: 380, h: 270, min: T6.start, max: 56, tick: 2 };
      o.ts = 26;
      o.ls = 30;
      o.lb = 40;
      o.labels = ['Post 1', 'Post 2'];
      o.ratio = 0.55;
      s += `<g opacity="${W.fadeIn(t, tShows + 1, 0.5).toFixed(3)}">${Ch.axes(o, 1)}${Ch.bars(
        o,
        [T6.a, T6.b],
        () => 1,
        (i) => Ch.COL[i],
      )}</g>`;
      // the three parts, side by side
      const parts = [
        [tA, '(a)', ['How many times as tall as the', 'shorter bar does the taller', 'bar look?']],
        [tB, '(b)', ['How many times as many likes', 'does the second post really', 'have?']],
        [tC, '(c)', ['Say what should change to', 'make the chart fair.']],
      ];
      parts.forEach(([at, lab, lines], i) => {
        const x = COLS[i];
        if (i)
          s += `<path d="M ${x - 25} 455 V 930" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, at).toFixed(3)}"/>`;
        s += ink(t, at, x, 490, lab, J(44));
        s += ink(t, at + 0.8, x + 540, 490, '[1]', { anchor: 'end', size: 36, fill: W.INK2 });
        lines.forEach((l, j) => (s += ink(t, at, x, 540 + j * 44, l, { size: 36 })));
      });
      // the answers, each under its part
      const [xa, xb, xc] = COLS;
      s += ink(t, tMinus1, xa, 730, `${T6.b} − ${T6.start} = ${T6.seenB}`, J(48, W.SKY_D));
      s += ink(t, tMinus2, xa, 790, `${T6.a} − ${T6.start} = ${T6.seenA}`, J(48, W.SKY_D));
      s += ink(t, tDiv, xa, 850, `${T6.seenB} ÷ ${T6.seenA} = ${T6.looks}`, J(56, W.SKY_D));
      s += ink(t, tDiv + 0.6, xa, 912, `looks ${T6.looks} times as tall ✓`, J(40, W.GREEN_D));
      s += ink(t, tB2 + 0.4, xb, 760, `${T6.b} ÷ ${T6.a} = ${T6.really}`, J(56, W.SKY_D));
      s += ink(t, tReal, xb, 830, `really ${T6.really} times as many ✓`, J(40, W.GREEN_D));
      ['Start the vertical axis at 0,', 'so the length of each bar', 'shows its value. ✓'].forEach(
        (l, j) =>
          (s += ink(t, tC2 + 0.4, xc, 740 + j * 56, l, J(38, j === 2 ? W.GREEN_D : W.SKY_D))),
      );
      s += HUD.pauseCard(t, tPause, 5, 960, 790);
      s += HUD.timedPill(t, 960, 900, 'Three marks: one for each part', tMarks, {
        tone: 'green',
        size: 30,
      });
      return s;
    },
  });
})();
