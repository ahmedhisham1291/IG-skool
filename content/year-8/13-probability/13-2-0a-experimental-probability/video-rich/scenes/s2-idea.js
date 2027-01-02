// Scene 2, the idea, side by side: a dice we can think about (theoretical), a bottle we must throw
// and count (experimental): frequency divided by the total number of throws.
(() => {
  const W = Work;
  const { ink } = St;
  const { eq, die, group, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tThink = S.said('we can think'),
        tSix = S.said('Six numbers'),
        tP = S.said('So the probability of a five'),
        t16 = S.said('one sixth'),
        tNo = S.said('We did not'),
        tTh = S.said('This is called the theoretical'),
        tBut = S.said('But a bottle'),
        tNot = S.said('Standing and falling'),
        tSo = S.said('So we throw'),
        tM = S.said('Mohamed writes'),
        t10 = S.said('Ten throws'),
        t4 = S.said('and four times'),
        tOut = S.said('Four out of ten'),
        tDec = S.said('zero point four'),
        tEx = S.said('This is called the experimental'),
        tIs = S.said('It is the number'),
        tName = S.said('How many times it'),
        tFr = S.said('The frequency'),
        tF = S.said('So, frequency');
      let s = Board.board(t, { label: 'The idea' });
      s += group(vis(t, tBut), `<path d="M 920 120 V 680" stroke="${W.LINE}" stroke-width="5"/>`);
      // left: think
      s += ink(t, tThink, 480, 160, 'Think first', { ...J(64), anchor: 'middle' });
      for (let n = 1; n <= 6; n++)
        s += group(
          vis(t, n === 1 ? 0.2 : tSix + n * 0.1, null, 0.3),
          die(155 + (n - 1) * 130, 275, 108, n, { ring: n === 5 && t > tP ? W.GREEN_D : null }),
        );
      s += ink(t, tP, 230, 458, 'P(5)', J(80));
      s += eq(t, t16, 430, 430, ['=', ['1', '6']], { size: 96, fill: W.GREEN_D });
      s += ink(t, tNo, 480, 570, 'no throwing', { size: 46, anchor: 'middle', fill: W.INK2 });
      s += ink(t, tTh, 480, 668, 'theoretical probability', {
        ...J(66, W.SKY_D),
        anchor: 'middle',
      });
      // right: throw and count
      s += ink(t, tSo, 1390, 160, 'Throw it, and count', { ...J(64), anchor: 'middle' });
      const fly = t > tSo && t < tM;
      s += fly
        ? Lab.toss(t, tSo + 0.2, 1, {
            x0: 1010,
            y0: 420,
            x1: 1060,
            floor: 460,
            h: 230,
            up: 120,
            stands: true,
          })
        : group(vis(t, tBut), Lab.shade(1060, 460, 230) + Lab.bottle(1060, 345, 230));
      s += ink(t, tNot, 1480, 300, 'standing and falling:', {
        size: 48,
        anchor: 'middle',
        out: tM - 0.1,
      });
      s += ink(t, tNot + 0.8, 1480, 380, 'not equally likely', {
        ...J(58, W.RED_D),
        anchor: 'middle',
        out: tM - 0.1,
      });
      s += Lab.table(t, {
        x: 1190,
        y: 215,
        cols: [300, 340],
        h: 110,
        head: 76,
        a: tM,
        rows: [
          { cells: ['throws', 'times standing'] },
          {
            cells: [
              { text: '10', a: t10, size: 72 },
              { text: '4', a: t4, size: 72 },
            ],
          },
        ],
      });
      s += eq(t, tOut, 1190, 510, [['4', '10']], { size: 84 });
      s += ink(t, tDec, 1340, 540, '=  0.4', J(92, W.GREEN_D));
      s += ink(t, tEx, 1390, 668, 'experimental probability', {
        ...J(66, W.SKY_D),
        anchor: 'middle',
      });
      // the rule, across the board
      const k = vis(t, tIs);
      if (k > 0) {
        s += W.sheet(90, 720, 1740, 200, k, { fill: '#FBF6EA' });
        s += ink(t, tIs, 130, 838, 'experimental probability  =', J(58));
        s += ink(t, tIs + 0.5, 1240, 800, 'number of times it happened', {
          ...J(52),
          anchor: 'middle',
          out: tFr - 0.1,
        });
        s += ink(t, tFr, 1240, 800, 'frequency', { ...J(68, W.GREEN_D), anchor: 'middle' });
        s += group(
          vis(t, tIs + 0.5),
          `<path d="M 880 824 H 1600" stroke="${W.INK}" stroke-width="6" stroke-linecap="round"/>`,
        );
        s += ink(
          t,
          S.said('divided by', tIs),
          1240,
          888,
          t > S.said('total number', tF) ? 'total number of throws' : 'number of throws',
          { ...J(54), anchor: 'middle' },
        );
      }
      s += Board.kid(t, 'mohamed', St.P('write', 'explaining', -25), {
        x: 1660,
        y: 920,
        h: 430,
        a: tM,
        out: tEx - 0.2,
      });
      return s;
    },
  });
})();
