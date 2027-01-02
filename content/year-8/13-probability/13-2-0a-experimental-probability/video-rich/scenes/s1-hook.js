// Scene 1, hook, in the kitchen: Yassir's bottle turns in the air and lands standing, then it falls
// over. Hana says a half. There is no tray and no tree for a bottle: throw it many times.
(() => {
  const { P, by } = St;
  const { group, vis, die } = Kit;
  Lesson.add({
    id: 's1',
    place: () => true,
    draw(t, S) {
      const tHas = S.said('He has'),
        tThrow = S.said('He throws'),
        tLand = S.said('and it lands'),
        tUp = S.said('Standing up!'),
        tCannot = S.said('Hana and Mohamed'),
        tAgain = S.said('Do it again'),
        tFall = S.said('This time'),
        tOver = S.said('over', tFall),
        tQ = S.said('So what is'),
        tH = S.said('Hana says'),
        tTwo = S.said('Two results'),
        tHalf = S.said('So it is a half'),
        tIs = S.said('Is she right'),
        tTray = S.said('We cannot draw a tray'),
        tTree = S.said('We cannot draw a tree'),
        tHow = S.said('So how do we'),
        tWe = S.said('We throw it'),
        tMany = S.said('Many times'),
        tExp = S.said('with an experiment');
      const fl = { x0: 560, y0: 560, x1: 1150, floor: 890, h: 300 };
      let s = HUD.banner(t, 0.2, 'Experimental probability', { y: 130, out: tThrow });
      // the two throws
      if (t < tThrow) s += group(vis(t, tHas), Lab.bottle(560, 560, 300));
      else if (t < tFall - 0.2)
        s += Lab.toss(t, tThrow, tLand + 0.35 - tThrow, { ...fl, stands: true });
      else if (t < tH)
        s += Lab.toss(t, tFall, Math.max(0.5, tOver - 0.5 - tFall), { ...fl, stands: false });
      s += HUD.timedPill(t, 1100, 430, 'Standing up!', tUp, {
        tone: 'green',
        size: 70,
        out: tAgain,
      });
      s += HUD.timedPill(t, 1200, 560, 'It falls over.', tOver, { tone: 'red', size: 62, out: tQ });
      s += HUD.timedPill(t, 1180, 250, 'P(it lands standing up) = ?', tQ, {
        tone: 'dark',
        size: 68,
        out: tH,
      });
      s += Board.kid(
        t,
        'yassir',
        by(t, [
          [0, P('present', 'happy', 25)],
          [tThrow, P('point', 'excited', 25)],
          [tUp, P('cheer', 'cheer', 20)],
          [tAgain, P('point', 'determined', 25)],
          [tOver, P('shrug', 'surprised', 25)],
        ]),
        { x: 330, y: 935, h: 510, a: -1, out: tH - 0.1 },
      );
      s += Board.kid(t, 'mohamed', P('stand', 'surprised', -25), {
        x: 1480,
        y: 935,
        h: 500,
        a: tCannot,
        out: tFall - 0.1,
      });
      s += Board.kid(t, 'hana', P('stand', 'surprised', -25), {
        x: 1740,
        y: 935,
        h: 455,
        a: tCannot,
        out: tFall - 0.1,
      });
      // Hana's two results
      const k = vis(t, tH, tTray - 0.1);
      s += group(
        k,
        Lab.shade(760, 880, 300) +
          Lab.bottle(760, 730, 300) +
          Lab.shade(1090, 880, 300) +
          Lab.bottle(1090, 822, 300, 90),
      );
      s += HUD.timedPill(t, 1090, 620, '2 results', tTwo, { tone: 'sky', size: 66, out: tTray });
      s += HUD.bubble(t, tHalf, 'So it is a half.', 760, 260, 400, 400, { size: 64, out: tTray });
      s += HUD.timedPill(t, 1420, 260, 'Is she right?', tIs, {
        tone: 'brass',
        size: 66,
        out: tTray,
      });
      s += Board.kid(t, 'hana', P('count', 'explaining', 25), {
        x: 320,
        y: 935,
        h: 500,
        a: tH,
        out: tTray - 0.1,
      });
      // no tray, no tree
      const cross = (x, y, a) =>
        group(
          vis(t, a + 0.5),
          `<path d="M ${x - 150} ${y - 110} L ${x + 150} ${y + 110} M ${x + 150} ${y - 110} L ${x - 150} ${y + 110}" stroke="#C23B3B" stroke-width="22" stroke-linecap="round"/>`,
        );
      let g = '';
      for (let i = 0; i < 12; i++)
        g += `<rect x="${500 + (i % 4) * 80}" y="${390 + Math.floor(i / 4) * 80}" width="74" height="74" rx="8" fill="#FFFFFF" stroke="#0F2542" stroke-width="4"/>`;
      s +=
        group(vis(t, tTray, tWe - 0.1), g) +
        group(vis(t, tTray, tWe - 0.1), cross(657, 507, tTray));
      const tree =
        '<path d="M 1260 510 L 1400 430 M 1260 510 L 1400 590 M 1400 430 L 1560 385 M 1400 430 L 1560 475 M 1400 590 L 1560 545 M 1400 590 L 1560 635" stroke="#FFFFFF" stroke-width="26" stroke-linecap="round" fill="none"/><path d="M 1260 510 L 1400 430 M 1260 510 L 1400 590 M 1400 430 L 1560 385 M 1400 430 L 1560 475 M 1400 590 L 1560 545 M 1400 590 L 1560 635" stroke="#0F2542" stroke-width="11" stroke-linecap="round" fill="none"/>';
      s += group(vis(t, tTree, tWe - 0.1), tree + cross(1410, 510, tTree));
      s += group(vis(t, tTray, tWe - 0.1), Lab.shade(1010, 900, 260) + Lab.bottle(1010, 770, 260));
      s += HUD.timedPill(t, 960, 220, 'So how do we find it?', tHow, {
        tone: 'dark',
        size: 66,
        out: tWe,
      });
      // many throws
      if (t > tWe) {
        const d = 1.05;
        for (let i = 0; i < 4; i++) {
          const a = tWe + i * 0.55;
          if (t > a)
            s += Lab.toss(t, a, d, {
              x0: 480,
              y0: 560,
              x1: 800 + i * 290,
              floor: 900,
              h: 220,
              stands: i === 1,
              up: 330,
            });
        }
        s += HUD.timedPill(t, 1100, 190, 'Throw it many times.', tMany, {
          tone: 'dark',
          size: 70,
          out: tExp,
        });
        s += HUD.timedPill(t, 1100, 190, 'An experiment', tExp, { tone: 'brass', size: 84 });
      }
      s += Board.kid(t, 'yassir', P('point', 'determined', 25), { x: 310, y: 935, h: 510, a: tWe });
      return s;
    },
  });
})();
