// Scene 4, the formula first: A = pi r2, A / pi = r2, r = root(A / pi). Then 75 m2: 4.886... = 4.9 m.
(() => {
  const W = Work;
  const { tin: B } = D;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const a0 = S.said('Change the formula'),
        a1 = S.said('We start with'),
        a2 = S.said('Divide both'),
        a3 = S.said('A over pi equals'),
        a4 = S.said('Now take'),
        a5 = S.said('r equals the'),
        b0 = S.said('We made r'),
        b1 = S.said('Now it is ready'),
        c0 = S.said('A bigger tin'),
        c1 = S.said('r is the square'),
        c2 = S.said('That is four'),
        c3 = S.said('So four point'),
        d0 = S.said('Both ways'),
        d1 = S.said('Choose the one');
      let s = Board.board(t, { label: 'A second way: the formula first' });
      s += `<path d="M 960 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      s += St.ink(t, a0, 100, 180, 'letters first, numbers later', { size: 42, fill: W.INK2 });
      s += Circ.math(t, a1, 100, 320, 'A = πr²', 88);
      s += Circ.math(t, a3, 100, 490, '{A|π} = r²', 84);
      const k = Circ.p(t, a5);
      s += `<g opacity="${k.toFixed(3)}"><rect x="76" y="585" width="600" height="280" rx="28" fill="#FFFDF8" stroke="${W.BRASS}" stroke-width="5"/></g>`;
      s += Circ.math(t, a5, 116, 762, 'r = √{{A|π}}', 104, W.GREEN_D);
      const note = (at, y, text) => St.ink(t, at, 480, y, text, Circ.J(54, W.SKY_D));
      s += note(a2, 320, '÷ π  both sides');
      s += St.ink(t, a4, 480, 490, 'take the square root', Circ.J(46, W.SKY_D));
      s += St.ink(t, b0, 116, 915, 'r is the subject of the formula', { size: 42, fill: W.INK2 });
      s += Circ.pill(t, b1, 1420, 170, 'ready for any circle', 'dark', 52, c0);
      s +=
        Circ.p(t, c0) > 0
          ? `<g opacity="${Circ.p(t, c0).toFixed(3)}">${Circ.tin(1690, 420, 200, `${B.A} m²`)}</g>`
          : '';
      s += Circ.math(t, c0 + 0.8, 1030, 320, `A = ${B.A}`, 76);
      s += Circ.math(t, c1, 1030, 500, `r = √{{${B.A}|π}}`, 84);
      s += Circ.math(t, c2, 1030, 650, `= ${B.r}`, 80);
      s += Circ.math(t, c3, 1030, 770, `r = ${B.r1} m (1 d.p.)`, 84, W.GREEN_D);
      s += Circ.pill(t, d0, 1420, 875, 'same answer both ways', 'green', 50, d1);
      s += Circ.pill(t, d1, 1420, 875, 'choose the one you like', 'dark', 50);
      return s;
    },
  });
})();
