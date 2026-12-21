// Scene 6, your turn, exam style [3]: likes 45 and 54, axis from 42. (a) looks 12 / 3 = 4 times
// as tall; (b) really 54 / 45 = 1.2 times; (c) start the axis at zero. A 5-second pause first.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const T6 = D.turn;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tShows = S.said('A bar chart shows the likes'),
        tA = S.said('Part a'),
        tB = S.said('Part b'),
        tC = S.said('Part c'),
        tPause = S.said('work it out') + 0.7,
        tReady = S.said('Ready'),
        tA2 = S.said('Part a', tReady),
        tMinus1 = S.said('Fifty-four minus forty-two'),
        tMinus2 = S.said('Forty-five minus forty-two'),
        tDiv = S.said('Twelve divided by three'),
        tB2 = S.said('Part b', tReady),
        tC2 = S.said('Part c', tReady),
        tMarks = S.said('Three marks');
      const poses = {
        layla: by(t, [
          [0, P('think', 'thinking', 15)],
          [tReady, P('stand', 'listening', 15)],
          [tC2, P('point', 'explaining', 55)],
          [tMarks, P('armsFolded', 'smug', 15)],
        ]),
        yassin: by(t, [
          [0, P('think', 'thinking', 10)],
          [tReady, P('armsFolded', 'listening', 10)],
          [tMarks, P('stand', 'determined', 10)],
        ]),
        youssef: by(t, [
          [0, P('think', 'thinking', -20)],
          [tReady, P('count', 'explaining', -20)],
          [tB2, P('stand', 'listening', -20)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.4, 1.5, -5.4], to: [-0.5, 1.45, -5.0] });
      s += W.sheet(980, 40, 880, 880, W.fadeIn(t, 0.2, 0.5));
      s += W.head(1020, 96, 'Exam practice', '', W.fadeIn(t, 0.3));
      s += ink(t, tShows, 1020, 160, '4', { fam: 'Jost', weight: 600, size: 40 });
      s += ink(t, tShows, 1070, 160, 'A bar chart shows the likes on two', { size: 28 });
      s += ink(t, tShows, 1070, 198, `posts: ${T6.a} and ${T6.b}. Its vertical axis`, { size: 28 });
      s += ink(t, tShows, 1070, 236, `starts at ${T6.start}.`, { size: 28 });
      // the chart
      const o = {
        x: 1650,
        y: 230,
        w: 170,
        h: 150,
        min: T6.start,
        max: 56,
        tick: 2,
        labels: ['Post 1', 'Post 2'],
        ratio: 0.6,
        ts: 16,
        ls: 18,
      };
      s += `<g opacity="${W.fadeIn(t, tShows + 1, 0.5).toFixed(3)}">${Ch.axes(o, 1)}${Ch.bars(
        o,
        [T6.a, T6.b],
        () => 1,
        (i) => Ch.COL[i],
      )}</g>`;
      const parts = [
        [tA, '(a)', ['How many times as tall as the shorter', 'bar does the taller bar look?']],
        [tB, '(b)', ['How many times as many likes does the', 'second post really have?']],
        [tC, '(c)', ['Say what should change to make', 'the chart fair.']],
      ];
      parts.forEach(([at, lab, lines], i) => {
        const y = 300 + i * 196;
        s += ink(t, at, 1070, y, lab, { size: 26, weight: 600 });
        lines.forEach((l, j) => (s += ink(t, at, 1116, y + j * 34, l, { size: 26 })));
        s += ink(t, at + 0.8, 1830, y + 34, '[1]', { anchor: 'end', size: 26, fill: W.INK2 });
      });
      // the answers
      s += ink(
        t,
        tMinus1,
        1116,
        384,
        `${T6.b} − ${T6.start} = ${T6.seenB},   ${T6.a} − ${T6.start} = ${T6.seenA}`,
        { fam: 'Jost', weight: 600, size: 30, fill: W.SKY_D },
      );
      s += ink(
        t,
        tDiv,
        1116,
        424,
        `${T6.seenB} ÷ ${T6.seenA} = ${T6.looks}: looks ${T6.looks} times as tall`,
        { fam: 'Jost', weight: 600, size: 30, fill: W.SKY_D },
      );
      s += ink(t, tDiv + 0.6, 1830, 424, '✓', { anchor: 'end', size: 32, fill: W.GREEN_D });
      s += ink(
        t,
        tB2 + 0.4,
        1116,
        600,
        `${T6.b} ÷ ${T6.a} = ${T6.really}: really ${T6.really} times as many`,
        { fam: 'Jost', weight: 600, size: 30, fill: W.SKY_D },
      );
      s += ink(t, tB2 + 1.6, 1830, 600, '✓', { anchor: 'end', size: 32, fill: W.GREEN_D });
      s += ink(t, tC2 + 0.4, 1116, 800, 'Start the vertical axis at 0, so each bar', {
        fam: 'Jost',
        weight: 600,
        size: 30,
        fill: W.SKY_D,
      });
      s += ink(t, tC2 + 0.4, 1116, 838, 'length shows its value.', {
        fam: 'Jost',
        weight: 600,
        size: 30,
        fill: W.SKY_D,
      });
      s += ink(t, tC2 + 1.6, 1830, 838, '✓', { anchor: 'end', size: 32, fill: W.GREEN_D });
      s += HUD.pauseCard(t, tPause, 5, 540, 300);
      s += HUD.timedPill(t, 1420, 890, 'Three marks: one for each part', tMarks, {
        tone: 'green',
        size: 26,
      });
      return s;
    },
  });
})();
