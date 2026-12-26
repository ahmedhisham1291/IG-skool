// Scene 8, summary and payoff: the four statistics of grouped data and the book's method for the
// mean; the new route wins by about one minute, Mohamed sleeps one minute longer, and next morning
// it is Mohamed who is late.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const B = D.bus;
  const L = Plank({ x: 1150, y: 730, w: 650, d: B, b: 46, tall: 400 });
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tGr = S.said('When data is'),
        tW = S.said('Write the modal'),
        tMed = S.said('and the class'),
        tE = S.said('Work out estimates'),
        tR = S.said('For the mean'),
        tMul = S.said('midpoint times'),
        tAdd = S.said('add,', tMul),
        tDiv = S.said('then divide'),
        tWin = S.said('So the new'),
        tHap = S.said('Mohamed is very'),
        tSleep = S.said('Now he can'),
        tNext = S.said('Next morning'),
        tNot = S.said('Mohamed is not'),
        tNew = S.said('Nadeen starts');
      let s = Board.board(t, {
        label: t < tWin ? 'Summary' : t < tNext ? 'Which route is better?' : 'Next morning',
      });
      const k1 = 1 - W.fadeIn(t, tWin - 0.1, 0.4);
      if (k1 > 0) {
        const J = (at, y, txt, p = {}) => ink(t, at, 90, y, txt, { j: 1, size: 52, ...p });
        let a = J(tGr, 180, 'Grouped data: individual values not known', {
          size: 46,
          fill: W.RED_D,
        });
        a +=
          J(tW, 280, 'Write: the modal class interval,') +
          J(tMed, 350, 'the class where the median lies.');
        a += J(tE, 450, 'Estimate: the range and the mean.');
        a += g(
          W.fadeIn(t, tR),
          `<rect x="80" y="520" width="960" height="330" rx="24" fill="${W.INK}"/>`,
        );
        const M = (at, y, txt) => ink(t, at, 130, y, txt, { j: 1, size: 56, fill: '#FFFFFF' });
        a +=
          M(tMul, 610, 'Midpoint × frequency.') +
          M(tAdd, 700, 'Add.') +
          M(tDiv, 790, 'Divide by the total frequency.');
        const u = K.ease.io(K.prog(t, tR + 0.3, 1.2));
        a += L.plank(1, 1);
        a += L.blocks(
          (i, j) => {
            const p = L.pile(i, j),
              q = L.stack(B.mid[i], j);
            return [
              K.lerp(p[0], q[0], u) + (1 - u) * 6 * Math.sin(t * (1 + j * 0.2) + j),
              K.lerp(p[1], q[1], u),
            ];
          },
          () => 1,
          { txt: () => (t < tR ? '?' : '') },
        );
        s += g(k1, a);
      }
      const k2 = W.fadeIn(t, tWin) * (1 - W.fadeIn(t, tNext - 0.1, 0.4));
      if (k2 > 0) {
        let a = HUD.timedPill(t, 560, 210, 'New route: about 1 minute better', tWin + 0.4, {
          tone: 'green',
          size: 60,
        });
        a += `<rect x="41" y="700" width="1838" height="150" fill="#5B6F8C"/><path d="M 60 775 H 1860" stroke="#FFFFFF" stroke-width="8" stroke-dasharray="60 40"/>`;
        a += Draw.bus(500 + (t - tWin) * 24, 770, 1.35, t * 3);
        a += g(
          W.fadeIn(t, tSleep),
          `<g fill="#F5F7FA" stroke="${W.INK}" stroke-width="5"><circle cx="1560" cy="560" r="16"/><circle cx="1530" cy="506" r="26"/><rect x="1120" y="140" width="640" height="320" rx="150"/></g>` +
            `<rect x="1230" y="330" width="420" height="60" rx="20" fill="#1C6FB7"/><rect x="1230" y="290" width="120" height="50" rx="22" fill="#FFFFFF" stroke="${W.INK}" stroke-width="4"/>` +
            HUD.T(1480, 260, '+1 minute', { size: 64, fill: W.SKY_D }) +
            HUD.T(1600, 210, 'z z', { size: 44, fill: W.INK2 }),
        );
        a += Board.kid(
          t,
          'mohamed',
          by(t, [
            [0, P('celebrate', 'excited', -20)],
            [tSleep, P('stand', 'tired', -20)],
          ]),
          { x: 1610, y: 940, h: 340, a: tHap },
        );
        s += g(k2, a);
      }
      const k3 = W.fadeIn(t, tNext);
      if (k3 > 0) {
        const go = (t - tNext) * 130;
        let a = `<rect x="41" y="620" width="1838" height="150" fill="#5B6F8C"/><path d="M 60 695 H 1860" stroke="#FFFFFF" stroke-width="8" stroke-dasharray="60 40"/>`;
        a += Draw.stop(330, 620, 1.1) + Draw.clock(960, 210, 1, 7, 0);
        a += Draw.bus(Math.min(760 + go, 1560), 690, 1.2, go / 40);
        a += HUD.timedPill(t, 1360, 210, 'The bus: on time!', tNext + 0.6, {
          tone: 'green',
          size: 58,
        });
        a += HUD.timedPill(t, 560, 850, 'Mohamed: late!', tNot, { tone: 'red', size: 60 });
        s += g(k3, a);
        s += Board.kid(t, 'mohamed', P('celebrate', 'surprised', 60), {
          x: 170 + Math.min(60, (t - tNot) * 20),
          a: tNot,
        });
        s += g(W.fadeIn(t, tNew), Draw.notebook(1250, 850, 0.72, 'New log:', 'Mohamed', W.RED_D));
        s += Board.kid(t, 'nadeen', H('pencil', 'smug', -25), { x: 1560, a: tNew });
      }
      return s;
    },
  });
})();
