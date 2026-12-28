// Scene 7, your turn, exam style [8]: (a) d = 26 cm, 26 pi and 169 pi; (b) 6 m2, r = 1.4 m;
// (c) C = 18 m, A = 25.8 m2. A 5-second pause first.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Circ;
  const { partA: A, partB: B, partC: C } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const a0 = S.said('Part a'),
        a1 = S.said('A circle has a diameter'),
        a2 = S.said('Write its'),
        b0 = S.said('Part b'),
        b1 = S.said('A round rug'),
        b2 = S.said('Work out its radius'),
        c0 = S.said('Part c'),
        c1 = S.said('The circumference of a round'),
        c2 = S.said('Work out its area'),
        tPause = S.said('work it out.') + 0.8,
        r0 = S.said('Part a', tPause),
        r1 = S.said('The circumference is'),
        r2 = S.said('The radius is thirteen'),
        r3 = S.said('Thirteen squared'),
        r4 = S.said('So the area'),
        u0 = S.said('Part b', tPause),
        u1 = S.said('Six divided'),
        u2 = S.said('The square root is'),
        u3 = S.said('So the radius'),
        v0 = S.said('Part c', tPause),
        v1 = S.said('Eighteen divided'),
        v2 = S.said('Halve it'),
        v3 = S.said('Pi r squared');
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
          ink(t, at + 0.5, X[i] + CW - 28, 176, `[${[3, 2, 3][i]}]`, {
            anchor: 'end',
            size: 38,
            fill: W.INK2,
          });
      });
      const q = (at, i, text, y = 236) => ink(t, at, X[i] + 28, y, text, { size: 37 });
      const mid = (i) => X[i] + CW / 2;
      const round = (at, i, o) => Circ.circle(mid(i), 445, 128, { op: W.fadeIn(t, at, 0.4), ...o });
      s += round(a1, 0, { fill: '#EEF5FA' }) + q(a2, 0, 'C and A in terms of π?');
      s += Circ.line(t, a1 + 0.6, mid(0) - 128, 445, mid(0) + 128, 445, { sw: 7 });
      s += ink(t, a1 + 1.2, mid(0), 425, `${A.d} cm`, { anchor: 'middle', ...J(46) });
      s += round(b1, 1, { fill: '#F6D9D2' }) + q(b2, 1, 'Radius, to 1 d.p.?');
      s += ink(t, b1 + 1, mid(1), 510, `${B.A} m²`, { anchor: 'middle', ...J(50) });
      s += Circ.line(t, b2, mid(1), 445, mid(1) + 128, 445, { sw: 7, dot: true });
      s += ink(t, b2 + 0.4, mid(1) + 64, 425, '?', { anchor: 'middle', ...J(48, W.RED_D) });
      s +=
        round(c1, 2, { fill: '#DDF0DF', edge: K.ease.io(K.prog(t, c1 + 0.4, 1.4)) }) +
        q(c2, 2, 'Area, to 1 d.p.?');
      s += ink(t, c1 + 1.6, mid(2), 300, `C = ${C.C} m`, { anchor: 'middle', ...J(44) });
      s += ink(t, c2, mid(2), 462, 'A = ?', { anchor: 'middle', ...J(48, W.RED_D) });
      const k = W.fadeIn(t, r0, 0.4);
      s += `<path d="${X.map((x) => `M ${x + 28} 606 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${k.toFixed(3)}"/>`;
      const w = (at, i, y, text, col = W.INK, size = 50) =>
        Circ.math(t, at, X[i] + 28, y, text, size, col);
      s +=
        w(r1, 0, 680, `C = ${A.d}π cm`, W.GREEN_D, 62) +
        w(r2, 0, 756, `r = ${A.d} ÷ 2 = ${A.r} cm`) +
        w(r3, 0, 822, `A = π × ${A.r}²`) +
        w(r4, 0, 900, `A = ${A.A}π cm²`, W.GREEN_D, 62);
      s +=
        w(u1, 1, 690, `r² = ${B.A} ÷ π = ${B.q}`, W.INK, 48) +
        w(u2, 1, 785, `r = √{${B.q}} = ${B.r2}`, W.INK, 46) +
        w(u3, 1, 890, `r = ${B.r1} m`, W.GREEN_D, 66);
      s +=
        w(v1, 2, 680, `d = ${C.C} ÷ π = ${C.d}`, W.INK, 48) +
        w(v2, 2, 750, `r = ${C.r}`, W.INK, 48) +
        w(v3, 2, 820, 'A = π × r²', W.INK, 48) +
        w(v3 + 0.8, 2, 900, `A = ${C.A1} m²`, W.GREEN_D, 62);
      s += HUD.banner(t, 0.4, 'Your turn', { x: 960, y: 480, size: 110, out: a0 - 0.3 });
      s += HUD.pauseCard(t, tPause, 5, 960, 765);
      return s;
    },
  });
})();
