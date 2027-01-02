// Scene 7, exam practice: which of three dice gave 128 reds in 400 throws, and is a spinner fair?
// Three parts, a 5-second pause, then the answers.
(() => {
  const W = Work;
  const { ink } = St;
  const { eq, spinner, group, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const words = { A: 'Three faces', B: 'Two out of six', C: 'One out of six' };
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const q = { A: S.said('Dice A'), B: S.said('Dice B'), C: S.said('Dice C') },
        tSal = S.said('Salma throws'),
        t128 = S.said('She gets red'),
        qA = S.said('Part A'),
        qB = S.said('Part B'),
        qC = S.said('Part C'),
        tIn = S.said('In two hundred'),
        f = [
          S.said('one comes', tIn),
          S.said('Two, forty-seven', tIn),
          S.said('Three,', tIn),
          S.said('Four,', tIn),
          S.said('Five,', tIn),
        ],
        tPause = S.said('work it out') + 0.9,
        tR = S.said('Ready'),
        aA = S.said('Part A', tR),
        a32 = S.said('zero point three two', tR),
        aB = S.said('Part B', tR),
        tCl = S.said('The closest'),
        tB = S.said('So, dice B'),
        aC = S.said('Part C', tR),
        c5 = S.said('one fifth', aC),
        c50 = S.said('That is about fifty'),
        c71 = S.said('But three came'),
        c31 = S.said('and four only'),
        cNot = S.said('They are not close'),
        cEnd = S.said('So the spinner is');
      let s = Board.board(t, { label: 'Exam practice' });
      // the three dice, each as its six faces
      Object.keys(q).forEach((d, j) => {
        const y = 165 + j * 110;
        let g = HUD.T(120, y + 22, d, { size: 62 });
        for (let i = 0; i < 6; i++)
          g += `<rect x="${170 + i * 84}" y="${y - 37}" width="74" height="74" rx="14" fill="${i < D.reds[d] ? '#D9534F' : '#FFFFFF'}" stroke="${Kit.OUT}" stroke-width="4"/>`;
        s += group(
          vis(t, q[d]),
          g +
            (d === 'B' && t > tCl
              ? `<rect x="78" y="${y - 52}" width="916" height="104" rx="20" fill="none" stroke="${W.GREEN_D}" stroke-width="7"/>`
              : ''),
        );
        const calc = { A: '3/6 = 0.5', B: '2/6 ≈ 0.33', C: '1/6 ≈ 0.17' }[d];
        s += ink(t, d === 'A' ? S.said(words.A, aB) : S.said(words[d], aB), 692, y + 18, calc, {
          ...J(48, d === 'B' && t > tCl ? W.GREEN_D : W.INK),
          ans: S.said('zero point', S.said(words[d], aB)),
        });
      });
      s += ink(t, tSal, 90, 530, 'Salma: 400 throws,', J(54));
      s += ink(t, t128, 600, 530, '128 red', J(54, W.RED_D));
      // the spinner and its table
      s += group(
        vis(t, qC),
        spinner(t, {
          x: 245,
          y: 745,
          r: 150,
          labels: ['1', '2', '3', '4', '5'],
          rest: 30,
          cols: ['#93C3EA', '#F3DF83', '#93D1B0', '#F0A8A2', '#C7B6EA'],
        }),
      );
      s += ink(t, tIn, 460, 640, '250 spins', J(50));
      s += Lab.table(t, {
        x: 440,
        y: 670,
        cols: [104, 104, 104, 104, 104],
        h: 100,
        head: 74,
        a: tIn,
        rows: [
          { cells: [1, 2, 3, 4, 5].map((n) => ({ text: n, size: 46 })) },
          {
            cells: D.five.map((v, i) => ({
              text: v,
              a: f[i] + 0.4,
              size: 54,
              fill: (i === 2 && t > c71) || (i === 3 && t > c31) ? '#F6D5D2' : null,
              ring: null,
            })),
          },
        ],
      });
      const X = 1030;
      const part = (y, a, l, txt) =>
        ink(t, a, X, y, l, J(52, W.BRASS_D)) + ink(t, a, X + 80, y, txt, { size: 42 });
      s += part(150, qA, '(a)', 'Experimental probability of red');
      s += eq(t, aA + 0.6, X + 80, 255, ['=', ['128', '400']], { size: 80 });
      s += ink(t, a32, X + 370, 284, '=  0.32', J(80, W.GREEN_D));
      s += part(410, qB, '(b)', 'Which dice, most likely?');
      s += ink(t, tCl, X + 80, 490, '0.33 is the closest to 0.32', { ...J(50) });
      s += ink(t, tB, X + 640, 410, 'Dice B', J(62, W.GREEN_D));
      s += part(600, qC, '(c)', 'Is this spinner fair? Give a reason.');
      s += ink(t, c5, X + 80, 680, 'fair: P = 1/5,', J(50));
      s += ink(t, c50, X + 400, 680, 'about 50 each', J(50, W.SKY_D));
      s += ink(t, c71, X + 80, 755, 'three: 71 times', {
        ...J(50, W.RED_D),
        ans: S.said('seventy-one', c71),
      });
      s += ink(t, c31, X + 475, 755, 'four: only 31', {
        ...J(50, W.RED_D),
        ans: S.said('thirty-one', c31),
      });
      s += ink(t, cNot, X + 80, 825, 'Not close to 50.', J(50));
      s += ink(t, cEnd, X + 80, 905, 'Probably not fair.  ✓', J(62, W.GREEN_D));
      s += HUD.pauseCard(t, tPause, 5, 1420, 790);
      return s;
    },
  });
})();
