// Scene 5, the common mistake: the highest point is only the highest one we measured. 08:00 16, 12:00
// 24, 16:00 23, 20:00 18; but at 14:00 it was 26. And how many points are enough?
(() => {
  const W = Work;
  const { P, H, by, g } = St;
  const G = Graphs.air;
  const A = D.air.map((v, i) => [D.hours[i], v]);
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tAya = S.said('Aya measures'),
        at = ['sixteen degrees', 'twenty-four At', 'twenty-three At', 'eighteen Noha'].map((p) =>
          S.said(p),
        ),
        tN = S.said('Noha says'),
        tH = S.said('the hottest time'),
        tCan = S.said('Can she be'),
        tOnce = S.said('Aya looked'),
        tTwo = S.said("at two o'clock"),
        t26 = S.said('It said twenty-six'),
        tSo = S.said('So the highest'),
        tBet = S.said('Between the points'),
        tSec = S.said('Should we measure'),
        tNo = S.said('No In one'),
        tNum = S.said('three thousand'),
        tYear = S.said('You would draw'),
        tEn = S.said('Choose enough');
      let s = Board.board(t, { label: t < tAya ? 'A mistake that is easy to make' : '' });
      const k = W.fadeIn(t, tAya - 0.2);
      let a = Graphs.axes(G);
      const many = W.fadeIn(t, tNum) * (1 - W.fadeIn(t, tEn - 0.1));
      a += g(1 - 0.8 * many, Graphs.series(t, G, A, { at, tj: at[3] + 0.5, d: 1, col: W.SKY_D }));
      // 3600 points in one hour: a thick black band of dots
      if (many > 0) {
        let d = '';
        const n = Math.floor(420 * K.prog(t, tNum, 2.4));
        for (let i = 0; i < n; i++)
          d += `M ${(G.X(12) + ((i * 9.1) % (G.X(16) - G.X(12)))).toFixed(1)} ${(G.Y(24.5 + 1.3 * Math.sin(i * 1.7)) + ((i * 37) % 60) - 30).toFixed(1)} h 0.1 `;
        a += g(many, `<path d="${d}" stroke="${W.INK}" stroke-width="13" stroke-linecap="round"/>`);
      }
      a += at
        .map((x, i) =>
          g(
            W.fadeIn(t, x + 0.1) * (1 - many),
            HUD.T(G.X(A[i][0]), G.Y(A[i][1]) + (i === 1 ? 92 : 66), `${A[i][1]}°`, {
              size: 48,
              fill: W.SKY_D,
            }),
          ),
        )
        .join('');
      a += g(
        W.fadeIn(t, tH) * (1 - W.fadeIn(t, tSec - 0.1)),
        `<circle cx="${G.X(12)}" cy="${G.Y(24)}" r="38" fill="none" stroke="${W.RED_D}" stroke-width="8"/>`,
      );
      const e = W.fadeIn(t, t26) * (1 - many);
      a += g(
        W.fadeIn(t, tTwo) * (1 - many),
        `<path d="M ${G.X(14)} ${G.y} V ${G.Y(26)}" stroke="${W.BRASS_D}" stroke-width="6" stroke-dasharray="14 10"/>` +
          HUD.T(G.X(14), G.y + 54, '14:00', { size: 44, fill: W.BRASS_D }),
      );
      a += g(
        e,
        `<circle cx="${G.X(14)}" cy="${G.Y(26)}" r="${(22 * K.pop(t, t26, 0.4)).toFixed(1)}" fill="#C8504F" stroke="${W.INK}" stroke-width="5"/>` +
          HUD.T(G.X(14) + 66, G.Y(26) - 26, '26°', { size: 66, fill: W.RED_D }),
      );
      s += g(k, a);
      s += g(1 - W.fadeIn(t, tAya - 0.2), Draw.thermo(960, 720, 1.4, 0.55 + 0.1 * Math.sin(t)));
      const pill = (a_, out, y, txt, tone, size = 50) =>
        HUD.timedPill(t, 1590, y, txt, a_, { tone, size, out });
      s += pill(tAya, tN - 0.1, 170, 'every 4 hours', 'dark', 56);
      s += HUD.bubble(t, tH, '12:00 was the hottest!', 1560, 250, 1700, 600, {
        size: 46,
        out: tCan - 0.1,
      });
      s += pill(tCan, tOnce - 0.1, 170, 'Can she be sure?', 'dark', 52);
      s += pill(tOnce, tSo - 0.1, 170, 'one more look', 'dark', 54);
      s += pill(t26, tSo - 0.1, 290, 'hotter: 26°!', 'red', 58);
      s += pill(tSo, tSec - 0.1, 170, 'the highest we measured', 'red', 42);
      s += pill(tBet, tSec - 0.1, 290, 'between: we don’t know', 'brass', 42);
      s += pill(tSec, tEn - 0.1, 170, 'every second?', 'dark', 56);
      s += pill(tNo, tEn - 0.1, 290, 'No!', 'red', 70);
      s += pill(tNum, tEn - 0.1, 420, '3600 points an hour', 'brass', 46);
      s += pill(tYear, tEn - 0.1, 530, 'until next year...', 'sky', 46);
      s += pill(tEn, null, 170, 'enough points', 'dark', 56);
      s += pill(tEn + 0.9, null, 290, 'to show the shape', 'green', 50);
      s += pill(S.said('and not too many'), null, 410, 'and not too many', 'brass', 50);
      s += Board.kid(
        t,
        'aya',
        by(t, [
          [0, P('point', 'happy', -20)],
          [tCan, P('think', 'thinking', -20)],
          [t26, P('point', 'happy', -20)],
          [tNum, H('pencil', 'surprised', -20)],
          [tEn, P('explain', 'happy', -15)],
        ]),
        { x: 1470, a: tAya, h: 280 },
      );
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('stand', 'proud', -20)],
          [tCan, P('stand', 'thinking', -20)],
          [t26, P('stand', 'surprised', -20)],
          [tSo, P('stand', 'happy', -15)],
        ]),
        { x: 1730, a: tN, h: 280 },
      );
      return s;
    },
  });
})();
