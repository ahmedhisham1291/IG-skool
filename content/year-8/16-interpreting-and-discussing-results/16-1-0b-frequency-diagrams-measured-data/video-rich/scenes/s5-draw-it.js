// Scene 5, draw it: the line across is a number line with the class ends marked, the bars grow one
// by one from wall to wall and touch; then the title, the labels and what the diagram says.
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, H, by, ink, g } = St;
  const PX = 1560;
  const G = Hist({ x: 230, y: 760, w: 1010, h: 570, max: 6, title: 'Time to get up, 12 friends' });
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tNow = S.said('the line across is'),
        tBec = S.said('because time'),
        tm = ['zero five ten', 'five ten', 'ten fifteen', 'fifteen twenty', 'twenty The'].map((p) =>
          S.said(p),
        ),
        tWall = S.said('The numbers sit'),
        tUp = S.said('The line up is'),
        tb = ['First bar', 'Second bar', 'Third bar', 'Last bar'].map((p) => S.said(p)),
        tf = ['From zero', 'From five', 'From ten', 'From fifteen'].map((p) => S.said(p)),
        tu = ['up to four', 'up to five', 'up to two', 'up to one'].map((p) => S.said(p)),
        tSt = S.said('It starts right'),
        tTo = S.said('So the two'),
        tTi = S.said('Add a title'),
        tLa = S.said('Label the line across'),
        tLu = S.said('Label the line up'),
        tRe = S.said('Now read it'),
        tTall = S.said('The tallest bar'),
        tMost = S.said('So most often'),
        tLone = S.said('And this lonely');
      const until = (a, b) => W.fadeIn(t, a) * (1 - W.fadeIn(t, b));
      let a = G.scale(W.fadeIn(t, tUp));
      D.freq.forEach((n, c) => {
        const gold =
          (t > tb[c] && t < (tb[c + 1] ?? tTi)) ||
          (c === 1 && t > tTall && t < tLone) ||
          (c === 3 && t > tLone);
        a += G.bar(c, n, K.ease.io(K.prog(t, tu[c] - 0.1, 0.8)), gold ? BL.GOLD : BL.COL);
        a += g(
          until(tu[c] + 0.4, tTi),
          HUD.T((G.X(D.classes[c][0]) + G.X(D.classes[c][1])) / 2, G.Y(n) - 20, String(n), {
            size: 60,
            fill: W.SKY_D,
          }),
        );
        a += G.read(c, n, until(tu[c], tb[c + 1] ?? tTi));
      });
      a += G.across(K.ease.io(K.prog(t, tNow + 0.2, 1.1)));
      a += G.up(K.ease.io(K.prog(t, tUp + 0.2, 0.9)));
      G.marks.forEach((v, i) => {
        const c = tf.findIndex((x, k) => t > x && t < tu[k]);
        const hot =
          (c >= 0 && D.classes[c].includes(v)) ||
          (t > tWall && t < tUp) ||
          (v === 5 && t > tSt && t < tTo);
        a += G.mark(v, W.fadeIn(t, tm[i]), hot ? W.RED_D : W.INK);
      });
      // the shared side of the first two bars
      a += g(
        until(tSt, tb[2] - 0.2),
        `<path d="M ${G.X(5).toFixed(1)} 760 V ${G.Y(4).toFixed(1)}" stroke="${W.RED_D}" stroke-width="13" stroke-linecap="round"/>`,
      );
      a += G.title(W.fadeIn(t, tTi + 0.3)) + G.xTitle(W.fadeIn(t, tLa + 0.3));
      a += G.yTitle(W.fadeIn(t, tLu + 0.3));
      let s = Board.board(t, { label: t < tTi ? 'Draw the diagram' : '' }) + a;
      const pill = (at, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, at, { tone, size, out });
      const note = (at, out, y, txt, o = {}) =>
        ink(t, at, PX, y, txt, { size: 46, anchor: 'middle', fill: W.INK2, out, ...o });
      s += pill(tNow, tUp - 0.3, 220, 'A number line', 'dark', 64);
      s += note(tBec, tUp - 0.3, 340, 'time runs on');
      s += note(tBec + 0.5, tUp - 0.3, 400, 'without a break');
      s += pill(tWall, tUp - 0.3, 520, 'numbers at the walls', 'red', 50);
      s += pill(tUp, tb[0] - 0.3, 220, 'Up: the frequency', 'dark', 56);
      s += note(S.said('the number of friends'), tb[0] - 0.3, 340, 'the number of friends');
      D.freq.forEach((n, c) => {
        const out = (tb[c + 1] ?? tTi) - 0.3;
        s += pill(tf[c], out, 220, D.label(D.classes[c]), 'brass', 66);
        s += pill(tu[c], out, 360, `up to ${n}`, 'sky', 64);
      });
      s += pill(tTo, tb[2] - 0.3, 500, 'The bars touch', 'dark', 60);
      s += pill(tTi, tRe - 0.3, 200, '1. Title', 'dark', 58);
      s += pill(tLa, tRe - 0.3, 330, '2. Label both lines', 'dark', 52);
      s += pill(tRe, tTall - 0.1, 220, 'Read it', 'dark', 72);
      s += pill(tTall, null, 220, 'tallest: 5 to 10', 'brass', 60);
      s += note(tMost, null, 350, 'Most often:', { j: 1, size: 54, fill: W.INK });
      s += note(tMost + 0.6, null, 424, '5 to 10 minutes', { j: 1, size: 60, fill: W.INK });
      s += HUD.bubble(t, tLone + 0.5, 'Hello!', 1460, 580, 1640, 690, { size: 54 });
      s += Board.kid(t, 'eslam', P('wave', 'happy', -20), { x: 1720, a: tLone, h: 270 });
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, H('pencil', 'determined', -25)],
          [tRe, P('point', 'explaining', -25)],
        ]),
        { x: 1770, a: 0.4, out: tLone - 0.4, h: 215 },
      );
      return s;
    },
  });
})();
