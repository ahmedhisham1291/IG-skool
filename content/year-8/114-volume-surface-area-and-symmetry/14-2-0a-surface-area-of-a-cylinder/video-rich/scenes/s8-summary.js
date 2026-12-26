// Scene 8, summary: the net, piece by piece; then the money box, blue all over, and no hole for the
// money.
(() => {
  const W = Work;
  const { P, by } = St;
  const { tin: Q } = D;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tN = S.said('The net of'),
        tH = S.said('The rectangle is as'),
        tL = S.said('and as long'),
        tF = S.said('Find each'),
        tT = S.said('A tube'),
        tR = S.said('Remember'),
        tM = S.said('The money box'),
        tEv = S.said('and every'),
        tThen = S.said('Then Mahmoud'),
        tHole = S.said('They forgot');
      const SW = tM - 0.2;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' }) + Tin.split;
        const u = 29,
          x = 455,
          y = 484,
          h = Q.h * u,
          len = 2 * Math.PI * Q.r * u;
        const open = 1 - K.ease.io(K.prog(t, tR, 1.1)) * (1 - K.ease.io(K.prog(t, tR + 1.2, 1)));
        s += Tin.net(x, y, u, Q, {
          show: (p) => (p === 'rect' ? (t > tR ? 0 : 1) : t > tT && t < tR ? 0.18 : 1),
          hot: t > tN && t < tH ? 'circles' : t > tH && t < tF ? 'rect' : null,
        });
        if (t > tR) {
          const p = Tin.sheet(
            x,
            y + h / 2 + Q.r * u * Tin.TILT * open,
            Q.r * u,
            h,
            len,
            open,
            Math.PI,
          );
          s += p.back + p.front;
        }
        const kl = 1 - W.fadeIn(t, tR, 0.3);
        s += Tin.grp(
          kl,
          Tin.dim(t, tH, x - len / 2 + 34, y + h / 2 - 8, x - len / 2 + 34, y - h / 2 + 8) +
            Tin.mid(t, tH + 0.4, x - len / 2 + 120, y, 'height', 50, W.SKY_D) +
            Tin.dim(t, tL, x - len / 2, y + h / 2 - 26, x + len / 2, y + h / 2 - 26, {
              col: W.RED_D,
            }) +
            Tin.mid(t, tL + 0.4, x + 10, y + h / 2 - 50, 'circumference', 54, W.RED_D),
        );
        const L = Tin.lines(t, 950);
        s += L(tN, 160, '2 circles + 1 rectangle', 76);
        s += L(tH, 290, 'height: as the cylinder', 60, W.SKY_D);
        s += L(tL, 370, 'length: the circumference', 60, W.RED_D);
        s += Tin.box(t, tF, 940, 430, 880, 150);
        s += Tin.mid(t, tF, 1380, 536, 'S = 2πr² + 2πrh', 92);
        s += L(tT, 690, 'tube, no ends: only 2πrh', 64, W.INK);
        s += L(tR, 850, 'Peel the label!', 100, W.GREEN_D);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      const x = 960,
        y = 850,
        u = 42;
      let g =
        Tin.room(740) + Tin.shadow(x, y + 8, Q.r * u) + Tin.cyl(x, y, Q.r * u, Q.h * u, 'blue');
      g += Tin.grp(K.fade(t, tEv, 0.4), HUD.T(x, y - 190, 'MONEY', Tin.J(72, '#FFFFFF')));
      // a coin tries the top and bounces off
      const c = K.prog(t, tThen, 0.6),
        b =
          Math.abs(Math.sin(Math.max(0, t - tThen - 0.6) * 5)) *
          70 *
          Math.exp(-Math.max(0, t - tThen - 0.6) * 0.5);
      if (t > tThen)
        g += `<g transform="translate(${x},${(120 + (y - Q.h * u - 34 - 120) * c * c - b).toFixed(1)})"><circle r="36" fill="#E8B53C" stroke="${Tin.OUT}" stroke-width="5"/>${HUD.T(0, 15, '1', Tin.J(44))}</g>`;
      g += Tin.pill(t, tM + 0.4, x, 130, `${Q.total} cm² of paper`, 'green', 66, tThen);
      g += Tin.pill(t, tHole, 1330, 260, 'No hole for the money!', 'red', 64);
      const kid = (id, kx, list) => Board.kid(t, id, by(t, list), { x: kx, y: 942, h: 410, a: SW });
      g += kid('talia', 420, [
        [0, P('celebrate', 'proud', 15)],
        [tThen, P('stand', 'puzzled', 25)],
        [tHole, P('stand', 'laughing', 20)],
      ]);
      g += kid('mahmoud', 1500, [
        [0, P('thumbsUp', 'proud', -15)],
        [tThen, P('think', 'thinking', -20)],
        [tHole, P('oops', 'oops', -15)],
      ]);
      return s + Tin.grp(k, g);
    },
  });
})();
