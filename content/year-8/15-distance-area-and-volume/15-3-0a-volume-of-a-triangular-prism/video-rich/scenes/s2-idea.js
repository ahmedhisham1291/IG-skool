// Scene 2, the idea, on the tent: the same triangle all the way along (a prism, its cross-section);
// the triangle is half of a 3 by 2 rectangle, 3 square metres; one metre back is a slice of 3 cubic
// metres; four slices, 12. Volume = area of cross-section x length.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Camp;
  const { tent: Tn } = D;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tFront = S.said('The front is'),
        tBack = S.said('The back is'),
        tCut = S.said('And if you cut'),
        tPrism = S.said('A shape like this'),
        tCross = S.said('The triangle is its'),
        tArea = S.said('First, the area'),
        tRect = S.said('Put it in a'),
        tHalf = S.said('The triangle is exactly'),
        tA = S.said('A half, times'),
        tBackM = S.said('Now go back'),
        tSl = S.said('This slice has'),
        tLen = S.said('The tent is four'),
        tFour = S.said('so there are four'),
        tMul = S.said('Three times four'),
        tRule = S.said('So here is'),
        tV = S.said('The volume of a prism');
      const { b, h, l, area } = Tn;
      const F = Camp.frame(70, 800, 172);
      const T = Camp.tri(b, h);
      const at = (z) => T.map((p) => F.P(...p, z));
      let s = Camp.land(t, 400);
      const see = W.fadeIn(t, tBack, 0.4) * (1 - W.fadeIn(t, tArea, 0.4));
      if (t < tBackM) {
        s += Camp.tent(F, Tn, { fo: 1 - 0.45 * see });
        // the same triangle at the front, at the back and wherever you cut
        if (t > tFront && t < tArea) {
          s += Camp.face(at(0), '#FFE08A', {
            fo: 0.75 * W.fadeIn(t, tFront),
            stroke: Camp.OUT,
            sw: 7,
          });
          if (t > tBack) s += Camp.face(at(l), '#FFE08A', { fo: 0.75 * see, sw: 7 });
          if (t > tCut) {
            const z = l * (0.5 - 0.5 * Math.cos((t - tCut) * 1.1));
            s += Camp.face(at(z), '#FF8585', { fo: 0.8, sw: 7 });
          }
        }
        if (t > tRect) {
          const k = W.fadeIn(t, tRect, 0.5);
          s += `<g opacity="${k.toFixed(3)}">${Camp.face(
            Camp.rect(b, h).map((p) => F.P(...p, 0)),
            '#FFFFFF',
            { fo: 0.3, stroke: '#FFFFFF', dash: '20 14', sw: 9 },
          )}</g>`;
        }
      } else {
        // four slices of one metre, back to front; they open a little when they are counted
        const open = 0.16 * K.ease.io(K.prog(t, tFour, 0.7));
        for (let i = l - 1; i >= 0; i--) {
          const counted = t > tFour + i * 0.35;
          const on = i === 0 ? t < tFour || counted : counted;
          s += Camp.prism(F, T, i * (1 + open) - 1.5 * open, i * (1 + open) + 1 - 1.5 * open, {
            front: on ? '#FFE08A' : '#F3B562',
            side: on ? '#E8B84A' : '#D98A3D',
          });
        }
      }
      const early = tBackM;
      s += Camp.label(t, tArea + 0.4, F, [b / 2, 0], 0, 48, `${b} m`);
      if (t < early) {
        s += Camp.seg(t, tRect, F, [b / 2, 0, 0], [b / 2, h, 0], {
          col: Camp.OUT,
          dash: '20 14',
          sw: 8,
        });
        s += Camp.label(t, tRect + 0.4, F, [b / 2, h * 0.36], 74, 0, `${h} m`);
      }
      s += Camp.label(t, tBackM + 0.3, F, [b, 0, 0.5], 70, 40, '1 m', 'plain', 46, tFour);
      s += Camp.label(t, tLen, F, [b, 0, l * 0.6], 110, 60, `${l} m`);
      // the area sits on the face, the volume points into the one-metre slice
      s += Camp.label(
        t,
        tA + 3,
        F,
        [b / 2, h * 0.3],
        t < tBackM ? -62 : 0,
        0,
        `${area} m²`,
        'brass',
        t < tBackM ? 44 : 56,
      );
      s += Camp.callout(
        t,
        tSl + 0.4,
        F,
        [b * 0.62, h * 0.76, 0.5],
        330,
        250,
        `1 slice: ${area} m³`,
        'green',
        56,
      );
      s += HUD.timedPill(t, 540, 90, 'Volume: the space inside', tSl, {
        size: 52,
        tone: 'dark',
        out: tRule - 0.2,
      });
      s += Camp.card(1);
      const x = 1130;
      const L = (a, y, text, size, col = W.INK, out) =>
        ink(t, a, x, y, text, { ...J(size, col), out });
      const o1 = tArea - 0.2,
        o2 = tRule + 1.8;
      s += L(tFront, 150, 'The same triangle', 74, W.INK, o1);
      s += L(tFront, 240, 'all the way along', 74, W.INK, o1);
      s += L(tPrism, 420, 'A prism', 110, W.SKY_D, o1);
      s += L(tCross, 580, 'The triangle:', 64, W.INK2, o1);
      s += L(tCross + 0.5, 680, 'its cross-section', 80, W.BRASS_D, o1);
      s += L(tArea, 130, 'Area of the triangle', 60, W.INK2, o2);
      s += L(tHalf, 220, `Half of ${b} m by ${h} m`, 64, W.INK, o2);
      s += L(tA, 330, `½ × ${b} × ${h} = ${area} m²`, 82, W.BRASS_D, o2);
      s += `<path d="M ${x} 390 H 1830" stroke="${W.LINE}" stroke-width="4" opacity="${(W.fadeIn(t, tBackM) * (1 - W.fadeIn(t, o2, 0.3))).toFixed(3)}"/>`;
      s += L(tBackM, 480, 'One slice, 1 m long', 60, W.INK2, o2);
      s += L(tSl, 570, `${area} m³`, 86, W.GREEN_D, o2);
      s += L(tFour, 690, `${l} slices`, 60, W.INK2, o2);
      s += L(tMul, 800, `${area} × ${l} = ${Tn.volume} m³`, 92, W.GREEN_D, o2);
      s += L(o2 + 0.3, 170, 'Volume of a prism', 78, W.INK2);
      s +=
        L(o2 + 0.3, 340, 'area of', 86, W.BRASS_D) +
        L(o2 + 0.3, 440, 'cross-section', 86, W.BRASS_D);
      s += L(tV + 2, 570, '× length', 98, W.SKY_D);
      s += L(tV + 2.6, 760, `${area} × ${l} = ${Tn.volume} m³`, 88, W.GREEN_D);
      return s;
    },
  });
})();
