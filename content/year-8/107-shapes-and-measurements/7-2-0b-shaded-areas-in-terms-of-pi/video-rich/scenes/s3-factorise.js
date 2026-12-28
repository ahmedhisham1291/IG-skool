// Scene 3, factorise: 196 = 4 x 49, so 196 - 49 pi = 49(4 - pi). Checked by multiplying out.
(() => {
  const W = Work;
  const { P, by } = St;
  const { one: Q } = D;
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const a0 = S.said('One hundred and ninety-six, and'),
        a1 = S.said('and forty-nine'),
        a2 = S.said('Is there'),
        a3 = S.said('Yes'),
        a4 = S.said('Four times'),
        b0 = S.said('So we can'),
        b1 = S.said('We write forty-nine'),
        b2 = S.said('Inside, we'),
        b3 = S.said('Forty-nine, bracket'),
        c0 = S.said("Let's check"),
        c1 = S.said('Forty-nine times four'),
        c2 = S.said('Forty-nine times pi'),
        c3 = S.said('It is right');
      let s = Board.board(t, { label: 'Factorise' });
      s += Tile.tile(1660, 230, 120, {});
      // the two parts, each with its box
      s +=
        Circ.math(t, 0.6, 330, 250, `${Q.square}`, 130) +
        Circ.math(t, 0.6, 640, 250, '−', 130) +
        Circ.math(t, 0.6, 800, 250, `${Q.k}π`, 130);
      const box = (at, x, w, out) =>
        `<rect x="${x}" y="130" width="${w}" height="160" rx="24" fill="none" stroke="${W.BRASS}" stroke-width="8" opacity="${Circ.p(t, at, out).toFixed(3)}"/>`;
      s += box(a0, 300, 290, a4) + box(a1, 770, 320, a4);
      s += Circ.pill(t, a2, 670, 400, 'a number that goes into both?', 'plain', 56, a3);
      s += Circ.pill(t, a3, 670, 400, `yes: ${Q.k}`, 'green', 64, a4 - 0.4);
      s +=
        Circ.math(t, a4, 300, 420, `${Q.k} × 4`, 92, W.SKY_D) +
        Circ.math(t, a4 + 0.8, 640, 420, '−', 92) +
        Circ.math(t, a4 + 0.8, 770, 420, `${Q.k} × π`, 92, W.SKY_D);
      s += St.ink(t, b0, 300, 540, `Take the ${Q.k} outside.`, { size: 46, fill: W.INK2, out: c0 });
      s += Circ.math(t, b1, 300, 690, `= ${Q.k}`, 130, W.GREEN_D);
      s += Circ.math(t, b2, 600, 690, '(4 − π)', 130, W.GREEN_D);
      if (t > b3)
        s += `<rect x="270" y="565" width="820" height="170" rx="28" fill="none" stroke="${W.GREEN_D}" stroke-width="6" opacity="${Circ.p(t, b3).toFixed(3)}"/>`;
      s += St.ink(t, c0, 1190, 470, 'Check: multiply out', Circ.J(52, W.BRASS_D));
      s += Circ.math(t, c1, 1190, 580, `${Q.k} × 4 = ${Q.square}`, 72);
      s += Circ.math(t, c2, 1190, 690, `${Q.k} × π = ${Q.k}π`, 72);
      s += Circ.pill(t, c3, 1430, 830, '✓ right', 'green', 64);
      // two arrows from the 49 to both parts in the bracket, while the voice multiplies out
      const hop = (at, x) =>
        t < at
          ? ''
          : `<path d="M 480 575 Q ${(480 + x) / 2} 505 ${x} 580" fill="none" stroke="${W.BRASS_D}" stroke-width="7" stroke-linecap="round" opacity="${Circ.p(t, at).toFixed(3)}"/><circle cx="${x}" cy="580" r="9" fill="${W.BRASS_D}" opacity="${Circ.p(t, at).toFixed(3)}"/>`;
      s += hop(c1, 675) + hop(c2, 915);
      s += Board.kid(
        t,
        'talia',
        by(t, [
          [0, P('stand', 'thinking', 20)],
          [a3, P('pointUp', 'happy', 20)],
        ]),
        { x: 150, h: 240, a: a2, out: c0 },
      );
      return s;
    },
  });
})();
