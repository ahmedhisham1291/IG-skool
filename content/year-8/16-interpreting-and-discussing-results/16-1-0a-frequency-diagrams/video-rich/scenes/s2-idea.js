// Scene 2, the idea: one block for each student. Every block stands on its number (0 to 19); the
// piles are tiny. The neighbours are pushed together into four boxes of five places, and the piles
// show a shape. A box is a class; how many blocks are in it is the frequency (5 in the first).
(() => {
  const W = Work;
  const BL = Blocks;
  const { P, H, ink, g } = St;
  const X0 = 175,
    STEP = 82.6,
    FLOOR = 800,
    BW = 70,
    BH = 62,
    WIDE = 230,
    TALL = 58;
  const place = (v) => X0 + STEP * v;
  const mid = (c) => (place(D.classes[c][0]) + place(D.classes[c][1])) / 2;
  const half = STEP * 2.5 - 9;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tName = S.said('The picture is'),
        tShow = S.said('It shows'),
        tLet = S.said("Let's build"),
        tOne = S.said('Every student gets'),
        tWrite = S.said('You write'),
        t3 = S.said('Three pencils lost'),
        t3b = S.said('number three'),
        t7 = S.said('number seven'),
        tE = S.said("And Eslam's"),
        t17 = S.said('on seventeen'),
        tAll = S.said('Now all twenty'),
        tDown = S.end('are down'),
        tTwo = S.said('No pile'),
        tPush = S.said("So let's push"),
        tc = ['Zero one two', 'Five to nine share', 'Then ten to', 'Then fifteen to'].map((p) =>
          S.said(p),
        ),
        tShape = S.said('and we can see'),
        tWhy = S.said('That is why'),
        tGr = S.said('We call it'),
        tCl = S.said('Each box is'),
        tNot = S.said('Not a school'),
        tIn = S.said('In maths'),
        tHigh = S.said('And how high'),
        tCount = S.said('Count the blocks'),
        t5 = S.said('Five blocks'),
        tSo = S.said('so five students'),
        tFr = S.said('That number is called'),
        tMean = S.said('Frequency means');
      const early = { 0: t3b, 1: t7, 7: t17 };
      const rest = D.pencils.map((_, i) => i).filter((i) => !(i in early));
      const t0 = t17 + 1.1;
      const land = (i) => early[i] ?? t0 + (rest.indexOf(i) * (tDown - 0.5 - t0)) / 16;
      const counted = (r) => t > tCount + 0.15 + r * 0.24;
      let s = Board.board(t, { label: t < tPush ? 'One block for each student' : '' });
      // the name and what it shows
      s += g(
        1 - W.fadeIn(t, tOne - 0.1, 0.4),
        HUD.timedPill(t, 960, 330, 'Frequency diagram', S.said('frequency diagram'), {
          tone: 'dark',
          size: 110,
        }) +
          ink(t, tShow, 960, 510, 'It shows how often values happen.', {
            j: 1,
            size: 72,
            anchor: 'middle',
          }) +
          g(
            W.fadeIn(t, tLet),
            [-1, 0, 1].map((d) => BL.block(960 + d * 170, 760, 130, 118, null)).join(''),
          ),
      );
      // one big block: one student, with that student's number
      const kB = W.fadeIn(t, tOne) * (1 - W.fadeIn(t, t3 - 0.1, 0.4));
      s += g(
        kB,
        BL.block(960, 640, 300, 270, t >= tWrite + 0.6 ? '?' : null, { size: 170 }) +
          HUD.timedPill(t, 960, 210, '1 student = 1 block', tOne + 0.3, { tone: 'sky', size: 76 }) +
          ink(t, tWrite + 0.6, 1160, 520, 'your number', { size: 54, fill: W.INK2 }),
      );
      // the floor with its places
      const mv = tc.map((a) => K.ease.io(K.prog(t, a + 0.2, 1)));
      let a = `<path d="M 100 ${FLOOR} H 1820" stroke="${W.INK}" stroke-width="6" stroke-linecap="round"/>`;
      for (let v = 0; v < 20; v++) {
        const on =
          (v === 3 && t > t3 && t < t7 - 1) ||
          (v === 7 && t > t7 - 1 && t < tE) ||
          (v === 17 && t > t17 - 0.4 && t < tAll);
        a += HUD.T(place(v), FLOOR + 54, String(v), {
          size: on ? 60 : 42,
          fill: on ? W.BRASS_D : W.INK2,
        });
      }
      D.classes.forEach((_, c) => {
        a += BL.box(
          mid(c) - half,
          mid(c) + half,
          FLOOR,
          c === 1 ? 560 : 345,
          W.fadeIn(t, tc[c]),
          W.BRASS_D,
          {
            fill: t > tHigh && c === 0 ? W.BRASS_L : 'none',
          },
        );
        a += g(
          W.fadeIn(t, tc[c] + 1),
          HUD.T(mid(c), FLOOR + 118, D.label(D.classes[c]), { size: 60 }),
        );
      });
      D.pencils.forEach((v, i) => {
        const u = K.pop(t, land(i), 0.45);
        if (u <= 0) return;
        const c = D.classOf[i],
          m = mv[c],
          r = BL.inClass[i];
        const y1 = FLOOR - 6 - r * TALL;
        const gold = (c === 0 && counted(r)) || (i === 7 && t < tPush);
        a += BL.block(
          K.lerp(place(v), mid(c), m),
          K.lerp(FLOOR - 4 - BL.onPlace[i] * BH, y1, m) - (1 - u) * 260,
          K.lerp(BW, WIDE, m),
          K.lerp(BH, TALL, m),
          v,
          { k: u, col: gold ? BL.GOLD : BL.COL },
        );
        if (c === 0 && counted(r))
          a += HUD.T(mid(0) + 152, y1 - 14, String(r + 1), { size: 48, fill: W.BRASS_D });
      });
      s += g(W.fadeIn(t, t3), a);
      s += HUD.timedPill(t, 960, 250, '20 blocks', tAll + 0.6, {
        tone: 'sky',
        size: 72,
        out: tPush,
      });
      s += ink(t, tTwo, 960, 400, 'No pile is higher than 2', {
        anchor: 'middle',
        j: 1,
        size: 60,
        fill: W.INK2,
        out: tPush,
      });
      // the words, one at a time, along the top
      const top = (at, out, txt, tone = 'dark', size = 62) =>
        HUD.timedPill(t, 1180, 130, txt, at, { tone, size, out });
      s += HUD.timedPill(t, 960, 130, 'Push the neighbours together', tPush, {
        tone: 'brass',
        size: 58,
        out: tShape - 0.4,
      });
      s += top(tShape, tWhy, 'Now we see a shape', 'sky');
      s += top(tWhy, tGr, 'That is why we group', 'brass');
      s += top(tGr, tCl, 'Grouped data');
      s += top(tCl, tHigh, 'One box = one class');
      const card = (at, out, lines) =>
        g(
          St.op(t, at, out),
          `<rect x="1010" y="232" width="820" height="${lines.length * 74 + 50}" rx="22" fill="#FFFFFF" stroke="${W.BRASS_D}" stroke-width="4"/>` +
            lines.map((l, i) => HUD.T(1420, 304 + i * 74, l, { size: 52 })).join(''),
        );
      s += card(tNot, tIn - 0.35, ['Not a school class!']);
      s += card(tIn, tHigh, ['Class: a group of values', 'that sit together']);
      s += top(tSo, tFr + 0.7, '5 blocks = 5 students', 'sky');
      s += top(tFr + 1.1, null, 'Frequency = 5');
      s += card(tMean, null, ['Frequency: how many', 'values are in the class']);
      s += Board.kid(t, 'youssef', H('clipboard', 'happy', 20), {
        x: 420,
        a: tOne,
        out: t3 - 0.2,
        h: 420,
        y: 840,
      });
      s += Board.kid(t, 'eslam', P('point', 'proud', 20), {
        x: 1330,
        a: tE,
        out: t17 + 0.9,
        h: 330,
        y: FLOOR + 4,
      });
      return s;
    },
  });
})();
