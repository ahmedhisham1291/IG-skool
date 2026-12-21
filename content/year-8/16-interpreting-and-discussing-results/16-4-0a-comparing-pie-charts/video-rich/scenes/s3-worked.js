// Scene 3, worked example at exam level: two gaming clubs. Club X: 40 members, phone sector
// 144°; Club Y: 90 members, phone sector 120°. (a) greater proportion: compare the angles, X.
// (b) more phone players: X 144/360 = 2/5 of 40 = 16; Y 120/360 = 1/3 of 90 = 30. Y.
(() => {
  const { ease, prog, mix } = K;
  const X = D.clubX,
    Y = D.clubY;
  const TWO = ['#3E7CB1', '#B9C6D8'];
  Lesson.add({
    id: 's3',
    lines: [
      'Now an exam-style question.',
      'The pie charts show how the members of two gaming clubs mostly play.',
      'Club X has forty members. Its phone sector is one hundred and forty-four degrees.',
      {
        text: 'Club Y has ninety members. Its phone sector is one hundred and twenty degrees.',
        hold: 0.4,
      },
      'Part A: which club has the greater proportion of phone players?',
      {
        text: 'Proportions are the angles. One hundred and forty-four is bigger than one hundred and twenty, so Club X.',
        hold: 0.4,
      },
      'Part B: which club has more phone players? Show your working.',
      'Now you need numbers. Club X: one hundred and forty-four over three hundred and sixty is two fifths.',
      { text: 'Two fifths of forty is sixteen phone players.', hold: 0.3 },
      {
        text: 'Club Y: one hundred and twenty over three hundred and sixty is one third. One third of ninety is thirty.',
        hold: 0.4,
      },
      'So Club Y has more phone players, even though its sector is smaller.',
      { text: 'Club X has the bigger share. Club Y has the bigger number.', hold: 0.8 },
    ],
    draw(t, S) {
      const tShow = S.said('The pie charts show'),
        tX = S.said('Club X has forty'),
        tY = S.said('Club Y has ninety'),
        tA = S.said('Part A'),
        tAns = S.said('Proportions are'),
        tB = S.said('Part B'),
        tXn = S.said('Now you need'),
        t16 = S.said('Two fifths of forty'),
        tYn = S.said('Club Y: one hundred'),
        t30 = S.said('One third of ninety'),
        tSo = S.said('So Club Y has'),
        tShare = S.said('Club X has the bigger');
      let s = Board.board(t, { label: 'Exam practice' });
      s += Work.head(
        88,
        140,
        '',
        'How the members of two gaming clubs mostly play',
        Work.fadeIn(t, tShow),
        { size: 44 },
      );
      const lab = (a) => (i) => (i ? '' : `${a}°`);
      s += PIE.pie(t, {
        cx: 320,
        cy: 450,
        r: 230,
        fs: 50,
        angles: [X.phone, 360 - X.phone],
        cols: TWO,
        at: { draw: tX, labels: tX + 1.6 },
        labelText: lab(X.phone),
        title: 'Club X',
        total: `${X.total} members`,
        totalAt: tX + 0.8,
        hl: { i: 0, a: tAns + 1.5, col: Work.GREEN_D },
      });
      s += PIE.pie(t, {
        cx: 850,
        cy: 450,
        r: 230,
        fs: 50,
        angles: [Y.phone, 360 - Y.phone],
        cols: TWO,
        at: { draw: tY, labels: tY + 1.6 },
        labelText: lab(Y.phone),
        title: 'Club Y',
        total: `${Y.total} members`,
        totalAt: tY + 0.8,
        hl: t > tSo ? { i: 0, a: tSo, col: Work.GREEN_D } : null,
      });
      s += PIE.legend(t, {
        a: tX + 1.0,
        names: ['Phone', 'Console or PC'],
        x: 240,
        y: 890,
        gap: 400,
        cols: TWO,
      });
      if (t > t16)
        s += `<g opacity="${Work.fadeIn(t, t16 + 0.6).toFixed(3)}">${HUD.T(320, 820, `= ${X.n} phone players`, { size: 50, fill: Work.SKY_D })}</g>`;
      if (t > t30)
        s += `<g opacity="${Work.fadeIn(t, t30 + 0.6).toFixed(3)}">${HUD.T(850, 820, `= ${Y.n} phone players`, { size: 50, fill: Work.SKY_D })}</g>`;
      s += HUD.card(t, {
        a: tA,
        x: 1150,
        y: 170,
        w: 690,
        title: 'Working',
        rows: [
          {
            a: tAns + 0.6,
            segs: [
              ['a  ', HUD.C.muted],
              ['144° > 120°: Club X', HUD.C.white],
            ],
            size: 50,
          },
          {
            a: tXn + 1.4,
            segs: [
              ['b  ', HUD.C.muted],
              ['X: 144/360 = 2/5', HUD.C.white],
            ],
            size: 50,
          },
          { a: t16 + 0.4, segs: [['    2/5 × 40 = 16', HUD.C.white]], size: 50, gap: 8 },
          { a: tYn + 1.4, segs: [['    Y: 120/360 = 1/3', HUD.C.white]], size: 50, gap: 12 },
          {
            a: t30 + 0.4,
            segs: [['    1/3 × 90 = 30: Club Y', HUD.C.successInk]],
            size: 50,
            gap: 8,
          },
        ],
      });
      s += HUD.timedPill(t, 1380, 900, 'Bigger share: X.  Bigger number: Y.', tShare, {
        tone: 'brass',
        size: 36,
      });
      s += Board.kid(
        t,
        'mohamed',
        { ...Kids.holding('marker'), face: 'explaining', turn: -25 },
        { x: 1790, a: tB, out: tShare - 0.3 },
      );
      return s;
    },
  });
})();
