// Scene 7, summary: three points (ordered leaves in columns with a key; read a value with its
// stem and the key, never a leaf alone; median and range from the ordered diagram), then the
// payoff: Ahmed asks for a retest.
(() => {
  const { ease, prog, mix } = K;
  Lesson.add({
    id: 's7',
    lines: [
      'To sum up.',
      {
        text: 'A stem-and-leaf diagram keeps every value. Leaves in order, lined up in columns, and always a key.',
        hold: 0.3,
      },
      { text: 'Read every value with its stem and the key, never a leaf alone.', hold: 0.3 },
      'The median is the middle value. With an even number of values, go half way between the two middle ones.',
      { text: 'The range is the largest take away the smallest.', hold: 0.4 },
      'As for Ahmed: he has asked for a retest.',
      { text: 'Talia has already written him down. One, line, seven.', hold: 1.0 },
    ],
    draw(t, S) {
      const t1 = S.said('A stem-and-leaf'),
        t2 = S.said('Read every value'),
        t3 = S.said('The median is'),
        t4 = S.said('The range is'),
        tAh = S.said('As for Ahmed'),
        tTal = S.said('Talia has already');
      let s = Board.board(t, { label: 'To sum up' });
      s += HUD.card(t, {
        a: 0.6,
        x: 120,
        y: 130,
        w: 1680,
        title: 'Stem-and-leaf diagrams',
        rows: [
          {
            a: t1,
            segs: [
              ['1  ', HUD.C.brass],
              ['Leaves in order, in columns; always a key', HUD.C.white],
            ],
            size: 56,
          },
          {
            a: t2,
            segs: [
              ['2  ', HUD.C.brass],
              ['Stem + leaf + key = a value', HUD.C.white],
            ],
            size: 56,
            gap: 30,
          },
          {
            a: t3,
            segs: [
              ['3  ', HUD.C.brass],
              ['Median: the middle (even: half way)', HUD.C.white],
            ],
            size: 56,
            gap: 30,
          },
          { a: t4, segs: [['    Range: largest − smallest', HUD.C.white]], size: 56, gap: 12 },
        ],
      });
      s += HUD.timedPill(t, 960, 740, 'Retest: 1 | 7 so far', tTal + 0.6, {
        tone: 'dark',
        size: 64,
      });
      s += Board.kid(
        t,
        'ahmed',
        { ...Cast.pose('handsOnHips'), face: 'determined', turn: 25 },
        { x: 130, a: tAh },
      );
      s += Board.kid(
        t,
        'talia',
        { ...Kids.holding('clipboard'), face: 'smug', turn: -20 },
        { x: 1790, a: tTal },
      );
      return s;
    },
  });
})();
