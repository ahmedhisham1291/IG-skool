// Scene 5, why the midpoint: every block at the smallest value of its class gives 120 / 20 = 6
// minutes, too small; at the greatest value 200 / 20 = 10 minutes, too big; the midpoint is in
// between, 8 minutes.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const B = D.bus;
  const L = Plank({ x: 420, y: 640, w: 1240, d: B, b: 50, tall: 430 });
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tIdea = S.said('Use the smallest'),
        tEasy = S.said('It is easier'),
        t6 = S.said('Then the estimate'),
        t6b = S.said('six minutes'),
        tEarly = S.said('But every block'),
        tSmall = S.said('So six is'),
        tHana = S.said('Hana says'),
        tGreat = S.said('then use the'),
        tLate = S.said('Now every block'),
        t10 = S.said('ten minutes'),
        tBig = S.said('That is too'),
        tMid = S.said('The midpoint is'),
        tWhy = S.said('That is why');
      const go = (a) => K.ease.io(K.prog(t, a, 1.1));
      const at = (i) => {
        const [p, q] = B.classes[i];
        let v = K.lerp(B.mid[i], p, go(tIdea + 0.4));
        v = K.lerp(v, q, go(tGreat + 0.6));
        return K.lerp(v, B.mid[i], go(tMid));
      };
      let s = Board.board(t, { label: 'Why the midpoint?' });
      s += L.plank(1, 1);
      s += L.blocks((i, j) => L.stack(at(i), j));
      const J = (a, txt, p = {}) =>
        ink(t, a, 1000, 150, txt, { j: 1, anchor: 'middle', size: 62, ...p });
      s += J(tIdea, 'Smallest value in each class?', { out: tEarly });
      s += J(tEarly, 'As early as it can be', { fill: W.RED_D, out: tHana });
      s += J(tGreat, 'Greatest value in each class?', { out: tLate });
      s += J(tLate, 'As late as it can be', { fill: W.RED_D, out: tMid });
      s += J(tMid, 'The midpoint is in between.', { fill: W.GREEN_D });
      s += HUD.timedPill(t, 560, 850, `${B.startTotal / B.n} minutes`, t6b, {
        tone: 'red',
        size: 56,
        out: tSmall,
      });
      s += HUD.timedPill(t, 560, 850, `${B.startTotal / B.n} minutes: too small`, tSmall, {
        tone: 'red',
        size: 48,
      });
      s += HUD.timedPill(t, 1560, 850, `${B.endTotal / B.n} minutes`, t10, {
        tone: 'red',
        size: 56,
        out: tBig,
      });
      s += HUD.timedPill(t, 1560, 850, `${B.endTotal / B.n} minutes: too big`, tBig, {
        tone: 'red',
        size: 48,
      });
      s += HUD.timedPill(t, 1060, 850, `${B.mean} minutes`, tWhy, { tone: 'green', size: 60 });
      s += Board.kid(
        t,
        'mohamed',
        by(t, [
          [0, P('point', 'happy', 25)],
          [tEasy, P('handsOnHips', 'proud', 25)],
          [tSmall, P('stand', 'oops', 25)],
        ]),
        { x: 170, a: 0.2, out: tHana - 0.1 },
      );
      s += Board.kid(
        t,
        'hana',
        by(t, [
          [0, P('point', 'smug', 25)],
          [tBig, P('stand', 'oops', 25)],
          [tMid, P('thumbsUp', 'happy', 25)],
        ]),
        { x: 170, a: tHana + 0.2 },
      );
      return s;
    },
  });
})();
