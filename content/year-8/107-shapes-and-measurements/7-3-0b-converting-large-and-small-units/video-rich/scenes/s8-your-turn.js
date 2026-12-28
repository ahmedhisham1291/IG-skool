// Scene 8, your turn, exam style [4]: (a) 2.7 Gm in m; (b) 83 000 mg in g; (c) 0.00006 kg in mg, in two
// steps. A 5-second pause first.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Circ;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const a0 = S.said('Part a'),
        a1 = S.said('Change two point'),
        b0 = S.said('Part b'),
        b1 = S.said('Change eighty-three'),
        c0 = S.said('Part c'),
        c1 = S.said('A large drop'),
        c2 = S.said('Write this in'),
        tPause = S.said('work it out.') + 0.8,
        r0 = S.said('Part a', tPause),
        r1 = S.said('One gigametre is'),
        r2 = S.said('So the answer is'),
        r3 = S.said('two billion'),
        u0 = S.said('Part b', tPause),
        u1 = S.said('One thousand milligrams'),
        u2 = S.said('Eighty-three thousand divided'),
        u3 = S.said('is eighty-three grams'),
        v0 = S.said('Part c', tPause),
        v1 = S.said('First, kilograms'),
        v2 = S.said('Multiply by one', v1),
        v3 = S.said('That is zero'),
        v4 = S.said('Then grams'),
        v5 = S.said('Multiply by one', v4),
        v6 = S.said('That is sixty');
      let s = Board.board(t, { label: 'Exam practice' });
      const ask = [a0, b0, c0],
        ans = [r0, u0, v0];
      ask.forEach((at, i) => {
        const k = W.fadeIn(t, at, 0.4);
        if (k <= 0) return;
        const hot =
          t < tPause ? t < (ask[i + 1] ?? 1e9) : t > ans[i] - 0.3 && t < (ans[i + 1] ?? 1e9) - 0.3;
        s += `<rect x="${X[i]}" y="112" width="${CW}" height="812" rx="24" fill="${hot ? '#FFFDF8' : '#F5F7FA'}" stroke="${hot ? W.BRASS : W.LINE}" stroke-width="${hot ? 4 : 2}" opacity="${k.toFixed(3)}"/>`;
        s +=
          ink(t, at, X[i] + 28, 176, `(${'abc'[i]})`, J(48)) +
          ink(t, at + 0.5, X[i] + CW - 28, 176, `[${[1, 1, 2][i]}]`, {
            anchor: 'end',
            size: 38,
            fill: W.INK2,
          });
      });
      const w = (at, i, y, text, col = W.INK, size = 52) =>
        Circ.math(t, at, X[i] + 28, y, text, size, col);
      s += w(a1, 0, 300, '2.7 Gm = ? m', W.INK, 60);
      s += w(b1, 1, 300, '83 000 mg = ? g', W.INK, 60);
      s += ink(t, c1, X[2] + 28, 236, 'A large drop of rain', { size: 38, fill: W.INK2 });
      s += w(c1 + 0.8, 2, 316, '0.00006 kg', W.INK, 60) + w(c2, 2, 396, '= ? mg', W.INK, 60);
      s += `<path d="${X.map((x) => `M ${x + 28} 450 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, r0, 0.4).toFixed(3)}"/>`;
      s +=
        w(r1, 0, 550, '1 Gm = 1 000 000 000 m', W.SKY_D, 42) +
        w(r2, 0, 660, '2.7 × 1 000 000 000', W.INK, 52) +
        w(r3, 0, 780, `= ${D.partA} m`, W.GREEN_D, 54);
      s +=
        w(u1, 1, 550, '1000 mg = 1 g', W.SKY_D) +
        w(u2, 1, 660, '83 000 ÷ 1000') +
        w(u3, 1, 780, `= ${D.partB} g`, W.GREEN_D, 66);
      s +=
        w(v1, 2, 535, 'kg → g', W.SKY_D) +
        w(v2, 2, 615, '0.00006 × 1000') +
        w(v3, 2, 690, `= ${D.partC.g} g`);
      s +=
        w(v4, 2, 775, 'g → mg', W.SKY_D) +
        w(v5, 2, 845, `${D.partC.g} × 1000`, W.INK, 46) +
        Circ.math(t, v6, X[2] + 316, 845, `= ${D.partC.mg} mg`, 52, W.GREEN_D);
      s += HUD.banner(t, 0.4, 'Your turn', { x: 960, y: 480, size: 110, out: a0 - 0.3 });
      s += HUD.pauseCard(t, tPause, 5, 960, 650);
      return s;
    },
  });
})();
