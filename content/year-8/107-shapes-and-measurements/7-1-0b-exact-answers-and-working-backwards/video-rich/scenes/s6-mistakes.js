// Scene 6, two mistakes: 15.3 is r2 and not the rope (to scale it leaves the playground); 4.37...
// rounded to 4.4 too early gives 27.6 and not 27.5.
(() => {
  const W = Work;
  const { P } = St;
  const { paint: A, early: B } = D;
  const U = 42,
    C = { x: 290, y: 470 };
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const a0 = S.said('Layla worked'),
        a1 = S.said('and she stopped'),
        a2 = S.said('So her rope'),
        a3 = S.said('That goes'),
        a4 = S.said('Fifteen point three is'),
        a5 = S.said('Do not forget'),
        b0 = S.said('Rehab has'),
        b1 = S.said('She wants'),
        b2 = S.said('The radius is'),
        b3 = S.said('She rounds it'),
        b4 = S.said('She gets'),
        b5 = S.said('But the right'),
        b6 = S.said('She rounded too'),
        b7 = S.said('Keep all');
      let s = Board.board(t, { label: 'Watch out' });
      const o1 = b0 - 0.2;
      const k1 = W.fadeIn(t, 0.3, 0.4) * (1 - W.fadeIn(t, o1, 0.3));
      if (k1 > 0) {
        const r = Number(A.r1) * U,
          far = C.x + Number(A.q1) * U;
        // the playground, a wall, and the street behind it, all to scale
        let g = `<rect x="80" y="200" width="430" height="540" rx="10" fill="#9FB1C1" stroke="${W.INK}" stroke-width="5"/>`;
        g += `<rect x="600" y="120" width="250" height="790" fill="#6F7A86"/><path d="M 725 130 V 900" stroke="#FFFFFF" stroke-width="8" stroke-dasharray="46 34"/>`;
        g += St.ink(t, 0.3, 295, 790, 'playground', { size: 38, fill: W.INK2, anchor: 'middle' });
        g += `<circle cx="${C.x}" cy="${C.y}" r="${r}" fill="#F6D08E" stroke="#FFFFFF" stroke-width="6"/>`;
        // a small car on the street, seen from above
        const cy = 130 + ((t * 70) % 200);
        g += `<rect x="634" y="${cy.toFixed(1)}" width="62" height="118" rx="18" fill="#C23B3B" stroke="${W.INK}" stroke-width="4"/><rect x="643" y="${(cy + 62).toFixed(1)}" width="44" height="26" rx="6" fill="#BFE3F7"/>`;
        g += Circ.line(t, a2, C.x, C.y, far, C.y, { dot: true, col: '#C23B3B', d: 2.2 });
        g += Circ.pill(t, a3, 720, C.y - 76, `${A.q1} m ?!`, 'red', 56);
        g += Circ.line(t, a5, C.x, C.y, C.x + r, C.y, { col: '#0E7A5B', sw: 16 });
        g += Circ.pill(t, a5 + 0.4, C.x, C.y + 74, `${A.r1} m`, 'green', 52);
        s += `<g opacity="${k1.toFixed(3)}">${g}</g>`;
        s += Board.kid(t, 'layla', P(t < a3 ? 'stand' : 'oops', t < a3 ? 'happy' : 'oops', -20), {
          x: 545,
          h: 220,
          a: a0,
          out: b0 - 0.3,
        });
      }
      s += `<path d="M 960 110 V 910" stroke="${W.LINE}" stroke-width="4"/>`;
      s += Circ.rows(
        t,
        1020,
        190,
        [
          [0.6, 'Mistake 1: no square root', 56, W.INK2, o1],
          [a0 + 0.6, `${A.A} ÷ π = ${A.q}`, 66, W.INK, o1],
          [a2, `✗ rope = ${A.q1} m`, 76, W.RED_D, o1],
          [a4, `${A.q1} is r²`, 66, W.INK, o1],
          [a5, `✓ r = √{${A.q}} = ${A.r1} m`, 66, W.GREEN_D, o1],
        ],
        135,
      );
      void a1;
      s += Circ.circle(480, 420, 250, {
        fill: '#D9ECF8',
        op: W.fadeIn(t, b0, 0.4),
        edge: t > b1 ? K.ease.io(K.prog(t, b1, 1.2)) : 0,
      });
      s += Circ.pill(t, b0 + 1, 480, 330, `${B.A} m²`, 'brass', 60);
      s += Circ.pill(t, b1 + 0.4, 480, 720, 'C = ?', 'red', 58, b5);
      s += Circ.pill(t, b5, 480, 720, `C = ${B.C1} m`, 'green', 58);
      s += Circ.line(t, b2, 480, 420, 730, 420, { dot: true });
      s += Circ.pill(t, b2 + 0.5, 600, 480, `${B.r2}`, 'sky', 48);
      s += Board.kid(t, 'rehab', P(t < b5 ? 'stand' : 'oops', t < b5 ? 'happy' : 'oops', 20), {
        x: 150,
        h: 230,
        a: b0,
        out: b7,
      });
      s += Board.kid(t, 'rehab', P('thumbsUp', 'happy', 20), { x: 150, h: 230, a: b7 });
      s += Circ.rows(
        t,
        1020,
        190,
        [
          [b0 + 0.4, 'Mistake 2: rounding too early', 56, W.INK2],
          [b2, `r = ${B.r2}`, 66],
          [b3, `rounded to ${B.r1}`, 66, W.RED_D],
          [b4, `✗ C = π × 2 × ${B.r1} = ${B.wrong} m`, 56, W.RED_D],
          [b5, `✓ C = ${B.C1} m`, 80, W.GREEN_D],
          [b7, 'round only at the end', 64, W.SKY_D],
        ],
        135,
      );
      void b6;
      return s;
    },
  });
})();
