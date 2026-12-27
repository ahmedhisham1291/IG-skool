// Scene 2, the idea: the carton is a cuboid with a triangular prism on top; cut, and the roof lifts off.
// A solid made of simple parts is a compound prism: find each part, then add.
(() => {
  const W = Work;
  const { carton: C } = D;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tTwo = S.said('We know two'),
        tCub = S.said('A cuboid'),
        tPri = S.said('and a triangular'),
        tLook = S.said('Look at the'),
        tCut = S.said('Cut it here'),
        tBot = S.said('The bottom part'),
        tUp = S.said('The top part'),
        tMade = S.said('A solid made'),
        tCall = S.said('is called a'),
        tNo = S.said('So we do not'),
        tFind = S.said('Find the volume'),
        tAdd = S.said('Then add');
      let s = Carton.stand(t, 600);
      // the two solids the kids know, small, then the carton
      const kOld = 1 - W.fadeIn(t, tLook - 0.2, 0.4);
      if (kOld > 0) {
        const A = Wrap.frame(150, 800, 40),
          B = Wrap.frame(640, 800, 40);
        s += `<g opacity="${(kOld * W.fadeIn(t, tCub, 0.4)).toFixed(3)}">${Wrap.prism(A, Wrap.rect(6, 7), 0, 6, Carton.BODY)}</g>`;
        s += `<g opacity="${(kOld * W.fadeIn(t, tPri, 0.4)).toFixed(3)}">${Wrap.prism(B, Wrap.tri(6, 5), 0, 6, Carton.ROOF)}</g>`;
        s +=
          Wrap.pill(t, tCub, 300, 870, 'cuboid', 'plain', 54, tLook - 0.3) +
          Wrap.pill(t, tPri, 790, 870, 'triangular prism', 'plain', 54, tLook - 0.3);
      }
      const k = W.fadeIn(t, tLook, 0.4);
      const F = Wrap.frame(300, 890, 46);
      const lift = 1.6 * K.ease.io(K.prog(t, tCut + 1.2, 1));
      if (k > 0) {
        s += `<g opacity="${k.toFixed(3)}">${Carton.solid(F, C, { lift, on: t > tBot && t < tUp ? 'body' : t > tUp && t < tMade ? 'roof' : '' })}</g>`;
        const kc = Carton.p(t, tCut, tCut + 1.4);
        if (kc > 0) {
          const [a, b, c] = [F.P(-0.6, C.h), F.P(C.w, C.h), F.P(C.w, C.h, C.l + 1)];
          s += `<path d="M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}" fill="none" stroke="#C23B3B" stroke-width="10" stroke-dasharray="22 14" opacity="${kc.toFixed(3)}"/>`;
        }
        s +=
          Wrap.label(t, tBot, F, [C.w / 2, C.h / 2], 0, 0, 'cuboid', 'plain', 52) +
          Wrap.label(t, tUp, F, [C.w / 2, C.h + 1.6 + 1.4], 0, 0, 'triangular prism', 'sky', 46);
      }
      s += Wrap.card(W.fadeIn(t, 0.2), 1090, 60, 780, 820);
      const o = tLook - 0.2;
      s += Carton.rows(
        t,
        1140,
        180,
        [
          [tTwo, 'We know two solids', 66, W.INK2, o],
          [tCub, '1.  a cuboid', 66, W.INK, o],
          [tPri, '2.  a triangular prism', 66, W.INK, o],
        ],
        110,
      );
      s += Carton.rows(
        t,
        1140,
        170,
        [
          [tLook, 'Can you see them both?', 62, W.INK2],
          [tMade, 'made of simple parts:', 60, W.INK],
          [tCall, 'compound prism', 92, W.RED_D],
          [tNo, 'No new rule!', 62, W.INK2],
          [tFind, '1.  the volume of each part', 58, W.INK],
          [tAdd, '2.  add', 58, W.INK],
        ],
        122,
      );
      return s;
    },
  });
})();
