// Scene 6, your turn, exam style: choose the best chart for three sets of data and give a reason
// [3]. A 5-second pause, then the answers: (a) time series graph (change over time), (b)
// frequency diagram with touching bars (measured, continuous, grouped in equal classes), (c)
// stem-and-leaf diagram with a key (every score kept, shape shown). One mark each.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const PARTS = [
    ['(a)', 'The price of a 10 GB data bundle every month', 'for two years.'],
    ['(b)', 'The 100 m times of 40 students, put into', 'equal classes.'],
    [
      '(c)',
      'The quiz scores, out of 50, of 26 students, when',
      'the teacher wants to see every score.',
    ],
  ];
  const ANS = [
    ['Time series graph:', 'the price changes over time.'],
    ['Frequency diagram, bars touching:', 'times are measured (continuous), in equal classes.'],
    ['Stem-and-leaf diagram, with a key:', 'keeps every score and shows the shape.'],
  ];
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tChoose = S.said('Choose the best chart'),
        tA = S.said('Part a'),
        tB = S.said('Part b'),
        tC = S.said('Part c'),
        tPause = S.said('decide') + 0.5,
        tReady = S.said('Ready'),
        tAns = [S.said('Part a', tReady), S.said('Part b', tReady), S.said('Part c', tReady)],
        tTouch = S.said('with the bars touching'),
        tKey = S.said('Do not forget the key'),
        tMark = S.said('One mark each');
      const poses = {
        hussein: by(t, [
          [0, P('think', 'thinking', 25)],
          [tReady, P('armsFolded', 'listening', 25)],
          [tMark, P('stand', 'determined', 25)],
        ]),
        rehab: by(t, [
          [0, P('think', 'thinking', 10)],
          [tReady, P('stand', 'listening', 10)],
          [tKey, P('point', 'explaining', 50)],
          [tMark, P('handsOnHips', 'smug', 10)],
        ]),
        omar: by(t, [
          [0, P('think', 'thinking', -20)],
          [tReady, P('armsFolded', 'listening', -20)],
          [tMark, P('stand', 'happy', -20)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.4, 1.5, -5.4], to: [-0.5, 1.45, -5.0] });
      s += W.sheet(980, 40, 880, 880, W.fadeIn(t, 0.2, 0.5));
      s += W.head(1020, 96, 'Exam practice', '', W.fadeIn(t, 0.3));
      s += ink(t, tChoose, 1020, 170, '3', { fam: 'Jost', weight: 600, size: 40 });
      s += ink(t, tChoose, 1070, 170, 'Choose the best chart for each set of data.', { size: 30 });
      s += ink(t, tChoose, 1070, 210, 'Give a reason for each choice.', { size: 30 });
      s += ink(t, tChoose + 1.6, 1830, 210, '[3]', { anchor: 'end', size: 30, fill: W.INK2 });
      PARTS.forEach(([lab, l1, l2], i) => {
        const a = [tA, tB, tC][i],
          y = 280 + i * 200;
        s += ink(t, a, 1070, y, lab, { size: 28, weight: 600 });
        s += ink(t, a, 1120, y, l1, { size: 28 });
        s += ink(t, a, 1120, y + 38, l2, { size: 28 });
        s += ink(t, a + 0.8, 1830, y + 38, '[1]', { anchor: 'end', size: 28, fill: W.INK2 });
        // the answer, written in sky ink, with its mark
        const ta = tAns[i];
        s += ink(t, ta + 0.4, 1120, y + 96, ANS[i][0], {
          fam: 'Jost',
          weight: 600,
          size: 30,
          fill: W.SKY_D,
        });
        s += ink(t, ta + 1.4, 1120, y + 134, ANS[i][1], { size: 26, fill: W.SKY_D });
        s += ink(t, i === 1 ? tTouch : ta + 1.4, 1830, y + 96, '✓', {
          anchor: 'end',
          size: 34,
          fill: W.GREEN_D,
        });
      });
      s += HUD.pauseCard(t, tPause + 0.1, 5, 540, 300);
      s += HUD.timedPill(t, 1420, 880, 'One mark each: the chart and a reason', tMark, {
        tone: 'green',
        size: 28,
      });
      return s;
    },
  });
})();
