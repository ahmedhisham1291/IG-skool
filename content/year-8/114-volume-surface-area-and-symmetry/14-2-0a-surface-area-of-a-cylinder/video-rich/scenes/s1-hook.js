// Scene 1, hook: a tin 12 cm high and 8 cm across, to be covered with blue paper. Mahmoud's piece,
// 12 by 8, is perfect from the front; Talia turns the tin, and most of it is bare.
(() => {
  const { P, by } = St;
  const { tin: Q } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tCover = S.said('They want'),
        tSize = S.said('The tin is'),
        tAcross = S.said('and eight'),
        tCut = S.said('Mahmoud cuts'),
        tPut = S.said('He puts'),
        tFront = S.said('From the front'),
        tTurn = S.said('Then Talia'),
        tMost = S.said('Most of it'),
        tHow = S.said('So how much');
      const x = 960,
        y = 850,
        u = 42,
        r = Q.r * u,
        h = Q.h * u;
      let s = Tin.room(740) + Tin.shadow(x, y + 8, r);
      // the paper goes round with the tin when Talia turns it
      const turn = K.ease.io(K.prog(t, tTurn + 0.4, 2.6)) * Math.PI * 1.15;
      const bend = K.ease.io(K.prog(t, tTurn, 0.5));
      const paper = t > tTurn ? Tin.sheet(x, y, r + 3, h, Q.d * u, 1 - bend, -turn) : null;
      if (paper) s += Tin.cyl(x, y, r, h) + paper.front;
      else s += Tin.cyl(x, y, r, h);
      if (t > tCut && !paper) {
        const g = K.ease.io(K.prog(t, tPut, 1.2));
        const px = 1330 + (x - 1330) * g,
          k = K.fade(t, tCut, 0.4);
        s += Tin.grp(
          k,
          `<rect x="${px - r}" y="${y - h - 4 + r * 0.12}" width="${2 * r}" height="${h}" fill="${Tin.BLUE}" stroke="${Tin.OUT}" stroke-width="5"/>`,
        );
        s += Tin.pill(t, tCut + 1, 1330, y - h - 60, `${Q.h} cm × ${Q.d} cm`, 'plain', 52, tPut);
      }
      s += Tin.dim(t, tSize, x - r - 34, y, x - r - 34, y - h);
      s += Tin.pill(t, tSize + 0.5, x - r - 130, y - h / 2, `${Q.h} cm`, 'sky', 56, tTurn);
      s += Tin.dim(t, tAcross, x - r, y + 78, x + r, y + 78, { col: Work.RED_D });
      s += Tin.pill(t, tAcross + 0.4, x, y + 80, `${Q.d} cm`, 'red', 50, tTurn);
      s += Tin.pill(t, tFront + 0.2, 1250, 330, 'perfect?', 'green', 60, tTurn);
      s += Tin.pill(t, tMost, 1270, 330, 'no paper here!', 'red', 58);
      const kid = (id, kx, list) =>
        Board.kid(t, id, by(t, list), { x: kx, y: 942, h: 410, a: 0.1 });
      s += kid('talia', 400, [
        [0, P('present', 'happy', 25)],
        [tCut, P('stand', 'listening', 30)],
        [tTurn, P('present', 'determined', 35)],
        [tMost, P('point', 'explaining', 35)],
        [tHow, P('think', 'thinking', 20)],
      ]);
      s += kid('mahmoud', 1650, [
        [0, P('stand', 'happy', -25)],
        [tCut, P('present', 'explaining', -20)],
        [tFront, P('thumbsUp', 'proud', -15)],
        [tMost, P('stand', 'surprised', -30)],
        [tHow, P('shrug', 'puzzled', -15)],
      ]);
      s += HUD.banner(t, 0.2, 'Surface area of a cylinder', { size: 70, y: 110, out: tSize - 0.2 });
      s += Tin.pill(t, tHow, x, 110, 'How much paper does it really need?', 'dark', 64);
      return s;
    },
  });
})();
