// Scene 3: which one is best here? Only one friend gets 100 or more; 50 is the bottom; the median 70 has
// three below and three above.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const X = (v) => 130 + (v - 30) * 5.7,
    Y0 = 740;
  const up = (i) => D.inOrder.slice(0, i).filter((v) => v === D.inOrder[i]).length;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tLk = S.said('Look at'),
        tHow = S.said('How many'),
        t1 = S.said('Only one'),
        t6 = S.said('The other six'),
        tPull = S.said('That one friend'),
        tMum = S.said('Now look at'),
        tNob = S.said('Nobody gets'),
        tBot = S.said('So fifty'),
        tMed = S.said('And the median'),
        tMid = S.said('Seventy is'),
        tL = S.said('Three get less'),
        tR = S.said('and three get'),
        tBest = S.said('So here'),
        tFar = S.said('When one value'),
        tSor = S.said('Sorry'),
        tEs = S.said('Eslam chose');
      let s = Board.board(t);
      s += `<path d="M 90 ${Y0} H 1800" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>`;
      for (let v = 50; v <= 300; v += 50)
        s += `<path d="M ${X(v)} ${Y0} v 20" stroke="${W.INK}" stroke-width="6"/>${HUD.T(X(v), Y0 + 70, String(v), { size: 46 })}`;
      s += HUD.T(1800, Y0 + 130, 'pounds a week', {
        size: 36,
        anchor: 'end',
        fam: 'Inter',
        weight: 500,
        fill: W.INK2,
      });
      D.inOrder.forEach((v, i) => {
        const k = K.pop(t, 0.4 + i * 0.1, 0.3);
        if (k <= 0) return;
        let fill = '#E8B33F';
        if (t > t1 && t < tMum) fill = v >= 100 ? '#F08D7E' : t > t6 ? '#8EC5EE' : fill;
        else if (t > tMum && t < tMed) fill = v === 50 ? '#7FD1B0' : fill;
        else if (t > tMed && t < tFar)
          fill =
            v === 70
              ? '#7FD1B0'
              : v < 70 && t > tL
                ? '#8EC5EE'
                : v > 70 && t > tR
                  ? '#F0A35E'
                  : fill;
        else if (t > tFar) fill = v === 300 ? '#F08D7E' : fill;
        s += `<circle cx="${X(v)}" cy="${Y0 - 30 - up(i) * 52}" r="${(24 * k).toFixed(1)}" fill="${fill}" stroke="#0A1A30" stroke-width="5"/>`;
      });
      const flag = (v, x, y, txt, tone, col, on) =>
        `<g opacity="${on ? 1 : 0.35}"><path d="M ${X(v)} ${Y0} V ${v === 50 ? Y0 - 120 : Y0 - 70} L ${x} ${y + 42}" fill="none" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>${HUD.pill(x, y, txt, 1, { ...HUD.tones[tone], size: 52 })}</g>`;
      s += g(
        W.fadeIn(t, 0.9),
        flag(50, 240, 440, 'mode 50', 'green', W.GREEN_D, t < tLk || (t > tMum && t < tMed)) +
          flag(70, 520, 330, 'median 70', 'sky', W.SKY_D, t < tLk || t > tMed) +
          flag(100, 800, 440, 'mean 100', 'red', W.RED_D, t < tMum || t > tFar),
      );
      const u = K.ease.io(K.prog(t, tPull + 0.4, 1.4));
      s += g(
        W.fadeIn(t, tPull) * (1 - W.fadeIn(t, tMum - 0.1)),
        `<path d="M ${X(300) - 40} 660 C ${X(270)} 540 ${X(220)} 470 ${K.lerp(X(290), 960, u).toFixed(0)} 445" fill="none" stroke="${W.RED_D}" stroke-width="10" stroke-dasharray="20 14"/>` +
          HUD.pill(1330, 420, 'pulls it up', 1, { ...HUD.tones.red, size: 50 }),
      );
      const pill = (a, out, txt, tone, size = 60, x = 800, y = 130) =>
        HUD.timedPill(t, x, y, txt, a, { tone, size, out });
      s += pill(0.5, tLk - 0.1, 'Which one is best here?', 'dark');
      s += pill(tLk, tHow - 0.1, 'Aya’s 100', 'red');
      s += pill(tHow, t1 - 0.1, 'who gets 100 or more?', 'dark');
      s += pill(t1, t6 - 0.1, 'only 1 of 7', 'red', 66);
      s += pill(t6, tPull - 0.1, '6 get less', 'sky', 66);
      s += pill(tPull, tMum - 0.1, 'the 300 pulls the mean up', 'red');
      s += pill(tMum, tNob - 0.1, 'Mum’s 50', 'green');
      s += pill(tNob, tBot - 0.1, 'nobody gets less', 'green');
      s += pill(tBot, tMed - 0.1, 'the bottom, not a normal value', 'red', 54);
      s += pill(tMed, tMid - 0.1, 'the median?', 'dark');
      s += pill(tMid, tBest - 0.1, '70 is in the middle', 'sky');
      s += pill(tL, tFar - 0.1, '3 less', 'sky', 50, 262, 590);
      s += pill(tR, tFar - 0.1, '3 more', 'brass', 50, 900, 590);
      s += pill(tBest, tFar - 0.1, 'here, the median is best', 'green', 66);
      s += pill(tFar, tSor - 0.1, 'one value far away: careful with the mean', 'red', 50);
      s += pill(tSor, tEs - 0.1, 'Sorry, Aya', 'plain');
      s += pill(tEs, null, 'Eslam chose the best one', 'green');
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, P('think', 'thinking', -15)],
          [tBest, P('stand', 'happy', -10)],
          [tEs, P('cheer', 'happy', -10)],
        ]),
        { x: 1190, a: 0.4, h: 215, y: 738 },
      );
      return s;
    },
  });
})();
