// Scene 4, with me: back to the buses. Year 9: 160 students, Sokhna 135°. 135/360 = 3/8;
// one eighth of 160 is 20, so three eighths is 60. Year 8 had 80. More Year 8 students want
// Sokhna, even with the smaller sector.
(() => {
  const { ease, prog, mix } = K;
  Lesson.add({
    id: 's4',
    lines: [
      'Back to the buses. Your go, with me.',
      'Year 9 has one hundred and sixty students. Its Sokhna sector is one hundred and thirty-five degrees.',
      {
        text: 'What fraction of the circle is that? One hundred and thirty-five over three hundred and sixty is three eighths.',
        hold: 0.4,
      },
      {
        text: 'Three eighths of one hundred and sixty. One eighth is twenty, so three eighths is sixty.',
        hold: 0.4,
      },
      'Sixty Year 9 students want Sokhna. In Year 8, it was eighty.',
      { text: 'So more Year 8 students want Sokhna, even with the smaller sector.', hold: 0.4 },
      { text: "Nadeen's sector was bigger. Her number was not.", hold: 0.8 },
    ],
    draw(t, S) {
      const tY9 = S.said('Year 9 has'),
        tFrac = S.said('What fraction'),
        t38 = S.said('is three eighths'),
        tOf = S.said('Three eighths of'),
        t60 = S.said('so three eighths is sixty'),
        tSixty = S.said('Sixty Year 9'),
        tY8 = S.said('In Year 8'),
        tSo = S.said('So more Year 8'),
        tNad = S.said("Nadeen's sector");
      let s = Board.board(t, { label: 'Student council: school trip vote' });
      s += PIE.pie(t, {
        cx: 320,
        cy: 420,
        r: 230,
        fs: 50,
        angles: D.y8.angles,
        at: { draw: -3, labels: -3 },
        title: 'Year 8',
        total: '240 students',
        totalAt: -3,
      });
      s += PIE.pie(t, {
        cx: 850,
        cy: 420,
        r: 230,
        fs: 50,
        angles: D.y9.angles,
        at: { draw: -3, labels: -3 },
        title: 'Year 9',
        total: '160 students',
        totalAt: -3,
        hl: { i: 0, a: tY9 + 1.5, col: Work.BRASS_D },
      });
      s += PIE.legend(t, { a: -3, names: D.places, x: 160, y: 880, gap: 330 });
      if (t > tY8)
        s += `<g opacity="${Work.fadeIn(t, tY8 + 0.3).toFixed(3)}">${HUD.T(320, 800, 'Sokhna: 80', { size: 60, fill: Work.GREEN_D })}</g>`;
      if (t > tSixty)
        s += `<g opacity="${Work.fadeIn(t, tSixty).toFixed(3)}">${HUD.T(850, 800, 'Sokhna: 60', { size: 60, fill: Work.RED_D })}</g>`;
      s += HUD.card(t, {
        a: tFrac,
        x: 1150,
        y: 170,
        w: 690,
        title: 'Year 9, Sokhna',
        rows: [
          { a: t38, segs: [['135/360 = 3/8', HUD.C.white]], size: 62 },
          { a: tOf + 2.2, segs: [['160 ÷ 8 = 20', HUD.C.white]], size: 62 },
          { a: t60, segs: [['3 × 20 = 60 students', HUD.C.successInk]], size: 62 },
        ],
      });
      s += HUD.timedPill(t, 1380, 900, 'Bigger sector, fewer students', tSo, {
        tone: 'red',
        size: 40,
      });
      s += Board.kid(
        t,
        'mohamed',
        { ...Kids.holding('clipboard'), face: 'explaining', turn: -25 },
        { x: 1790, a: tFrac, out: tNad - 0.3 },
      );
      s += Board.kid(
        t,
        'nadeen',
        { ...Cast.pose('shrug'), face: 'deadpan', turn: -25 },
        { x: 1790, a: tNad },
      );
      return s;
    },
  });
})();
