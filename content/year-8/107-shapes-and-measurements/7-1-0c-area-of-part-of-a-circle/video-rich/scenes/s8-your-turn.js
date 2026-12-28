// Scene 8, your turn, exam style [7]: (a) d = 18 m, 127.2 m2; (b) a quarter-circle, r = 6 cm, 9 pi;
// (c) the perimeter with r = 5 m, 25.7 m. A 5-second pause first.
(() => {
  const W = Work;
  const { ink } = St;
  const { J } = Circ;
  const { partA: A, partB: B, partC: C } = D;
  const X = [72, 672, 1272],
    CW = 576;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const a0 = S.said('Part a'),
        a1 = S.said('A semicircle has a diameter'),
        a2 = S.said('Work out its area'),
        b0 = S.said('Part b'),
        b1 = S.said('A quarter-circle has'),
        b2 = S.said('Work out its area in'),
        c0 = S.said('Part c'),
        c1 = S.said('A semicircle has a radius'),
        c2 = S.said('Work out its perimeter'),
        tPause = S.said('work it out.') + 0.8,
        r0 = S.said('Part a', tPause),
        r1 = S.said('The radius is nine'),
        r2 = S.said('Nine squared'),
        r3 = S.said('A half, times'),
        r4 = S.said('is one hundred and'),
        u0 = S.said('Part b', tPause),
        u1 = S.said('Six squared'),
        u2 = S.said('A quarter of'),
        u3 = S.said('So the area is nine'),
        v0 = S.said('Part c', tPause),
        v1 = S.said('The diameter is ten'),
        v2 = S.said('Half of the circumference is'),
        v3 = S.said('That is fifteen'),
        v4 = S.said('Add ten');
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
          ink(t, at + 0.5, X[i] + CW - 28, 176, `[${[2, 2, 3][i]}]`, {
            anchor: 'end',
            size: 38,
            fill: W.INK2,
          });
      });
      const q = (at, i, text, y = 236) => ink(t, at, X[i] + 28, y, text, { size: 37 });
      const mid = (i) => X[i] + CW / 2;
      const lab = (at, x, y, text, col) =>
        ink(t, at, x, y, text, { anchor: 'middle', ...J(46, col) });
      s += Circ.part(mid(0), 480, 190, 0, 180, { fill: '#D9ECF8', op: W.fadeIn(t, a1, 0.4) });
      s += lab(a1 + 1, mid(0), 532, `${A.d} m`) + q(a2, 0, 'Area, to 1 d.p.?');
      s += Circ.part(mid(1) - 100, 480, 200, 0, 90, { fill: '#F6D9D2', op: W.fadeIn(t, b1, 0.4) });
      s += lab(b1 + 1, mid(1), 532, `${B.r} cm`) + q(b2, 1, 'Area, in terms of π?');
      s += Circ.part(mid(2), 480, 190, 0, 180, { fill: '#DDF0DF', op: W.fadeIn(t, c1, 0.4) });
      s += Circ.line(t, c1 + 0.6, mid(2), 480, mid(2) + 190, 480, { dot: true, sw: 8 });
      s += lab(c1 + 1, mid(2) + 95, 532, `${C.r} m`) + q(c2, 2, 'Perimeter, to 1 d.p.?');
      const k = W.fadeIn(t, r0, 0.4);
      s += `<path d="${X.map((x) => `M ${x + 28} 580 H ${x + CW - 28}`).join(' ')}" stroke="${W.LINE}" stroke-width="3" opacity="${k.toFixed(3)}"/>`;
      const w = (at, i, y, text, col = W.INK, size = 52) =>
        Circ.math(t, at, X[i] + 28, y, text, size, col);
      s +=
        w(r1, 0, 650, `r = ${A.r} m`) +
        w(r2, 0, 724, `${A.r}² = ${A.sq}`) +
        w(r3, 0, 812, `{1|2} × π × ${A.sq}`) +
        w(r4, 0, 902, `= ${A.show} m²`, W.GREEN_D, 62);
      s +=
        w(u1, 1, 660, `${B.r}² = ${B.sq}`) +
        w(u2, 1, 760, `${B.sq} ÷ 4 = ${B.A}`) +
        w(u3, 1, 880, `A = ${B.A}π cm²`, W.GREEN_D, 66);
      s +=
        w(v1, 2, 650, `d = ${C.d} m`) +
        w(v2, 2, 724, `half of C = ${C.r}π`) +
        w(v3, 2, 798, `= ${C.arc}`) +
        w(v4, 2, 892, `+ ${C.d} = ${C.all} m`, W.GREEN_D, 60);
      s += HUD.banner(t, 0.4, 'Your turn', { x: 960, y: 480, size: 110, out: a0 - 0.3 });
      s += HUD.pauseCard(t, tPause, 5, 960, 765);
      return s;
    },
  });
})();
