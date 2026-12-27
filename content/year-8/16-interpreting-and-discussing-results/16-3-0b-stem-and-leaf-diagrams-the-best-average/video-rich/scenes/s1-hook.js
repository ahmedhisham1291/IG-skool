// Scene 1, hook: the packet says "about 30 crisps". Ahmed counts 18, eats one, 17. Talia and Yassir open
// nine more packets: ten packets, and a lot of crumbs.
(() => {
  const W = Work;
  const { P, by, g } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tAb = S.said('About thirty'),
        tAh = S.said('Ahmed opens'),
        t18 = S.said('Eighteen'),
        tAn = S.said('He is very'),
        tAg = S.said('He counts again'),
        tSt = S.said('Still eighteen'),
        tEat = S.said('Then he eats'),
        t17 = S.said('Seventeen'),
        tTrue = S.said('Is the packet'),
        tOne = S.said('One packet is'),
        tNine = S.said('So Talia'),
        tTen = S.said('That makes ten'),
        tCr = S.said('and a lot'),
        tToday = S.said('Today we use');
      let s = Board.board(t);
      s += `<rect x="42" y="26" width="1836" height="916" fill="#EAF2F8"/>` + Draw.table(700);
      const one = 1 - W.fadeIn(t, tNine - 0.1);
      // one packet: closed, then open with its crisps counted out on the table
      const open = t > tAh + 0.6;
      const move = K.ease.io(K.prog(t, tAh - 0.3, 0.8));
      s += g(one, Draw.bag(K.lerp(700, 420, move), 415, 0.95, null, { open }));
      s += g(
        one,
        HUD.timedPill(t, 1300, 230, 'about 30 crisps?', tAb, {
          tone: 'brass',
          size: 72,
          out: tAh - 0.1,
        }),
      );
      const step = Math.max(0.05, (t18 - tAh - 1) / 18);
      for (let i = 0; i < 18; i++) {
        const a = tAh + 0.8 + i * step;
        if (i === 17 && t > tEat + 0.5) continue;
        s += g(
          W.fadeIn(t, a, 0.15) * one,
          Draw.crisp(700 + (i % 9) * 82, 595 + Math.floor(i / 9) * 66, 0.9, (i * 47) % 40),
        );
      }
      const n = t < tAh + 0.8 ? 0 : Math.min(18, 1 + Math.floor((t - tAh - 0.8) / step));
      const shown =
        t > t17
          ? 17
          : t > tAg && t < tSt
            ? Math.min(18, 1 + Math.floor((18 * (t - tAg)) / (tSt - tAg)))
            : n;
      if (shown)
        s += g(
          one,
          HUD.T(1010, 430, String(shown), { size: 250, fill: t > t18 ? W.RED_D : W.INK }),
        );
      s += HUD.timedPill(t, 1010, 130, 'only 18!', tAn, { tone: 'red', size: 66, out: tEat - 0.1 });
      s += HUD.timedPill(t, 1110, 130, 'Is it telling the truth?', tTrue, {
        tone: 'dark',
        size: 66,
        out: tOne - 0.1,
      });
      s += HUD.timedPill(t, 1110, 130, 'one packet is not enough', tOne, {
        tone: 'brass',
        size: 62,
        out: tNine - 0.1,
      });
      // ten packets on the table, the monster last
      D.crisps.forEach((v, i) => {
        const k = K.pop(t, tNine + i * 0.22, 0.35);
        if (k <= 0) return;
        const z = v === 60 ? 0.4 : 0.26;
        s += Draw.bag(430 + i * 113 + (v === 60 ? 32 : 0), 700 - 300 * z, z * k, null, {
          small: true,
          open: true,
        });
      });
      if (t > tCr)
        for (let i = 0; i < 26; i++)
          s += g(
            W.fadeIn(t, tCr + i * 0.03, 0.2),
            Draw.crisp(
              190 + ((i * 367) % 1540),
              722 + ((i * 53) % 190),
              0.3 + (i % 3) * 0.08,
              i * 71,
            ),
          );
      s += HUD.timedPill(t, 960, 150, '10 packets', tTen, {
        tone: 'dark',
        size: 74,
        out: tToday - 0.1,
      });
      s += HUD.timedPill(t, 960, 150, 'Today: find a fair answer', tToday, {
        tone: 'green',
        size: 68,
      });
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('stand', 'happy', -10)],
          [tAh, P('point', 'determined', -20)],
          [t18, P('puzzled', 'surprised', -10)],
          [tAn, P('handsOnHips', 'worried', -10)],
          [tAg, P('point', 'determined', -20)],
          [tSt, P('handsOnHips', 'worried', -10)],
          [tEat, P('stand', 'smug', -10)],
          [t17, P('shrug', 'oops', 0)],
        ]),
        { x: 1640, a: 0.3, out: tNine - 0.1, h: 470, y: 930 },
      );
      s += Board.kid(t, 'talia', P('present', 'happy', 15), {
        x: 240,
        a: tNine,
        h: 470,
        y: 930,
      });
      s += Board.kid(t, 'yassir', P('cheer', 'happy', 15), {
        x: 1700,
        a: tNine + 0.4,
        h: 470,
        y: 930,
      });
      return s;
    },
  });
})();
