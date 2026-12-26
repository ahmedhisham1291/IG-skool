// Scene 7, summary on the board: 5 miles is about 8 km, the two rules, the size check and the same
// unit rule; then the payoff at Seaview, 104 km later: the café is 5 miles away, and Omar knows
// that one.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Rd;
  const { sign: Sg, cafe: Cf } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tFive = S.said('Five miles is'),
        tA = S.said('Miles to kilometres'),
        tB = S.said('Kilometres to miles'),
        tC = S.said('Check the size'),
        tE = S.said('And to compare'),
        t104 = S.said('One hundred and four'),
        tLunch = S.said('Lunch is over'),
        tAsk = S.said('Omar asks'),
        tCafe = S.said('The sign says'),
        tNot = S.said('He does not need');
      const SW = t104 - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        s += ink(t, tFive, 960, 170, '5 miles ≈ 8 km', { anchor: 'middle', ...J(110, W.RED_D) });
        const tile = (x, y, w, h, a, end) => {
          const k = W.fadeIn(t, a, 0.4),
            on = t < end;
          return k <= 0
            ? ''
            : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS : W.LINE}" stroke-width="3" opacity="${k.toFixed(3)}"/>`;
        };
        s += tile(80, 220, 870, 350, tA, tB) + tile(970, 220, 870, 350, tB, tC);
        s += ink(t, tA, 130, 320, 'miles → km', J(72, W.BRASS_D));
        s += ink(t, tA + 0.9, 130, 460, '÷ 5,  then  × 8', J(92));
        s += ink(t, tB, 1020, 320, 'km → miles', J(72, W.SKY_D));
        s += ink(t, tB + 0.9, 1020, 460, '÷ 8,  then  × 5', J(92));
        s += tile(80, 592, 870, 324, tC, tE) + tile(970, 592, 870, 324, tE, SW);
        s += ink(t, tC, 130, 686, 'Check the size', J(64, W.GREEN_D));
        s +=
          ink(t, tC + 1, 130, 800, 'The number of km', J(58)) +
          ink(t, tC + 1, 130, 870, 'is always bigger.', J(58));
        s += ink(t, tE, 1020, 686, 'To compare', J(64, W.GREEN_D));
        s +=
          ink(t, tE + 0.8, 1020, 800, 'Use the same', J(58)) +
          ink(t, tE + 0.8, 1020, 870, 'unit first.', J(58));
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      // Seaview: the coach pulls in by the sea
      const go = K.ease.out(K.prog(t, SW, 2.6));
      let a = Rd.land(t, { sea: true, horizon: 430 }) + Rd.road(620, 130);
      a += Rd.coach(t, -900 + 1000 * go, 730, 800, { turn: go * 1400 });
      a += `<g opacity="${W.fadeIn(t, tCafe - 0.3, 0.5).toFixed(3)}">${Rd.sign(
        1330,
        250,
        470,
        330,
        [
          ['Café', 100],
          [`${Cf.miles} miles`, 100],
        ],
        { post: 230 },
      )}</g>`;
      const K1 = (id, pose, x, a0) => Board.kid(t, id, pose, { x, y: 945, h: 330, a: a0 });
      a += K1(
        'rehab',
        by(t, [
          [0, P('stand', 'happy', 20)],
          [tAsk, P('stand', 'listening', 30)],
          [tNot, P('stand', 'laughing', 25)],
        ]),
        420,
        t104 + 0.4,
      );
      a += K1(
        'omar',
        by(t, [
          [0, P('stand', 'excited', 15)],
          [tLunch, P('oops', 'worried', 15)],
          [tAsk, P('shrug', 'puzzled', 20)],
          [tCafe, P('think', 'thinking', 30)],
          [tNot, P('thumbsUp', 'smug', 15)],
        ]),
        800,
        t104 + 0.4,
      );
      a += K1(
        'layla',
        by(t, [
          [0, P('stand', 'happy', -20)],
          [tCafe, P('point', 'explaining', 25)],
          [tNot, P('stand', 'laughing', -20)],
        ]),
        1170,
        t104 + 0.4,
      );
      a += HUD.timedPill(t, 700, 110, `Seaview: ${Sg.km} km later`, t104 + 0.3, {
        size: 60,
        tone: 'dark',
      });
      a += HUD.timedPill(t, 700, 220, 'Lunch is over', tLunch, {
        size: 50,
        tone: 'red',
        out: tNot - 0.2,
      });
      a += HUD.timedPill(t, 800, 540, `${Cf.km} km!`, tNot + 0.5, { size: 60, tone: 'plain' });
      return s + `<g opacity="${k.toFixed(3)}">${a}</g>`;
    },
  });
})();
