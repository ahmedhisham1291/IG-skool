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
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -7.8], [-0.8, 1.75, -7.3], k1),
        tgt: [-0.8, 1.0, 3],
        fov: 42,
        cx: 470,
        cy: 600,
      });
      const R = Pl.classroom(C, t);
      const mPose =
        t < tB
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 30 }
          : { ...Kids.holding('marker'), face: 'explaining', turn: 30 };
      const hPose = {
        ...Kids.holding('phone'),
        face: t < tShare ? 'listening' : 'smug',
        turn: 25,
        headTilt: 5,
      };
      const nPose = {
        ...Cast.pose(t < tSo ? 'stand' : 'think'),
        face: t < tSo ? 'listening' : 'thinking',
        turn: 20,
      };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'nadeen', -2.6, 0.8, t, nPose),
          Kids.at(C, 'mohamed', -1.2, 0.4, t, mPose),
          Kids.at(C, 'hana', 0.2, 0.9, t, hPose),
        ]);
      s += Work.sheet(1040, 30, 840, 880, Work.fadeIn(t, 0.3, 0.6));
      s += HUD.T(1080, 82, 'Exam practice', {
        anchor: 'start',
        fam: 'Inter',
        weight: 500,
        size: 26,
        fill: Work.INK2,
      });
      s += Work.head(1080, 134, '', 'How the members mostly play', Work.fadeIn(t, tShow), {
        size: 34,
      });
      s += PIE.pie(t, {
        cx: 1250,
        cy: 400,
        r: 150,
        angles: [X.phone, 360 - X.phone],
        cols: TWO,
        at: { draw: tX, labels: tX + 1.6 },
        labelText: (i) => (i ? '' : `${X.phone}°`),
        title: 'Club X',
        hl: { i: 0, a: tAns + 1.5, col: Work.GREEN_D },
      });
      s += PIE.pie(t, {
        cx: 1670,
        cy: 400,
        r: 150,
        angles: [Y.phone, 360 - Y.phone],
        cols: TWO,
        at: { draw: tY, labels: tY + 1.6 },
        labelText: (i) => (i ? '' : `${Y.phone}°`),
        title: 'Club Y',
        hl: t > tSo ? { i: 0, a: tSo, col: Work.GREEN_D } : null,
      });
      s += PIE.legend(t, {
        a: tX + 1.0,
        names: ['Phone', 'Console or PC'],
        x: 1180,
        y: 630,
        gap: 300,
        cols: TWO,
      });
      if (t > tX + 0.8)
        s += `<g opacity="${Work.fadeIn(t, tX + 0.8).toFixed(3)}">${HUD.T(1250, 720, `${X.total} members`, { fam: 'Inter', weight: 600, size: 30 })}</g>`;
      if (t > tY + 0.8)
        s += `<g opacity="${Work.fadeIn(t, tY + 0.8).toFixed(3)}">${HUD.T(1670, 720, `${Y.total} members`, { fam: 'Inter', weight: 600, size: 30 })}</g>`;
      if (t > t16)
        s += `<g opacity="${Work.fadeIn(t, t16 + 0.6).toFixed(3)}">${HUD.T(1250, 790, `= ${X.n} phone players`, { size: 32, fill: Work.SKY_D })}</g>`;
      if (t > t30)
        s += `<g opacity="${Work.fadeIn(t, t30 + 0.6).toFixed(3)}">${HUD.T(1670, 790, `= ${Y.n} phone players`, { size: 32, fill: Work.SKY_D })}</g>`;
      s += HUD.card(t, {
        a: tAns,
        x: 50,
        y: 40,
        w: 880,
        title: 'Working',
        rows: [
          {
            a: tAns + 0.6,
            segs: [
              ['a  ', HUD.C.muted],
              ['144° > 120°: Club X', HUD.C.white],
            ],
            size: 38,
          },
          {
            a: tXn + 1.4,
            segs: [
              ['b  ', HUD.C.muted],
              ['X: 144/360 = 2/5', HUD.C.white],
            ],
            size: 38,
          },
          { a: t16 + 0.4, segs: [['    2/5 × 40 = 16', HUD.C.white]], size: 38, gap: 6 },
          { a: tYn + 1.4, segs: [['    Y: 120/360 = 1/3', HUD.C.white]], size: 38, gap: 10 },
          {
            a: t30 + 0.4,
            segs: [['    1/3 × 90 = 30: Club Y', HUD.C.successInk]],
            size: 38,
            gap: 6,
          },
        ],
      });
      s += HUD.timedPill(t, 1460, 860, 'Bigger share: X.  Bigger number: Y.', tShare, {
        tone: 'brass',
        size: 30,
      });
      return s;
    },
  });
})();
