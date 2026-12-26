// Scene 1, hook: Noha's tall tin. Ahmed's round biscuits, exactly as wide as the tin, drop in until
// it is full. Noha asks how much biscuit there is, in cubic centimetres.
(() => {
  const { P, by } = St;
  const { tin: Q } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tBake = S.said('Ahmed has'),
        tWide = S.said('exactly as wide'),
        tDrop = S.said('He drops'),
        tFull = S.said('until the tin'),
        tGap = S.said('No gaps'),
        tTop = S.said('No space'),
        tAsk = S.said('Now Noha'),
        tHow = S.said('How much biscuit'),
        tNot = S.said('Not how many'),
        tCm = S.said('How many cubic'),
        tEnd = S.said('Today we');
      const x = 960,
        y = 830,
        u = 46,
        r = Q.r * u,
        n = Q.h;
      const each = (tGap - 0.3 - tDrop) / n;
      let s = Tin.kitchen(740);
      const T = Tin.tin(x, y, r, Q.h * u);
      s +=
        `<ellipse cx="${x}" cy="${y + 34}" rx="250" ry="52" fill="#0A1A30" opacity="0.2"/>` +
        T.back;
      // the biscuits wait in a tray of three rows, then drop in one by one
      const tray = K.fade(t, tBake, 0.5);
      if (tray > 0) {
        s += Tin.grp(
          tray,
          `<rect x="330" y="838" width="400" height="60" rx="16" fill="#8C96A3" stroke="${Tin.OUT}" stroke-width="5"/>`,
        );
        const left = n - Math.min(n, Math.max(0, Math.ceil((t - tDrop) / each)));
        s += Tin.grp(tray, Tin.stack(530, 850, 150, 22, left, {}));
      }
      s += Tin.stack(x, y, r, u, n, {
        at: (i) => {
          const a = tDrop + i * each;
          if (t < a) return { k: 0 };
          const p = K.prog(t, a, 0.5);
          return { dy: -(Q.h * u - i * u + 150) * (1 - p * p), k: 1 };
        },
        lit: () => false,
      });
      s += T.front;
      s += Tin.dim(t, tWide, x - r - 8, 250, x + r + 8, 250, { col: Work.RED_D, sw: 8 });
      s += Tin.pill(t, tWide + 0.3, x, 196, 'same width', 'plain', 50, tDrop - 0.1);
      const kid = (id, kx, list) =>
        Board.kid(t, id, by(t, list), { x: kx, y: 942, h: 400, a: 0.1 });
      s += kid('ahmed', 200, [
        [0, P('stand', 'happy', 25)],
        [tBake, P('present', 'excited', 25)],
        [tDrop, P('present', 'happy', 35)],
        [tFull + 1, P('celebrate', 'proud', 10)],
        [tAsk, P('stand', 'listening', 30)],
        [tNot, P('shrug', 'puzzled', 20)],
      ]);
      s += kid('noha', 1620, [
        [0, P('present', 'happy', -25)],
        [tBake, P('stand', 'listening', -30)],
        [tAsk, P('think', 'thinking', -25)],
        [tHow, P('point', 'explaining', -35)],
        [tEnd, P('stand', 'happy', -15)],
      ]);
      s += HUD.banner(t, 0.2, 'Volume of a cylinder', { size: 72, y: 110, out: tWide - 0.4 });
      s += Tin.pill(t, tGap, 1330, 560, 'no gaps', 'green', 50, tAsk);
      s += Tin.pill(t, tTop, x, 200, 'full to the top', 'green', 50, tAsk);
      s += Tin.pill(t, tHow, x, 90, 'How much biscuit is in there?', 'dark', 62);
      const strike = K.fade(t, tNot + 0.6, 0.4);
      s += Tin.pill(t, tNot, 660, 196, 'how many biscuits', 'plain', 46, tCm - 0.1);
      if (strike > 0 && t < tCm)
        s += `<path d="M 450 196 H ${450 + 420 * strike}" stroke="#C23B3B" stroke-width="9" stroke-linecap="round"/>`;
      s += Tin.pill(t, tCm, x, 206, 'How many cm³?', 'brass', 66);
      return s;
    },
  });
})();
