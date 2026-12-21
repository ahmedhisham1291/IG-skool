// Scene 1, hook: one place left in the Year 8 basketball final. Eslam: 84 points this season to
// Hadeer's 65. But Hadeer played 5 games and Eslam 7: totals from different numbers of games tell
// you very little. Compare with an average and the range.
// Scene mode first (docs/RICH_VIDEO_LAYOUT.md): basketball practice on the school court, full
// screen, the names and the facts written on the court as the voice says them; then the team
// sheet fills the board.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const { hadeer: Hd, eslam: Es } = D;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  // where each kid stands on the court (x, z in metres)
  const SPOT = { hadeer: [-1.7, 0.5], eslam: [0, 0.1], aya: [1.7, 0.5] };
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tThu = S.said('The Year eight team'),
        tPlace = S.said('and there is one place'),
        tTwo = S.said('Two players want it'),
        tHadN = S.said('Hadeer and Eslam'),
        tEsN = S.said('Eslam.', tHadN),
        tAya = S.said('Aya is captain'),
        tCase = S.said('Eslam has already'),
        tPts = S.said('Eighty-four points'),
        tHad = S.said('Hadeer has sixty-five'),
        tDone = S.said('Done'),
        tNot = S.said('Aya is not done'),
        tFive = S.said('Hadeer played five'),
        tSeven = S.said('Eslam played seven'),
        tLittle = S.said('Comparing totals'),
        tFair = S.said('To compare two sets');
      const SWITCH = tCase - 0.3;
      let s = '';
      // the court, full screen, with the kids at practice
      if (t < SWITCH + 0.6) {
        const k1 = K.ease.io(K.prog(t, 0, SWITCH));
        const C = W3.cam({
          pos: K.mix([0.3, 1.35, -4.4], [0, 1.3, -3.8], k1),
          tgt: [0, 1.75, 3],
          fov: 50,
          cx: 960,
          cy: 560,
        });
        const R = Pl.court(C, t, { ballX: 3.2, ballZ: 1.4 });
        // Eslam spins the ball in his hand; Hadeer waves when she is named; Aya reads her
        // clipboard, then looks up from it to decide.
        const spin = {
          svg: `<g transform="rotate(${((t * 260) % 360).toFixed(1)})">${Kids.PROPS.ball}</g>`,
        };
        const poses = {
          hadeer: by(t, [
            [0, P('stand', 'listening', 15)],
            [tHadN, P('wave', 'happy', 15)],
            [tEsN + 0.6, P('handsOnHips', 'determined', 15)],
          ]),
          eslam: by(t, [
            [0, { ...H('ball', 'happy', 10), props: spin }],
            [tEsN, { ...H('ball', 'smug', 10), props: spin }],
          ]),
          aya: by(t, [
            [0, H('clipboard', 'thinking', -20, { headTilt: 10 })],
            [tAya, H('clipboard', 'determined', -35)],
          ]),
        };
        const kids = Kids.ids.map((id) => Kids.at(C, id, SPOT[id][0], SPOT[id][1], t, poses[id]));
        s += R.bg + W3.paint([...R.items, ...kids]);
        // the facts, written on the court as they are said
        s += HUD.timedPill(t, 520, 120, 'Thursday: the final', tThu, { tone: 'dark', size: 48 });
        s += HUD.timedPill(t, 1400, 120, 'One place left', tPlace, { tone: 'brass', size: 48 });
        const tag = (id, at, text, col) => {
          const kid = kids[Kids.ids.indexOf(id)];
          return HUD.timedPill(t, kid.head.x, kid.head.y - 90, text, at, { tone: col, size: 44 });
        };
        s += tag('hadeer', tHadN, 'Hadeer', 'plain');
        s += tag('eslam', tEsN, 'Eslam', 'sky');
        s += tag('aya', tAya, 'Aya: captain', 'dark');
        s += HUD.banner(t, 0.3, 'Comparing with averages and range', {
          size: 64,
          y: 120,
          x: 960,
          out: tThu - 0.2,
        });
      }
      const kb = Board.fi(t, SWITCH, 0.6);
      if (kb <= 0) return s;
      let a = Board.board(t, { label: 'Team sheet: Thursday final' });
      a += HUD.T(960, 160, 'One place left: Hadeer or Eslam?', { size: 60, fill: W.INK });
      [
        [520, 'Hadeer', Ch.COL[1], Hd, tHad, tFive],
        [1400, 'Eslam', Ch.COL[0], Es, tPts, tSeven],
      ].forEach(([x, name, col, P0, tP, tG]) => {
        a += HUD.T(x, 290, name, { size: 72, fill: col });
        a += ink(t, tP, x, 420, `${P0.total} points`, { anchor: 'middle', ...J(100) });
        a += ink(t, tG, x, 520, `in ${P0.n} games`, { anchor: 'middle', ...J(60, W.BRASS_D) });
      });
      a += `<path d="M 960 230 V 560" stroke="${W.LINE}" stroke-width="3"/>`;
      a += HUD.timedPill(t, 1400, 600, 'Done.', tDone, { tone: 'sky', size: 44, out: tNot });
      a += ink(
        t,
        tLittle,
        960,
        660,
        'Totals from different numbers of games tell you very little.',
        {
          anchor: 'middle',
          size: 46,
          fill: W.RED_D,
          weight: 600,
        },
      );
      a += ink(t, tFair + 0.4, 960, 760, 'To compare fairly, use two numbers for each:', {
        anchor: 'middle',
        size: 44,
        fill: W.INK2,
      });
      a += ink(t, S.said('an average', tFair), 720, 870, 'an average', {
        anchor: 'middle',
        ...J(72, W.SKY_D),
      });
      a += ink(t, S.said('and the range', tFair), 1240, 870, '+  the range', {
        anchor: 'middle',
        ...J(72, W.BRASS_D),
      });
      // one small kid at a time
      const ePose = by(t, [
        [0, P('count', 'smug', -25)],
        [tDone, P('armsFolded', 'smug', -25)],
      ]);
      a += Board.kid(t, 'eslam', ePose, { x: 1800, a: SWITCH + 0.4, out: tNot - 0.3 });
      a += Board.kid(t, 'aya', H('clipboard', 'determined', 25), {
        x: 130,
        a: tNot,
        out: tFair + 2,
      });
      return s + `<g opacity="${kb.toFixed(3)}">${a}</g>`;
    },
  });
})();
