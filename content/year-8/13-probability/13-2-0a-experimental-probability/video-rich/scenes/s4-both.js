// Scene 4, a dice: think and throw. 153 even numbers in 300 throws is 0.51; in theory 0.5. Very
// close, so the dice seems fair. A computer can throw for you: a simulation.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { eq, die, group, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tM = S.said('Mohamed throws'),
        tT = S.said('Here is his'),
        v = [
          S.said('One came'),
          S.said('Two,', tT),
          S.said('Three,', tT),
          S.said('Four,', tT),
          S.said('Five,', tT),
          S.said('Six,', tT),
        ],
        tF = S.said('Find the'),
        tE = S.said('Even means'),
        ev = { 2: S.said('two,', tE), 4: S.said('four', tE), 6: S.said('six', tE) },
        tAdd = S.said('Fifty-three plus'),
        t153 = S.said('one hundred and fifty-three'),
        tDiv = S.said('Divide by'),
        t51 = S.said('Zero point five one'),
        tTh = S.said('Now the theoretical'),
        t36 = S.said('Three even'),
        t5 = S.said('Zero point five', t36),
        tClose = S.said('Very close'),
        tFair = S.said('So the dice'),
        tArm = S.said('And if your arm'),
        tRnd = S.said('It chooses'),
        tSim = S.said('This is called a simulation');
      let s = Board.board(t, { label: 'Think, and throw' });
      const show = (n) => t > ev[n];
      const cols = [270, 245, 245, 245, 245, 245, 245];
      s += Lab.table(t, {
        x: 90,
        y: 130,
        cols,
        h: 110,
        a: tT,
        rows: [
          {
            cells: [
              { text: 'number', size: 46 },
              ...[1, 2, 3, 4, 5, 6].map((n) => ({
                svg: (x, y) => die(x, y, 84, n),
                fill: n % 2 === 0 && show(n) ? '#CDEBDD' : null,
              })),
            ],
          },
          {
            cells: [
              { text: 'frequency', size: 46, fill: '#EAF0F7' },
              ...D.dice.map((q, i) => ({
                text: q,
                a: v[i] + 0.5,
                size: 68,
                fill: (i + 1) % 2 === 0 && show(i + 1) ? '#CDEBDD' : null,
              })),
            ],
          },
        ],
      });
      if (t < tT + 0.3) {
        s += group(vis(t, 0.3, tT), Kit.roll(t, tM, 1, 1150, 600, 260, 4));
        s += ink(t, tM + 0.8, 1150, 850, '300 throws', { ...J(84), anchor: 'middle', out: tT });
        s += Board.kid(t, 'mohamed', P('point', 'happy', 25), {
          x: 520,
          y: 920,
          h: 480,
          a: 0.3,
          out: tT,
        });
      }
      s += ink(t, tF, 90, 450, 'P(even), experimental', J(60, W.SKY_D));
      s += ink(t, tAdd, 90, 550, '53 + 51 + 49', { ...J(72), out: tDiv });
      s += ink(t, t153, 552, 550, '=  153', { ...J(72), out: tDiv });
      s += eq(t, tDiv, 90, 560, ['=', ['153', '300']], { size: 88 });
      s += ink(t, t51, 400, 592, '=  0.51', J(92, W.GREEN_D));
      s += ink(t, tTh, 90, 730, 'P(even), theoretical', J(60, W.SKY_D));
      s += eq(t, t36, 90, 835, ['=', ['3', '6']], { size: 88 });
      s += ink(t, t5, 400, 867, '=  0.5', J(92, W.GREEN_D));
      s += HUD.timedPill(t, 1330, 500, 'very close', tClose, {
        tone: 'green',
        size: 76,
        out: tArm,
      });
      s += ink(t, tFair, 1330, 660, 'The dice seems fair.', {
        ...J(66),
        anchor: 'middle',
        out: tArm,
      });
      s += Board.kid(t, 'mohamed', P('thumbsUp', 'proud', -20), {
        x: 1740,
        y: 925,
        h: 330,
        a: tClose,
        out: tArm,
      });
      // the computer
      const k = vis(t, tArm);
      if (k > 0) {
        const n = (i) =>
          ((((Math.floor((t - tRnd) * 9) * 7 + i * 5 + ((i * i) % 11)) % 6) + 6) % 6) + 1;
        let g = `<rect x="980" y="420" width="700" height="400" rx="26" fill="#0F2542" stroke="#0A1A30" stroke-width="6"/><rect x="1010" y="450" width="640" height="320" rx="10" fill="#EAF3FB"/><path d="M 920 820 H 1740 L 1780 872 Q 1780 890 1760 890 H 900 Q 880 890 880 872 Z" fill="#B9C6D8" stroke="#0A1A30" stroke-width="6" stroke-linejoin="round"/>`;
        if (t > tRnd)
          for (let i = 0; i < 18; i++)
            g += die(1075 + (i % 6) * 102, 510 + Math.floor(i / 6) * 100, 74, n(i));
        s += group(k, g);
        s += HUD.timedPill(t, 1330, 420, 'simulation', tSim + 0.5, { tone: 'brass', size: 68 });
      }
      return s;
    },
  });
})();
