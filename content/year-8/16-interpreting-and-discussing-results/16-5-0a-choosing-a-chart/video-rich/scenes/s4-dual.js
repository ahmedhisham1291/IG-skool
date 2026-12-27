// Scene 4, question two: which class likes robotics more? The total bar cannot tell, so every bar is
// split into 8A and 8B, side by side, with two colours and a key. A dual bar chart compares two sets.
(() => {
  const W = Work;
  const C = Charts;
  const { P, by, ink, g } = St;
  const O = {
    x: 190,
    y: 800,
    w: 1080,
    h: 560,
    max: 20,
    step: 5,
    a: D.a,
    b: D.b,
    names: D.clubs,
    up: 'Votes',
    fill: 0.72,
  };
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tQ = S.said('Which class likes'),
        tLook = S.said('Look at our'),
        t15 = S.said('It says fifteen'),
        tFrom = S.said('But fifteen'),
        tCant = S.said("The bar can't"),
        tSplit = S.said("So let's split"),
        t4 = S.said('Four votes'),
        t11 = S.said('Eleven came'),
        tSide = S.said('Stand the two'),
        tSee = S.said('Now you can'),
        tB = S.said('Eight B likes'),
        tSame = S.said('Do the same'),
        tc = [S.said('Chess seven'), S.said('Drama five'), S.said('Football eight'), tSplit],
        tCol = S.said('We need two'),
        tKey = S.said('and a key'),
        tThis = S.said('This is called'),
        tDual = S.said('Dual means'),
        tJob = S.said('Its job is');
      const side = (i) =>
        i === 3 ? K.ease.io(K.prog(t, tSide + 0.2, 1.1)) : K.ease.io(K.prog(t, tc[i] + 0.1, 1));
      const colour = (i) =>
        i === 3
          ? K.ease.out(K.prog(t, tSplit + 0.3, 0.7))
          : K.ease.out(K.prog(t, tc[i] - 0.3, 0.5));
      let s = Board.board(t);
      s += HUD.timedPill(t, 760, 110, 'Which class likes robotics more, 8A or 8B?', tQ, {
        tone: 'dark',
        size: 56,
      });
      let a = C.frame(O);
      const rob = t > tLook && t < tSame;
      if (rob)
        a += `<rect x="${C.spot(O, 3).cx - 130}" y="180" width="260" height="700" rx="24" fill="#FBF4E6"/>`;
      a += C.bars(O, { side, colour }) + C.axes(O);
      D.clubs.forEach((_, i) => {
        const p = C.spot(O, i),
          u = side(i);
        a += g(
          1 - colour(i),
          HUD.T(p.cx, p.y(D.total[i]) - 22, String(D.total[i]), { size: 62, fill: W.SKY_D }),
        );
        const inBar = i === 3 ? W.fadeIn(t, t4) * (1 - K.prog(t, tSide, 0.3)) : 0;
        a += g(inBar, HUD.T(p.cx, p.y(D.a[3] / 2) + 20, '4', { size: 60 }));
        a += g(
          i === 3 ? W.fadeIn(t, t11) * (1 - K.prog(t, tSide, 0.3)) : 0,
          HUD.T(p.cx, p.y(D.a[3] + D.b[3] / 2) + 20, '11', { size: 60 }),
        );
        a += g(
          u >= 1 ? 1 : 0,
          HUD.T(p.left, p.y(D.a[i]) - 18, String(D.a[i]), { size: 56, fill: W.SKY_D }) +
            HUD.T(p.right, p.y(D.b[i]) - 18, String(D.b[i]), { size: 56, fill: W.BRASS_D }),
        );
      });
      s += a;
      const PX = 1575;
      const pill = (at, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, at, { tone, size, out });
      s += pill(t15, tSplit - 0.1, 270, 'Robotics: 15', 'sky', 64);
      s += pill(tFrom, tSplit - 0.1, 400, 'From which class?', 'red', 54);
      s += ink(t, tCant, PX, 510, 'The bar can’t tell us.', {
        size: 46,
        anchor: 'middle',
        fill: W.INK2,
        out: tSplit - 0.1,
      });
      s += pill(tSplit, tB - 0.1, 270, 'Split the bar', 'brass', 64);
      s += pill(t4, tB - 0.1, 400, '4 from 8A', 'sky', 58);
      s += pill(t11, tB - 0.1, 510, '11 from 8B', 'brass', 58);
      s += pill(tB, tSame - 0.1, 270, '8B: 11 > 4', 'green', 72);
      s += pill(tSame, tCol - 0.1, 270, 'The same for each club', 'sky', 48);
      s += C.key(1440, 420, W.fadeIn(t, tKey), [
        [C.CA, 'class 8A'],
        [C.CB, 'class 8B'],
      ]);
      s += pill(tCol, tThis - 0.1, 270, '2 colours and a key', 'brass', 52);
      s += pill(tThis, null, 200, 'Dual bar chart', 'dark', 66);
      s += pill(tDual, tJob - 0.1, 310, 'dual = two', 'brass', 56);
      s += pill(tJob, null, 310, 'compares two sets', 'brass', 54);
      s += Board.kid(
        t,
        'rehab',
        by(t, [
          [0, P('think', 'puzzled', -20)],
          [tSee, P('point', 'happy', -20)],
        ]),
        { x: 1760, a: 0.5, h: 260 },
      );
      return s;
    },
  });
})();
