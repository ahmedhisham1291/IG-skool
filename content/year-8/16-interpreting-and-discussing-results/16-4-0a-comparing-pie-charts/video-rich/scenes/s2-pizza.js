// Scene 2, the idea: a small and a very big pizza, each cut into quarters. The same part, not the same
// amount. A pie chart is like that: a sector shows the proportion, not how many.
(() => {
  const W = Work;
  const { P, by, g, frac } = St;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tSm = S.said('A small one'),
        tBig = S.said('and a very'),
        tCut = S.said('Cut each'),
        t1 = S.said('Take one piece from the small'),
        q1 = S.said('That is a'),
        t2 = S.said('Take one piece from the big'),
        q2 = S.said('That is a quarter too'),
        tSame = S.said('The same part'),
        tBut = S.said('But is it'),
        tNo = S.said('No way'),
        tPie = S.said('Now look at'),
        tLike = S.said('It is like'),
        tSec = S.said('Each piece'),
        tShow = S.said('The sector shows'),
        tPro = S.said('That part is'),
        tSo = S.said('So a pie'),
        tNot = S.said('It does not'),
        tHow = S.said('To know how'),
        tSize = S.said('the size of'),
        tVot = S.said('For the votes');
      let s = Board.board(t);
      const old = 1 - W.fadeIn(t, tPie - 0.2);
      const cut = W.fadeIn(t, tCut, 0.8);
      const only = 1 - 0.75 * W.fadeIn(t, tBut);
      let a = '';
      a += g(
        W.fadeIn(t, tSm),
        Draw.pizza(430, 560, 150, { cut, pull: 80 * W.fadeIn(t, t1, 0.8), only }),
      );
      a += g(
        W.fadeIn(t, tBig),
        Draw.pizza(1120, 545, 330, { cut, pull: 90 * W.fadeIn(t, t2, 0.8), only }),
      );
      a += frac(t, q1, 650, 360, 1, 4, { size: 76 });
      a += frac(t, q2, 1560, 330, 1, 4, { size: 76 });
      a += HUD.timedPill(t, 640, 120, 'the same part: a quarter', tSame, {
        tone: 'green',
        size: 58,
        out: tBut - 0.1,
      });
      a += HUD.timedPill(t, 640, 120, 'the same amount to eat?', tBut, {
        tone: 'dark',
        size: 58,
        out: tNo - 0.1,
      });
      a += HUD.timedPill(t, 640, 120, 'No way!', tNo, { tone: 'red', size: 74 });
      s += g(old, a);
      s += g(
        old,
        Board.kid(
          t,
          'hana',
          by(t, [
            [0, P('present', 'happy', -15)],
            [tBut, P('think', 'thinking', -15)],
            [tNo, P('cheer', 'laughing', -10)],
          ]),
          {
            x: 1740,
            a: 0.4,
            h: 330,
          },
        ),
      );
      // the pie chart
      const NAMES = ['beach', 'museum', 'lake'];
      const on = W.fadeIn(t, tPie);
      s += g(
        on,
        Pie.chart({
          cx: 500,
          cy: 500,
          r: 330,
          angles: D.y8.angles,
          draw: K.ease.io(K.prog(t, tPie, 1)),
          text: (i) => NAMES[i],
          pull: (i) => (i === 0 ? 50 * W.fadeIn(t, tSec) : 0),
          dim: (i) => t > tShow && t < tSo && i !== 0,
        }),
      );
      s += g(
        W.fadeIn(t, tLike) * (1 - W.fadeIn(t, tSec - 0.1)),
        Draw.pizza(1300, 480, 250, { cut: 1 }),
      );
      const pill = (at, out, y, txt, tone, size = 58) =>
        HUD.timedPill(t, 1370, y, txt, at, { tone, size, out });
      s += pill(tSec, tSo - 0.1, 160, 'one piece = a sector', 'dark', 64);
      s += pill(tShow, tSo - 0.1, 320, 'what part of the whole?', 'brass');
      s += pill(tPro, tSo - 0.1, 470, 'that part = the proportion', 'green');
      s += pill(tSo, null, 160, 'a pie chart shows proportions', 'green', 56);
      s += pill(tNot, null, 310, 'not how many', 'red', 60);
      s += pill(tHow, null, 460, 'how many? You need the size', 'brass', 52);
      s += g(
        W.fadeIn(t, tSize) * (1 - W.fadeIn(t, tVot - 0.1)),
        Draw.pizza(1250, 700, 75, { cut: 1 }) + Draw.pizza(1500, 690, 150, { cut: 1 }),
      );
      s += pill(tVot, null, 640, 'the total number of students', 'dark', 56);
      return s;
    },
  });
})();
