// Scene 6, the common mistake: Hana calls a coin biased after ten throws. Ten throws jump about;
// after 200 throws the coin gives 0.52, very close to 0.5.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { coin, eq, group, vis } = Kit;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  // ten throws in a row with the heads named by place
  const SETS = [
    ['HHTHHHTHTH', 7],
    ['THTTHTHTTH', 4],
    ['HTHHTHTHTH', 6],
  ];
  SETS.forEach(([s, h]) => {
    if ([...s].filter((c) => c === 'H').length !== h) throw new Error('coins: ' + s);
  });
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tH = S.said('Hana throws'),
        t7 = S.said('Seven heads'),
        tMag = S.said('It is a magic'),
        tBi = S.said('It is biased'),
        tIs = S.said('Is it?'),
        tM = S.said('Mohamed throws'),
        t4 = S.said('and four heads'),
        tMore = S.said('Ten more'),
        t6 = S.said('and six heads'),
        tJ = S.said('With ten throws'),
        tN = S.said('That is normal'),
        t200 = S.said('So they throw'),
        t104 = S.said('One hundred and four heads'),
        tD = S.said('One hundred and four divided'),
        t52 = S.said('zero point five two'),
        tTh = S.said('In theory'),
        tC = S.said('Very close'),
        tFair = S.said('So the coin'),
        tFew = S.said('A few throws'),
        tMany = S.said('You need many');
      let s = Board.board(t, { label: 'A common mistake' });
      const row = (y, a, i, who, tn) => {
        const [seq, h] = SETS[i];
        let g = ink(t, a, 90, y + 18, who, { ...J(52) });
        [...seq].forEach((c, j) => {
          g += group(
            vis(t, a + 0.3 + j * Math.min(0.14, (tn - a - 0.4) / 10), null, 0.2),
            coin(385 + j * 94, y, 42, c),
          );
        });
        return g + ink(t, tn, 1350, y + 24, `${h} heads`, J(66, i ? W.INK : W.RED_D));
      };
      s += row(200, tH, 0, 'Hana', t7);
      s += row(320, tM, 1, 'Mohamed', t4);
      s += row(440, tMore, 2, 'Mohamed', t6);
      s += HUD.timedPill(t, 760, 640, 'A magic coin! It is biased!', tMag, {
        tone: 'red',
        size: 66,
        out: tIs,
      });
      s += HUD.timedPill(t, 760, 640, 'Is it?', tIs, { tone: 'brass', size: 76, out: tM });
      s += Board.kid(
        t,
        'hana',
        by(t, [
          [0, P('stand', 'happy', -25)],
          [t7, P('cheer', 'excited', -20)],
          [tIs, P('think', 'puzzled', -25)],
        ]),
        { x: 1700, y: 925, h: 430, a: tH, out: tM + 0.3 },
      );
      s += ink(t, tJ, 90, 600, '10 throws: 7, 4, 6 heads. It jumps about.', {
        ...J(60, W.BRASS_D),
        out: t200,
      });
      s += ink(t, tN, 90, 690, 'That is normal, even with a fair coin.', { size: 50, out: t200 });
      s += ink(t, t200, 90, 590, '200 throws:', J(64));
      s += ink(t, t104, 470, 590, '104 heads', J(64, W.SKY_D));
      s += eq(t, tD, 90, 730, [['104', '200']], { size: 90 });
      s += ink(t, t52, 300, 762, '=  0.52', J(90, W.GREEN_D));
      s += ink(t, tTh, 760, 762, 'theory: 0.5', J(66));
      s += HUD.timedPill(t, 1320, 740, 'very close', tC, { tone: 'green', size: 58 });
      s += ink(t, tFair, 1190, 620, 'The coin seems fair.', J(58, W.GREEN_D));
      s += HUD.timedPill(
        t,
        900,
        888,
        t > tMany
          ? 'A few throws cannot tell you. You need many.'
          : 'A few throws cannot tell you.',
        tFew,
        { tone: 'brass', size: 52 },
      );
      return s;
    },
  });
})();
