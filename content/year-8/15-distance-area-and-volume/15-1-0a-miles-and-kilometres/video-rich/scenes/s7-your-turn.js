// Scene 7, your turn, exam style [7]: (a) 136 km = 17 x 5 = 85 miles; (b) a milometer, 432 - 410 =
// 22 miles, 4 2/5 groups, 32 + 3 1/5 = 35 1/5 km; (c) 150 km or 95 miles: 152 km, so 95 miles. A 5-second
// pause first. Board mode: the exam sheet, three columns, each answer under its question.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Rd;
  const { partA: A, partB: B, bm, partC: C } = D;
  const X = [88, 684, 1280],
    CW = 560;
  // the car's counter: white digits on black wheels
  function milometer(t, a, x, y, n, name) {
    const k = W.fadeIn(t, a, 0.4);
    if (k <= 0) return '';
    let s = HUD.T(x, y + 48, name, {
      anchor: 'start',
      fam: 'Inter',
      weight: 500,
      size: 36,
      fill: W.INK2,
    });
    String(n)
      .padStart(4, '0')
      .split('')
      .forEach((d, i) => {
        s += `<rect x="${x + 200 + i * 62}" y="${y - 6}" width="58" height="76" rx="8" fill="#1B2A3F"/>${HUD.T(x + 229 + i * 62, y + 52, d, { size: 56, fill: '#FFFFFF' })}`;
      });
    return `<g opacity="${k.toFixed(3)}">${s}</g>`;
  }
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tUse = S.said('Use: five miles'),
        a0 = S.said('Part a'),
        b0 = S.said('Part b'),
        bM = S.said('In the morning'),
        bE = S.said('In the evening'),
        bH = S.said('How many kilometres'),
        c0 = S.said('Part c'),
        tPause = S.said('work it out.') + 0.8,
        a1 = S.said('One hundred and thirty-six divided'),
        a2 = S.said('Seventeen times'),
        b1 = S.said('First, how many'),
        bMix = S.said('Give your answer'),
        b2 = S.said('Twenty-two divided'),
        b3 = S.said('Four groups are'),
        b5 = S.said('Two fifths of'),
        b6 = S.said('So the car travelled'),
        c0b = S.said('Which is easier'),
        cE = S.said('Ninety-five divides'),
        c1 = S.said('Ninety-five divided'),
        c2 = S.said('Nineteen times'),
        c3 = S.said('That is more'),
        c4 = S.said('So ninety-five miles');
      let s = Board.board(t, { label: 'Exam practice' });
      s += ink(t, tUse, 960, 96, 'Use  5 miles ≈ 8 km', { anchor: 'middle', ...J(60, W.RED_D) });
      const answers = t > a1 - 0.3;
      const on = [
        answers ? t < b1 - 0.4 : t < b0,
        answers ? t > b1 - 0.4 && t < c0b - 0.4 : t < c0,
        answers ? t > c0b - 0.4 : t < tPause,
      ];
      [a0, b0, c0].forEach((a, i) => {
        const k = W.fadeIn(t, a, 0.4);
        if (k <= 0) return;
        s += `<rect x="${X[i]}" y="126" width="${CW}" height="796" rx="24" fill="${on[i] ? '#FFFDF8' : '#F5F7FA'}" stroke="${on[i] ? W.BRASS : W.LINE}" stroke-width="${on[i] ? 4 : 2}" opacity="${k.toFixed(3)}"/>`;
        s += ink(t, a, X[i] + 28, 192, `(${'abc'[i]})`, J(48));
        s += ink(t, a + 0.5, X[i] + CW - 28, 192, `[${[2, 3, 2][i]}]`, {
          anchor: 'end',
          size: 38,
          fill: W.INK2,
        });
      });
      const q = (a, i, y, l) => ink(t, a, X[i] + 28, y, l, { size: 42 });
      const w = (a, i, y, l, col = W.SKY_D, size = 56) => ink(t, a, X[i] + 28, y, l, J(size, col));
      s += q(a0 + 0.2, 0, 262, 'Convert 136 km') + q(a0 + 0.2, 0, 316, 'into miles.');
      s +=
        w(a1, 0, 620, `${A.km} ÷ 8 = ${A.groups}`) +
        w(a2, 0, 710, `${A.groups} × 5 = ${A.miles} miles`);
      s += w(a2 + 1.2, 0, 850, `✓  ${A.miles} miles`, W.GREEN_D, 68);
      s += q(b0 + 0.2, 1, 262, 'A milometer counts miles.');
      s +=
        milometer(t, bM, X[1] + 28, 300, B.start, 'Morning') +
        milometer(t, bE, X[1] + 28, 394, B.end, 'Evening');
      s += q(bH, 1, 520, 'How many km that day?');
      s += q(bMix, 1, 574, 'Answer: a mixed number.');
      s += w(b1 + 1.4, 1, 640, `${B.end} − ${B.start} = ${B.miles} miles`, W.SKY_D, 46);
      s += Rd.math(
        t,
        b2,
        X[1] + 28,
        700,
        [`${B.miles} ÷ 5 = ${bm.whole}`, [bm.n, 5], ' groups'],
        46,
        W.SKY_D,
      );
      s += w(b3, 1, 758, `${bm.whole} × 8 = ${bm.km} km`, W.SKY_D, 46);
      s += Rd.math(
        t,
        b5,
        X[1] + 28,
        818,
        [[bm.n, 5], ` of 8 = ${bm.plus}`, [bm.over, 5], ' km'],
        46,
        W.SKY_D,
      );
      s += Rd.math(
        t,
        b6,
        X[1] + 28,
        896,
        [`✓  ${bm.km + bm.plus}`, [bm.over, 5], ' km'],
        68,
        W.GREEN_D,
      );
      s +=
        q(c0 + 0.2, 2, 262, 'Which is further:') +
        q(c0 + 1, 2, 330, `${C.km} km  or  ${C.other.miles} miles?`);
      s += ink(t, cE, X[2] + 28, 470, '95 divides by 5:', { size: 42, fill: W.INK2 });
      s += ink(t, cE + 0.8, X[2] + 28, 520, 'change the miles', { size: 42, fill: W.INK2 });
      s +=
        w(c1, 2, 600, `${C.other.miles} ÷ 5 = ${C.other.groups}`) +
        w(c2, 2, 680, `${C.other.groups} × 8 = ${C.other.km} km`);
      s += w(c3, 2, 762, `${C.other.km} km > ${C.km} km`, W.BRASS_D);
      s += w(c4, 2, 850, `✓  ${C.other.miles} miles`, W.GREEN_D, 68);
      if (t < a1 - 0.2)
        s += `<g transform="translate(960,756)">${HUD.pauseCard(t, tPause, 5, 0, 0)}</g>`;
      return s;
    },
  });
})();
