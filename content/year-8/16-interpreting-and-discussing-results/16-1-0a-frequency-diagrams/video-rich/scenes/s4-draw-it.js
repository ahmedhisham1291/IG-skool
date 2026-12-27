// Scene 4, draw it: a line across with the classes, a line up for the frequency (to 10, because the
// biggest is 9); five blocks become the first bar, then 9, 4 and 2; gaps because pencils are
// counted (discrete data); the title and the labels of both axes.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, H, by, ink, g } = St;
  const BASE = 772,
    PX = 1560;
  const G = Bars({
    x: 250,
    y: BASE,
    w: 1000,
    h: 600,
    max: 10,
    step: 1,
    labels: D.classes.map(D.label),
    title: 'Pencils lost by 20 students',
    xTitle: 'Number of pencils lost',
    yTitle: 'Frequency (students)',
  });
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tAcross = S.said('Draw a line across'),
        tUnder = S.said('Under it'),
        tUp = S.said('Draw a line up'),
        tFr = S.said('This one is for'),
        tTen = S.said('It goes up to'),
        tBig = S.said('because the biggest'),
        t0 = S.said('Zero to four has'),
        t5 = S.said('So go up to five'),
        tBl = S.said('just like five'),
        tb = [
          t0,
          ...['Five to nine', 'Ten to fourteen', 'Fifteen to nineteen'].map((p) => S.said(p)),
        ],
        tSame = S.said('The bars all'),
        tGap = S.said('And there is a gap'),
        tWhy = S.said('Why'),
        tCo = S.said('Because pencils'),
        t4 = S.said('You can lose four'),
        tOr5 = S.said('or five'),
        t4h = S.said('four and a half'),
        tNo = S.said('There is nothing'),
        tLeave = S.said('so we leave'),
        tDis = S.said('Data that you'),
        tTitle = S.said('give it a title'),
        tLab = S.said('and label both'),
        tAx = S.said('An axis is'),
        tAny = S.said('Now anyone');
      const top = [tBl + 0.8, S.said('up to nine'), S.said('up to four'), S.said('up to two')];
      const until = (a, b) => W.fadeIn(t, a) * (1 - W.fadeIn(t, b));
      let a = G.scale(W.fadeIn(t, tTen));
      // the gaps between the bars
      for (let i = 0; i < 3; i++)
        a += g(
          until(tGap, tDis),
          `<rect x="${(G.X(i) + G.bw / 2 + 5).toFixed(1)}" y="560" width="${(G.slot - G.bw - 10).toFixed(1)}" height="208" rx="8" fill="${BL.GOLD}"/>`,
        );
      D.freq.forEach((v, i) => {
        a += G.bar(i, v, i ? K.ease.io(K.prog(t, top[i] - 0.15, 0.8)) : W.fadeIn(t, top[0], 0.5));
        a += g(
          until(i ? top[i] + 0.4 : top[0], tTitle),
          HUD.T(G.X(i), G.Y(v) - 20, String(v), { size: 60, fill: W.SKY_D }),
        );
        const on = t > tb[i] && t < (tb[i + 1] ?? tSame);
        a += G.name(i, W.fadeIn(t, tUnder + 0.5 + i * 0.35), on ? W.BRASS_D : W.INK);
        a += g(
          until(tSame, tGap),
          `<path d="M ${(G.X(i) - G.bw / 2).toFixed(1)} ${BASE - 26} h ${G.bw.toFixed(1)}" stroke="${W.RED_D}" stroke-width="11"/>`,
        );
      });
      // the five blocks slide in, stack up and become the first bar
      for (let r = 0; r < D.freq[0]; r++) {
        const u = K.ease.io(K.prog(t, t0 + 0.7 + r * 0.24, 0.8));
        a += BL.block(K.lerp(1400, G.X(0), u), BASE - r * 60, G.bw, 60, null, {
          k: until(t0 + 0.6 + r * 0.24, top[0] + 0.2),
          col: BL.GOLD,
        });
      }
      a += G.read(0, 5, until(t5, tb[1]));
      a += G.read(1, 9, until(top[1], tb[2]));
      a += G.read(2, 4, until(top[2], tb[3]));
      a += G.read(3, 2, until(top[3], tSame));
      const hot = t > tAx && t < tAny;
      const col = hot ? W.RED_D : W.INK,
        thick = hot ? 12 : 5;
      a += G.across(K.ease.io(K.prog(t, tAcross + 0.4, 0.9)), col, thick);
      a += G.up(K.ease.io(K.prog(t, tUp + 0.4, 0.9)), col, thick);
      a += G.title(W.fadeIn(t, tTitle + 0.3));
      a += G.xTitle(W.fadeIn(t, tLab + 0.3)) + G.yTitle(W.fadeIn(t, tLab + 0.9));
      let s = Board.board(t, { label: t < tTitle ? 'Draw the diagram' : '' }) + a;
      // the notes on the right
      const pill = (at, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, at, { tone, size, out });
      const note = (at, out, y, txt, o = {}) =>
        ink(t, at, PX, y, txt, { size: 46, anchor: 'middle', fill: W.INK2, out, ...o });
      s += pill(tUnder, tUp - 0.3, 250, 'one name for each bar', 'sky', 46);
      s += pill(tFr, t0 - 0.3, 250, 'Up: the frequency', 'dark', 56);
      s += note(S.said('the number of students'), t0 - 0.3, 360, 'the number of students');
      s += note(tBig, t0 - 0.3, 490, 'The biggest is 9,', { j: 1, size: 54, fill: W.INK });
      s += note(tBig + 0.5, t0 - 0.3, 560, 'so 10 is enough.', { j: 1, size: 54, fill: W.INK });
      s += pill(t0 + 1.9, tb[1] - 0.2, 250, '5 students', 'brass', 64);
      s += pill(tBl, tb[1] - 0.2, 390, '5 blocks high', 'sky', 58);
      [1, 2, 3].forEach((i) => {
        const out = (tb[i + 1] ?? tSame) - 0.3;
        s += pill(tb[i], out, 250, `${D.label(D.classes[i])} pencils`, 'brass', 60);
        s += pill(top[i], out, 390, `up to ${D.freq[i]}`, 'sky', 64);
      });
      s += pill(tSame, tGap - 0.3, 250, 'All the same width', 'red', 54);
      s += pill(tGap, tWhy - 0.3, 250, 'A gap between them', 'brass', 54);
      s += pill(tWhy, tDis - 0.2, 150, 'Why a gap?', 'dark', 62);
      s += note(tCo, tDis - 0.2, 280, 'Pencils are counted.', { j: 1, size: 54, fill: W.INK });
      s += g(
        until(t4, tDis - 0.2),
        g(W.fadeIn(t, t4 + 0.6), BL.block(PX - 200, 470, 120, 110, 4, { size: 72 })) +
          g(W.fadeIn(t, tOr5), BL.block(PX + 200, 470, 120, 110, 5, { size: 72 })) +
          g(
            W.fadeIn(t, t4h),
            HUD.T(PX, 440, '4½', { size: 80, fill: W.RED_D }) +
              `<path d="M ${PX - 66} 462 L ${PX + 66} 372" stroke="${W.RED_D}" stroke-width="10" stroke-linecap="round"/>`,
          ),
      );
      s += note(tNo, tDis - 0.2, 570, 'nothing in between');
      s += pill(tLeave, tDis - 0.2, 665, 'so we leave a space', 'brass', 48);
      s += pill(tDis, tTitle - 0.3, 260, 'Data you count', 'sky', 60);
      s += pill(S.said('is called discrete'), tTitle - 0.3, 410, 'Discrete data', 'dark', 74);
      s += pill(tTitle, tAny - 0.3, 200, '1. Title', 'dark', 58);
      s += pill(tLab, tAny - 0.3, 330, '2. Label both axes', 'dark', 54);
      s += pill(tAx, tAny - 0.3, 470, 'one line = one axis', 'red', 52);
      s += pill(tAny, null, 330, 'Easy to read!', 'green', 70);
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, H('pencil', 'determined', -25)],
          [tWhy, P('think', 'puzzled', -25)],
          [tCo, P('point', 'explaining', -25)],
          [tTitle, H('pencil', 'happy', -25)],
        ]),
        { x: 1770, a: 0.3, h: 215 },
      );
      return s;
    },
  });
})();
