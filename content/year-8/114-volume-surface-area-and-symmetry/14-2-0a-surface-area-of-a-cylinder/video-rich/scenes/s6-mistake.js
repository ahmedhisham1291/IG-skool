// Scene 6, the common mistake: radius 5 cm, height 7 cm, one circle only. The tin is lifted and its
// bottom is bare. Two circles: 377.0 cm2.
(() => {
  const W = Work;
  const { P, by } = St;
  const { bare: Q } = D;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tR = S.said('with a tin of'),
        tH = S.said('and height seven'),
        tC = S.said('One circle is'),
        tRe = S.said('He finds'),
        tAdd = S.said('He adds'),
        tSide = S.said('He covers the side'),
        tTop = S.said('He covers the top'),
        tLift = S.said('Then he lifts'),
        tBare = S.said('The bottom is'),
        tOne = S.said('He counted'),
        tNet = S.said('Look at the net'),
        tTwo = S.said('Two circles, always'),
        tOk = S.said('Two times seventy-eight'),
        tV = S.said('is three hundred');
      let s = Board.board(t, { label: 'A common mistake' }) + Tin.split;
      const u = 40,
        x = 400,
        r = Q.r * u,
        h = Q.h * u;
      const kt = 1 - W.fadeIn(t, tNet, 0.4);
      if (kt > 0) {
        const up = K.ease.io(K.prog(t, tLift + 0.3, 0.9));
        const y = 700 - 90 * up;
        const under = up > 0.55;
        const side = t > tSide ? Tin.BLUE : '#B4C1CF';
        let g = Tin.shadow(x, 712, r * (1 - 0.2 * up));
        g += Tin.cyl(x, y, r, h, 'tin', {
          side,
          top: under ? '#D8E1EA' : t > tTop ? '#7CC0EF' : '#D8E1EA',
          under,
        });
        g += Tin.radius(t, tR + 0.6, x, y - h, under ? 0.01 : r);
        g += Tin.pill(t, tR + 1, x, y - h - 110, `radius ${Q.r} cm`, 'plain', 56, tLift);
        g += Tin.dim(t, tH, x - r - 34, y, x - r - 34, y - h);
        g += Tin.pill(t, tH + 0.3, 130, y - h / 2, `${Q.h} cm`, 'sky', 50, tLift);
        if (t > tBare)
          g += `<ellipse cx="${x}" cy="${y}" rx="${r + 18}" ry="${r * Tin.TILT + 18}" fill="none" stroke="${W.RED_D}" stroke-width="9"/>`;
        g += Tin.pill(t, tBare, x, y + 160, 'bare metal!', 'red', 62);
        s += Tin.grp(kt, g);
        s += Tin.grp(
          kt,
          Board.kid(
            t,
            'mahmoud',
            by(t, [
              [0, P('present', 'happy', -20)],
              [tLift, P('stand', 'happy', -25)],
              [tBare, P('oops', 'surprised', -20)],
            ]),
            { x: 760, y: 938, h: 290, a: 0.2 },
          ),
        );
      }
      if (t > tNet) {
        const v = 25,
          nx = 460,
          ny = 484,
          nr = Q.r * v,
          nh = Q.h * v;
        let g = Tin.net(nx, ny, v, Q, { hot: t > tTwo && t < tOk ? 'circles' : null });
        g += Tin.mid(t, tTwo, nx, ny - nh / 2 - nr + 24, '1', 90, W.BRASS_D);
        g += Tin.mid(t, tTwo + 0.4, nx, ny + nh / 2 + nr + 32, '2', 90, W.BRASS_D);
        g += Tin.mid(t, tNet + 0.6, nx, ny + 20, `${Q.side} cm²`, 62);
        s += Tin.grp(W.fadeIn(t, tNet, 0.4), g);
      }
      const L = Tin.lines(t, 950);
      s += L(tC, 150, `1 circle = ${Q.circle} cm²`, 72);
      s += L(tRe, 250, `rectangle = ${Q.side} cm²`, 72);
      s += L(tAdd, 380, `✗  ${Q.circle} + ${Q.side}`, 72, W.RED_D);
      s += L(tOne, 470, 'only one circle!', 60, W.RED_D);
      s += L(tTwo, 610, 'closed tin: 2 circles', 72, W.BRASS_D);
      s += L(tOk, 730, `✓  2 × ${Q.circle} + ${Q.side}`, 72, W.GREEN_D);
      s += L(tV, 860, `= ${Q.total} cm²`, 108, W.GREEN_D);
      return s;
    },
  });
})();
