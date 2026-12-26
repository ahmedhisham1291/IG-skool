// Scene 2, the idea: the four statistics they know; Nadeen's log is grouped (3, 8, 5, 4); what
// 0 <= d < 4 means; one block is one morning, and nobody knows where in its class it stands.
(() => {
  const W = Work;
  const { P, H, by, ink, g, table } = St;
  const B = D.bus;
  const L = Plank({ x: 930, y: 740, w: 850, d: B, b: 58, tall: 300 });
  const N = (v) => 960 + (v / 8) * 800;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tK = ['the mode', 'the median', 'the mean', 'the range'].map((p) => S.said(p)),
        tAll = S.said('We can use'),
        tOld = S.said('Start with the'),
        tLook = S.said("Look at Nadeen's"),
        tNot = S.said('She did not'),
        tOnly = S.said('She only counted'),
        tCls = S.said('called classes'),
        tLet = S.said('The letter d'),
        tMe = S.said('This class means'),
        tBut = S.said('but not including'),
        tMod = S.said("Let's make a"),
        tOne = S.said('One block'),
        tPl = S.said('It stands on'),
        tThree = S.said('Three mornings are'),
        tFr = S.said('That is its'),
        tHow = S.said('How late was'),
        tGr = S.said('When data is'),
        tEx = S.said('So we cannot'),
        tLot = S.said('But we can still');
      let s = Board.board(t, { label: t < tOld ? 'Four ways to compare' : 'The old route' });
      const k0 = 1 - W.fadeIn(t, tOld - 0.1, 0.4);
      if (k0 > 0) {
        let a = '';
        ['Mode', 'Median', 'Mean', 'Range'].forEach((n, i) => {
          a += HUD.timedPill(t, 330 + i * 420, 400, n, tK[i], { tone: 'dark', size: 74 });
        });
        a += ink(t, tAll, 960, 620, 'Use all four to compare the routes.', {
          anchor: 'middle',
          j: 1,
          size: 64,
        });
        s += g(k0, a);
      }
      s += table(t, {
        x: 90,
        y: 120,
        rh: 88,
        size: 56,
        cols: [
          { w: 430, head: 'Delay, d (minutes)', at: tLook },
          { w: 290, head: t > tFr ? 'Frequency' : 'Mornings', at: tLook },
        ],
        rows: B.label.map((l, i) => [l, B.freq[i]]),
        at: (r, c) => tOnly + 0.3 + r * 0.25,
        hl: (r, c) =>
          (r === 0 && t > tMe && t < tGr) || (c === 0 && t > tCls && t < tLet) ? W.BRASS_L : null,
      });
      const J = (at, y, txt, p = {}) => ink(t, at, 330, y, txt, { j: 1, size: 50, ...p });
      s += J(tNot, 640, 'No exact minutes.', { fill: W.RED_D, out: tLet });
      s += J(tOnly, 720, 'Only groups: classes.', { out: tLet });
      const kN = W.fadeIn(t, tLet) * (1 - W.fadeIn(t, tMod - 0.2));
      if (kN > 0) {
        const y = 540;
        let a = HUD.T(1360, 250, B.label[0], { size: 140 });
        a += HUD.T(1360, 350, 'd is the delay, in minutes', {
          fam: 'Inter',
          weight: 500,
          size: 48,
          fill: W.INK2,
        });
        a += g(
          W.fadeIn(t, tMe),
          `<path d="M ${N(0)} ${y} H ${N(8)}" stroke="${W.INK}" stroke-width="5"/>` +
            [0, 2, 4, 6, 8]
              .map(
                (v) =>
                  `<path d="M ${N(v)} ${y - 14} v 28" stroke="${W.INK}" stroke-width="5"/>` +
                  HUD.T(N(v), y + 70, String(v), { size: 50 }),
              )
              .join('') +
            `<path d="M ${N(0)} ${y} H ${N(K.lerp(0, 4, K.prog(t, tMe + 0.4, 1.4)))}" stroke="${W.SKY_D}" stroke-width="18"/><circle cx="${N(0)}" cy="${y}" r="20" fill="${W.SKY_D}"/>` +
            HUD.T(N(0) + 30, y - 46, 'from 0', { size: 46, fill: W.SKY_D }),
        );
        a += g(
          W.fadeIn(t, tBut),
          `<circle cx="${N(4)}" cy="${y}" r="18" fill="#FFFFFF" stroke="${W.SKY_D}" stroke-width="8"/>` +
            HUD.T(N(4), y - 46, 'not 4', { size: 46, fill: W.RED_D }),
        );
        s += g(kN, a);
      }
      s += L.plank(W.fadeIn(t, tPl), W.fadeIn(t, tThree));
      s += L.blocks(
        (i, j) => {
          const free = W.fadeIn(t, tHow);
          const [px, py] = L.pile(i, j);
          return [px + free * 46 * Math.sin((t - tHow) * (0.9 + j * 0.23) + j), py];
        },
        (i, j) => (i === 0 ? K.pop(t, tThree + j * 0.3) : 0),
        { txt: () => (t > tHow + 0.4 ? '?' : '') },
      );
      s += g(
        W.fadeIn(t, tOne) * (1 - W.fadeIn(t, tThree)),
        L.one(1355, 480, L.COLS[0], 1).replace('<g ', '<g '),
      );
      s += HUD.timedPill(t, 1355, 260, '1 block = 1 morning', tOne, { tone: 'sky', size: 60 });
      s += J(tFr, 640, `Frequency: ${B.freq[0]} mornings`, { fill: W.SKY_D, out: tGr });
      s += J(tHow, 720, 'How late? We cannot tell.', { out: tGr });
      s += J(tGr, 640, 'Grouped data:', {});
      s += J(tGr + 0.8, 710, 'individual values not known', { size: 42, fill: W.RED_D });
      s += J(tEx, 790, 'No exact answers.', {});
      s += J(tLot, 870, 'But we can still say a lot!', { size: 46, fill: W.GREEN_D });
      s += Board.kid(
        t,
        'nadeen',
        by(t, [
          [0, H('clipboard', 'explaining', 25)],
          [tMod, P('point', 'happy', 25)],
          [tHow, P('shrug', 'puzzled', 25)],
          [tLot, P('point', 'happy', 25)],
        ]),
        { x: 170, a: tLook },
      );
      return s;
    },
  });
})();
