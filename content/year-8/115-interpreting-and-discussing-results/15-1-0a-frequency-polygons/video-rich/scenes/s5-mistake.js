// Scene 5, the common mistakes, all from Eslam's go at Mega Grill's polygon: a point at the start
// of its class (40, not the midpoint 45), a smooth curve, and reading the last point as the
// longest time (18 orders, somewhere in 40 to under 50).
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const M = D.mega;
  const [lo, hi] = M.classes[3],
    [m4, f4] = M.points[3];
  const G = Plot({
    x: 1010,
    y: 800,
    w: 800,
    h: 620,
    xs: [0, 50, 10],
    ys: [0, 20, 2],
    xTitle: 'Time (minutes)',
    yTitle: 'Frequency',
    title: 'Mega Grill, drawn by Eslam',
  });
  // Eslam's curve: a smooth path through the four points.
  function curve(u) {
    const q = M.points.map(([a, b]) => [G.X(a), G.Y(b)]);
    let d = `M ${q[0][0]} ${q[0][1]}`;
    for (let i = 0; i < 3; i++) {
      const p0 = q[i - 1] || q[i],
        p1 = q[i],
        p2 = q[i + 1],
        p3 = q[i + 2] || p2;
      const c = 0.34; // a loose, wavy hand
      d += ` C ${(p1[0] + (p2[0] - p0[0]) * c).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) * c + 40).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) * c).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) * c - 30).toFixed(1)} ${p2[0]} ${p2[1]}`;
    }
    return `<path d="${d}" pathLength="1" fill="none" stroke="${W.RED_D}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${u.toFixed(3)} 2"/>`;
  }
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tDraw = S.said('He draws'),
        t1 = S.said('First, he plots'),
        tBut = S.said('But forty'),
        tWhole = S.said('The point stands'),
        tSoMid = S.said('so it goes'),
        t2 = S.said('Second, he joins'),
        tStr = S.said('A frequency polygon uses'),
        tFix = S.said('He fixes both'),
        tReads = S.said('Then he reads'),
        tSays = S.said('the slowest delivery'),
        tCare = S.said('Careful'),
        t18 = S.said('That point stands'),
        tSome = S.said('somewhere from'),
        tNot = S.said('The graph does not'),
        tAll = S.said('All you can say');
      let s = Board.board(t, { label: 'Common mistakes' });
      let a = G.band(lo, hi, W.fadeIn(t, tWhole) * (1 - W.fadeIn(t, t2)) + W.fadeIn(t, t18));
      a += G.axes(W.fadeIn(t, 0.2));
      const kc = 1 - W.fadeIn(t, tStr + 1, 0.4);
      if (t > t2) a += g(kc, curve(K.prog(t, t2 + 0.4, 1.8)));
      a += G.join(M.points, K.prog(t, tStr + 1.1, 1.6), W.BRASS_D);
      M.points
        .slice(0, 3)
        .forEach(([m, v], i) => (a += G.dot(m, v, K.pop(t, tDraw + 0.5 + i * 0.4), W.BRASS_D)));
      const u = K.ease.io(K.prog(t, tSoMid + 0.6, 0.9));
      const px = K.lerp(lo, m4, u);
      a += G.dot(px, f4, K.pop(t, t1 + 1), u < 1 ? W.RED_D : W.BRASS_D);
      a += G.ring(
        px,
        f4,
        W.fadeIn(t, t1 + 1.2) * (1 - W.fadeIn(t, t2)),
        u < 1 ? W.RED_D : W.GREEN_D,
      );
      a += G.ring(m4, f4, W.fadeIn(t, tReads), W.BRASS);
      s += a;
      s += HUD.timedPill(t, G.X(lo) - 150, G.Y(f4), `(${lo}, ${f4})`, t1 + 1.3, {
        tone: 'red',
        size: 44,
        out: tSoMid + 0.6,
      });
      s += HUD.timedPill(t, G.X(m4) - 210, G.Y(f4), `(${m4}, ${f4})`, tSoMid + 1.4, {
        tone: 'green',
        size: 44,
        out: t2,
      });
      s += HUD.timedPill(t, G.X(m4), G.Y(2.2), `${f4} orders`, t18 + 0.8, {
        tone: 'brass',
        size: 36,
      });
      // left: each wrong line, then the right one under it
      const no = (at, y, txt) =>
        g(
          W.fadeIn(t, at),
          HUD.T(116, y, '✗', { fam: 'Inter', size: 54, fill: W.RED_D }) +
            HUD.T(170, y, txt, { anchor: 'start', size: 50, fill: W.RED_D }),
        );
      const yes = (at, y, txt) =>
        g(
          W.fadeIn(t, at),
          HUD.T(116, y, '✓', { fam: 'Inter', size: 54, fill: W.GREEN_D }) +
            HUD.T(170, y, txt, { anchor: 'start', size: 50, fill: W.GREEN_D }),
        );
      s += no(t1 + 1, 170, 'Plots at the start of the class');
      s += yes(tSoMid, 240, `Plot at the midpoint, ${m4}`);
      s += no(t2 + 0.8, 350, 'Joins with a smooth curve');
      s += yes(tStr + 0.8, 420, 'Join with straight lines');
      s += no(tSays, 530, `“Slowest: exactly ${m4} minutes”`);
      s += yes(tAll + 1, 600, 'The longest time is somewhere');
      s += ink(t, tAll + 1.4, 170, 668, `in ${lo} ≤ t < ${hi}`, {
        j: 1,
        size: 50,
        fill: W.GREEN_D,
      });
      s += ink(t, tNot, 330, 800, 'A point shows a whole class,', { size: 40, fill: W.INK2 });
      s += ink(t, tNot + 0.5, 330, 860, 'not the single values.', { size: 40, fill: W.INK2 });
      s += Board.kid(
        t,
        'eslam',
        by(t, [
          [0, H('pencil', 'happy', 25)],
          [tBut, P('think', 'puzzled', 25)],
          [t2, H('pencil', 'happy', 25)],
          [tStr, P('stand', 'oops', 25)],
          [tFix, H('pencil', 'proud', 25)],
          [tSays, P('point', 'smug', 25)],
          [tCare, P('think', 'thinking', 25)],
        ]),
        { x: 170, a: 0.3 },
      );
      return s;
    },
  });
})();
