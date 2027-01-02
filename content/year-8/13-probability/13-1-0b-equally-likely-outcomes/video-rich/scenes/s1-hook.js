// Scene 1, hook, at the camp: one slice of pizza, three kids, two dice. Everybody chooses a total;
// Hadeer says that all eleven totals have the same chance.
(() => {
  const W = Work;
  const { P, by } = St;
  const { die, roll, tile, group, vis } = Kit;
  Lesson.add({
    id: 's1',
    place: () => true,
    draw(t, S) {
      const tSlice = S.said('There is one slice'),
        tThree = S.said('and three hungry'),
        tDice = S.said('So Talia takes'),
        tEach = S.said('Everybody chooses'),
        tThrow = S.said('She throws both'),
        tAdd = S.said('and adds the'),
        tWin = S.said('If your total'),
        tH = S.said('Hadeer thinks'),
        tLow = S.said('two,', tH),
        tHigh = S.said('twelve', tH),
        tAll = S.said('That is eleven'),
        tSame = S.said('So every total'),
        tC12 = S.said('I choose twelve'),
        tC7 = S.said('Talia chooses'),
        tC10 = S.said('Eslam chooses'),
        tAsk = S.said('Is every total');
      let s = '';
      // the wide shot: the three friends
      const wide = tSlice - 0.1;
      if (t < wide + 0.5) {
        s += HUD.banner(t, 0.2, 'Equally likely outcomes', { y: 150, out: wide });
        [
          ['hadeer', 520, 20, 'happy'],
          ['talia', 960, 0, 'excited'],
          ['eslam', 1400, -20, 'laughing'],
        ].forEach(([id, x, turn, face], i) => {
          s += Board.kid(t, id, P(i === 1 ? 'wave' : 'stand', face, turn), {
            x,
            y: 935,
            h: 560,
            a: -1,
            out: wide,
          });
        });
      }
      // the last slice, then it waits at the side while the dice work
      const mv = K.ease.io(K.prog(t, tDice - 0.1, 0.8));
      s += group(
        vis(t, tSlice, tH - 0.2),
        Camp.pizza(K.lerp(960, 1215, mv), 850, K.lerp(660, 330, mv)),
      );
      s += HUD.timedPill(t, 960, 200, '1 slice left, 3 hungry people', tThree, {
        tone: 'dark',
        size: 60,
        out: tDice,
      });
      if (t > tDice && t < tH + 0.3) {
        const k = vis(t, tDice, tH - 0.1);
        const a = t < tThrow ? die(710, 640, 170, 6) : roll(t, tThrow, 0.9, 710, 640, 170, 3);
        const b = t < tThrow ? die(915, 640, 170, 1) : roll(t, tThrow + 0.1, 0.9, 915, 640, 170, 5);
        s += group(k, a + b);
        s += HUD.timedPill(t, 930, 400, '3 + 5 = 8', tAdd + 0.5, {
          tone: 'dark',
          size: 92,
          out: tH,
        });
        s += HUD.timedPill(t, 930, 190, 'Choose a total', tEach, {
          tone: 'sky',
          size: 62,
          out: tWin,
        });
        s += HUD.timedPill(t, 930, 190, 'Your total comes up: you win!', tWin, {
          tone: 'green',
          size: 60,
          out: tH,
        });
      }
      s += Board.kid(
        t,
        'talia',
        by(t, [
          [0, P('point', 'happy', 25)],
          [tWin, P('cheer', 'excited', 20)],
        ]),
        { x: 330, y: 935, h: 500, a: tDice, out: tH - 0.1 },
      );
      // the eleven totals, and who chooses which
      const kP = vis(t, tLow - 0.4);
      if (kP > 0) {
        s += W.sheet(480, 440, 1390, 330, kP);
        const tiles = Array.from({ length: 11 }, (_, i) => i + 2);
        const who = {
          12: [tC12, 'Hadeer', '#7A68C0'],
          7: [tC7, 'Talia', '#4F7A12'],
          10: [tC10, 'Eslam', '#B23434'],
        };
        tiles.forEach((n, i) => {
          const a = n === 2 ? tLow : n === 12 ? tHigh : tAll + 0.1 * (i - 1);
          const x = 555 + i * 121;
          const w = who[n],
            on = w && t > w[0];
          s += group(
            vis(t, a, null, 0.3),
            tile(x, 580, 104, 130, n, { size: 74, ring: on ? w[2] : null }),
          );
          if (w) s += group(vis(t, w[0]), HUD.T(x, 715, w[1], { size: 40, fill: w[2] }));
        });
        s += HUD.timedPill(t, 1175, 290, '11 different totals', tAll + 0.6, {
          tone: 'dark',
          size: 62,
          out: tSame,
        });
        s += HUD.bubble(t, tSame, 'Every total has the same chance.', 1060, 230, 420, 410, {
          size: 60,
          out: tAsk,
        });
        s += HUD.timedPill(t, 1175, 270, 'Really the same?', tAsk, { tone: 'brass', size: 76 });
      }
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, P('think', 'thinking', 25)],
          [tSame, P('count', 'explaining', 25)],
          [tC12, P('stand', 'smug', 25)],
          [tAsk, P('think', 'puzzled', 25)],
        ]),
        { x: 290, y: 935, h: 500, a: tH },
      );
      return s;
    },
  });
})();
