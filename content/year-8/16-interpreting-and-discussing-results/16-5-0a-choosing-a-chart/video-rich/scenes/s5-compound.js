// Scene 5, question three: each part and the total. The 8B bar lifts and lands on the 8A bar:
// robotics 4 + 11 = 15, football 8 + 10 = 18. A compound bar chart shows the parts and the total.
(() => {
  const W = Work;
  const C = Charts;
  const { P, by, ink, g, sum } = St;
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
    id: 's5',
    draw(t, S) {
      const tQ = S.said('How many votes'),
        tParts = S.said('The two bars'),
        tWhere = S.said('But where is the total'),
        tAdd = S.said('We would have'),
        tDo = S.said('So do this'),
        tPut = S.said('and put it'),
        tR = S.said('Robotics four'),
        t4 = S.said('four from'),
        t11 = S.said('then eleven'),
        tTop = S.said('The top is'),
        t15 = S.said('fifteen That'),
        tMe = S.said('Do it with me'),
        tF = S.said('Football has'),
        t8 = S.said('eight from eight A'),
        t10 = S.said('and ten from'),
        tWh = S.said('Where is the top'),
        tE = S.said('Eight plus ten'),
        t18 = S.said('eighteen Yes'),
        tThis = S.said('This is called'),
        tShow = S.said('It shows each');
      // each club's 8B bar goes up when its turn comes
      const go = [tThis - 0.9, tThis - 0.5, t10 + 0.2, tPut + 0.1];
      const side = (i) => 1 - K.ease.io(K.prog(t, go[i], 1));
      let s = Board.board(t);
      s += HUD.timedPill(t, 760, 110, 'Each part, and the total?', tQ, { tone: 'dark', size: 64 });
      let a = C.frame(O);
      const lit = t > tR && t < tMe ? 3 : t > tF && t < tThis ? 2 : -1;
      if (lit >= 0)
        a += `<rect x="${C.spot(O, lit).cx - 130}" y="180" width="260" height="700" rx="24" fill="#FBF4E6"/>`;
      a += C.bars(O, { side, colour: () => 1 }) + C.axes(O);
      D.clubs.forEach((_, i) => {
        const p = C.spot(O, i),
          u = side(i);
        a += g(
          u >= 1 ? 1 : 0,
          HUD.T(p.left, p.y(D.a[i]) - 18, String(D.a[i]), { size: 56, fill: W.SKY_D }) +
            HUD.T(p.right, p.y(D.b[i]) - 18, String(D.b[i]), { size: 56, fill: W.BRASS_D }),
        );
        a += g(
          u <= 0 ? 1 : 0,
          HUD.T(p.cx, p.y(D.a[i] / 2) + 20, String(D.a[i]), { size: 58 }) +
            HUD.T(p.cx, p.y(D.a[i] + D.b[i] / 2) + 20, String(D.b[i]), { size: 58 }),
        );
        const when = i === 3 ? t15 : i === 2 ? t18 : go[i] + 1.1;
        a += g(
          W.fadeIn(t, when),
          HUD.T(p.cx, p.y(D.total[i]) - 22, String(D.total[i]), { size: 70, fill: W.GREEN_D }),
        );
      });
      // the line across from the top of the bar
      const read = (i, at, out) => {
        const u = K.ease.io(K.prog(t, at, 0.6)),
          p = C.spot(O, i),
          y = p.y(D.total[i]);
        return u <= 0
          ? ''
          : g(
              1 - W.fadeIn(t, out),
              `<path d="M ${p.cx - p.bw / 2} ${y} H ${K.lerp(p.cx - p.bw / 2, O.x, u)}" stroke="${W.BRASS_D}" stroke-width="6" stroke-dasharray="16 11"/>`,
            );
      };
      s += a + read(3, tTop, tMe) + read(2, t18 - 0.3, tThis);
      const PX = 1575;
      const pill = (at, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, at, { tone, size, out });
      s += pill(tParts, tDo - 0.1, 260, 'We see the parts', 'sky', 56);
      s += pill(tWhere, tDo - 0.1, 390, 'Where is the total?', 'red', 54);
      s += ink(t, tAdd, PX, 500, 'We would have to add.', {
        size: 46,
        anchor: 'middle',
        fill: W.INK2,
        out: tDo - 0.1,
      });
      s += pill(tDo, tR - 0.1, 260, 'Lift the 8B bar', 'brass', 60);
      s += pill(tPut, tR - 0.1, 390, 'put it on top', 'brass', 56);
      s += pill(tR, tMe - 0.1, 260, 'Robotics', 'sky', 66);
      s += sum(
        t,
        PX - 235,
        430,
        [
          [t4, '4'],
          [t11, '+ 11'],
          [t15, '= 15', W.GREEN_D],
        ],
        { size: 84, out: tMe - 0.1 },
      );
      s += pill(tMe, tF - 0.1, 260, 'Do it with me', 'dark', 66);
      s += pill(tF, tThis - 0.1, 260, 'Football', 'sky', 66);
      s += pill(tWh, tE - 0.1, 540, 'Where is the top?', 'dark', 54);
      s += sum(
        t,
        PX - 235,
        430,
        [
          [t8, '8'],
          [t10, '+ 10'],
          [t18, '= 18', W.GREEN_D],
        ],
        { size: 84, out: tThis - 0.1 },
      );
      s += pill(tThis, null, 200, 'Compound bar chart', 'dark', 54);
      s += pill(tShow, null, 310, 'each part + the total', 'brass', 52);
      s += C.key(1440, 440, W.fadeIn(t, tThis + 0.4), [
        [C.CA, 'class 8A'],
        [C.CB, 'class 8B'],
      ]);
      s += Board.kid(
        t,
        'omar',
        by(t, [
          [0, P('think', 'thinking', -20)],
          [tDo, P('point', 'determined', -20)],
          [t18, P('cheer', 'happy', -20)],
          [tThis, P('point', 'happy', -20)],
        ]),
        { x: 1770, a: tParts, h: 230 },
      );
      return s;
    },
  });
})();
