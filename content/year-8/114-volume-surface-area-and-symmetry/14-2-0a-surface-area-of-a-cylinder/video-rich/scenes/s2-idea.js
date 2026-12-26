// Scene 2, the idea: a box opens into its net. The tin gives two circles, and its label, cut straight
// down, opens into a rectangle: as high as the tin, and as long as once round the circle.
(() => {
  const W = Work;
  const { tin: Q } = D;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tBox = S.said('You know how'),
        tOpen = S.said('Open it'),
        tNet = S.said('The flat shape'),
        tCan = S.said('Can we'),
        tTop = S.said('The top is'),
        tBot = S.said('The bottom is'),
        tCurv = S.said('Now the curved'),
        tLab = S.said('Take an old'),
        tCut = S.said('Cut it'),
        tPeel = S.said('and peel'),
        tSlow = S.said('Slowly'),
        tFlat = S.said('And flat'),
        tSo = S.said('So the net'),
        tHigh = S.said('How high'),
        tAs = S.said('As high as'),
        tLong = S.said('How long'),
        tRoll = S.said('Roll it'),
        tOnce = S.said('It goes exactly'),
        tCirc = S.said('So its length'),
        tMiss = S.said('That is what');
      const u = 29,
        r = Q.r * u,
        h = Q.h * u,
        L = 2 * Math.PI * r;
      let s = Board.board(t, { label: 'The idea' });
      // a box and its net, to remember
      const kb = K.fade(t, tBox, 0.5) * (1 - K.fade(t, tCan, 0.4));
      if (kb > 0) {
        const a = 190,
          b = 130,
          c = 230;
        const X = 260,
          Y = 640;
        let g = `<path d="M ${X} ${Y} h ${a} v ${-c} h ${-a} Z" fill="#D9ECF8" stroke="${Tin.OUT}" stroke-width="5"/><path d="M ${X} ${Y - c} l 80 -56 h ${a} l -80 56 Z" fill="#FFE08A" stroke="${Tin.OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M ${X + a} ${Y} l 80 -56 v ${-c} l -80 56 Z" fill="#A9CFEA" stroke="${Tin.OUT}" stroke-width="5" stroke-linejoin="round"/>`;
        const NX = 840,
          NY = 400,
          kn = K.ease.io(K.prog(t, tOpen, 1.4));
        const R = (x, y, w, z, col) =>
          `<rect x="${x}" y="${y}" width="${w}" height="${z}" fill="${col}" stroke="${Tin.OUT}" stroke-width="5"/>`;
        let q = R(NX, NY, a, c, '#D9ECF8');
        q += Tin.grp(
          kn,
          R(NX + a, NY, b * kn, c, '#A9CFEA') +
            R(NX + a + b * kn, NY, a * kn, c, '#D9ECF8') +
            R(NX + a + b * kn + a * kn, NY, b * kn, c, '#A9CFEA') +
            R(NX, NY - b * kn, a, b * kn, '#FFE08A') +
            R(NX, NY + c, a, b * kn, '#FFE08A'),
        );
        g += Tin.grp(K.fade(t, tOpen - 0.2, 0.4), q);
        s += Tin.grp(kb, g + Tin.mid(t, tNet, 1160, 860, 'its net', 90, W.BRASS_D));
      }
      const k0 = K.fade(t, tCan, 0.5);
      if (k0 <= 0) return s;
      const x = 330,
        y = 640,
        NX = 1240,
        NY = 484; // the tin, and the middle of the net
      let g = '';
      const topA = K.ease.io(K.prog(t, tTop + 0.6, 1.1)),
        botA = K.ease.io(K.prog(t, tBot + 0.6, 1.1));
      const wrapped = t < tPeel;
      g += Tin.shadow(x, y + 6, r) + Tin.cyl(x, y, r, h);
      if (wrapped) {
        const p = Tin.sheet(x, y, r + 2, h, 2 * Math.PI * (r + 2), 0, Math.PI);
        g += Tin.grp(K.fade(t, tCurv, 0.4), p.front);
      }
      g += Tin.mid(t, tCan, x, y + 130, 'Can we open a tin?', 56, W.INK, tTop);
      // the label: on the tin, then peeled off, opened, rolled back once, and opened again
      if (!wrapped) {
        const go = K.ease.io(K.prog(t, tPeel, tSlow - tPeel + 0.2));
        const open = K.ease.io(K.prog(t, tSlow - 0.2, tFlat - tSlow + 0.9));
        const roll =
          K.ease.io(K.prog(t, tRoll + 0.2, 2.2)) * (1 - K.ease.io(K.prog(t, tOnce + 1.2, 1.7)));
        const flat = open * (1 - roll);
        const lx = x + (NX - x) * go,
          ly = y + (NY + h / 2 + r * Tin.TILT * (1 - 2 * 0) * 0 - y) * go;
        // once flat the sheet hangs at the back of the roll: bring it down to the net's place
        const drop = r * Tin.TILT * flat;
        const red = t > tRoll && t < tMiss ? W.RED_D : null;
        const p = Tin.sheet(lx, ly + drop, r, h, L, flat, Math.PI, { edge: red });
        g += p.back + p.front;
      }
      // the two circles leave the tin for the net
      const disc = (k, fromY, toY, a) => {
        if (t < a) return '';
        const cy = fromY + (toY - fromY) * k,
          cx = x + (NX - x) * k;
        const ry = r * (Tin.TILT + (1 - Tin.TILT) * k);
        return `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${r}" ry="${ry.toFixed(1)}" fill="#FFE08A" stroke="${Tin.OUT}" stroke-width="5"/>`;
      };
      g += disc(topA, y - h, NY - h / 2 - r, tTop) + disc(botA, y, NY + h / 2 + r, tBot);
      g += Tin.mid(
        t,
        tTop + 1.6,
        NX + r + 24,
        NY - h / 2 - r + 16,
        'top',
        50,
        W.INK,
        tHigh,
      ).replaceAll('middle', 'start');
      g += Tin.mid(
        t,
        tBot + 1.6,
        NX + r + 24,
        NY + h / 2 + r + 16,
        'bottom: the same circle',
        50,
        W.INK,
        tHigh,
      ).replaceAll('middle', 'start');
      // the cut
      const kc = K.prog(t, tCut, 0.9);
      if (kc > 0 && t < tPeel + 0.3)
        g += `<path d="M ${x} ${y - h + r * Tin.TILT} v ${h * kc}" stroke="${W.RED_D}" stroke-width="9" stroke-dasharray="18 12"/>`;
      g += Tin.mid(t, tLab, x, y + 130, 'an old label', 56, W.INK, tSlow);
      g += Tin.mid(t, tFlat + 0.8, NX, NY + 20, 'a rectangle!', 84, W.INK, tSo);
      g += Tin.mid(t, tSo, x, 150, 'The net:', 60, W.INK2, tHigh);
      g += Tin.mid(t, tSo + 0.8, x, 780, '2 circles', 66, W.BRASS_D, tHigh);
      g += Tin.mid(t, tSo + 1.6, x, 860, '+ 1 rectangle', 66, W.SKY_D, tHigh);
      g += Tin.dim(t, tAs, NX - L / 2 - 34, NY + h / 2, NX - L / 2 - 34, NY - h / 2);
      g += Tin.dim(t, tAs, x - r - 30, y, x - r - 30, y - h);
      g += Tin.mid(t, tAs + 0.3, x, 780, 'height:', 60, W.INK2);
      g += Tin.mid(t, tAs + 0.5, x, 850, 'as high as the tin', 60, W.SKY_D);
      g += Tin.mid(t, tCirc + 0.4, NX, NY + 4, 'length = circumference', 62, W.RED_D);
      g += Tin.mid(t, tCirc + 1.4, NX, NY + 76, 'once round the circle', 50, W.INK2);
      if (t > tOnce && t < tCirc + 0.4)
        g += Tin.pill(t, tOnce, NX, 890, 'exactly once round', 'red', 58, tCirc);
      return s + Tin.grp(k0, g);
    },
  });
})();
