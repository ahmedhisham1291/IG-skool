// Scene 7, summary on the board: the net, five faces, the half, side x length, add; then the party: the
// gold box with a small gap at the back, covered by a birthday card.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Wrap;
  const { box: Bx, short } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tSA = S.said('Surface area is'),
        tFive = S.said('A triangular prism has'),
        tTw = S.said('Two triangles'),
        tTh = S.said('and three rectangles'),
        tHalf = S.said('Each triangle needs'),
        tRec = S.said('Each rectangle is'),
        tAdd = S.said('Then add'),
        tGold = S.said('The gold paper'),
        tGap = S.said('so there is a small'),
        tCard = S.said('Hussein covers'),
        tReh = S.said('Rehab turns'),
        tLook = S.said('and looks');
      const SW = tGold - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        const N = { x: 340, y: 652, u: 14.6 };
        const pulse = (a, z) => W.fadeIn(t, a, 0.3) * (1 - W.fadeIn(t, z, 0.3));
        s += Wrap.box(Wrap.frame(0, 0, 1), Bx, N, 1, {
          on: (n) =>
            ['front', 'back'].includes(n)
              ? Math.max(pulse(tTw, tTh), pulse(tHalf, tRec))
              : Math.max(pulse(tTh, tHalf), pulse(tRec, tAdd)),
        });
        const x = 910;
        const L = (a, y, text, size, col = W.INK) => ink(t, a, x, y, text, J(size, col));
        s += L(tSA, 150, 'Surface area: all the faces', 66, W.INK2);
        s += L(tFive, 270, '5 faces', 104, W.RED_D);
        s += L(tTw, 390, '2 triangles', 72, W.SKY_D) + L(tHalf, 470, '½ × base × height', 62);
        s +=
          L(tTh, 600, '3 rectangles', 72, W.BRASS_D) +
          L(tRec, 680, 'side of the triangle × length', 62);
        s += L(tAdd, 840, 'Add them all: cm²', 92, W.GREEN_D);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Wrap.room(t, 300) + Wrap.table(300);
      const F = Wrap.frame(560, 800, 29);
      const GOLD = {
        front: '#EDC75F',
        back: '#EDC75F',
        base: '#D9AE45',
        left: '#D9AE45',
        right: '#D9AE45',
      };
      // turned round so that the back end faces us
      const b = Wrap.box(F, Bx, { x: 0, y: 0, u: 1 }, 0, { col: GOLD }) + Wrap.ribbon(F, Bx);
      g += `<g transform="translate(960,0) scale(-1,1) translate(-960,0)">${b}</g>`;
      // the gap, to scale: 40 cm2 of the 120 of the end, at its bottom corner
      const flip = ([x, y]) => [1920 - x, y];
      const kg = W.fadeIn(t, tGap, 0.4);
      const gw = short / 5; // a strip 5 cm high: 8 cm wide
      if (kg > 0)
        g += `<g opacity="${kg.toFixed(3)}">${Wrap.face(
          [
            [4, 0.6],
            [4 + gw, 0.6],
            [4 + gw, 5.6],
            [4, 5.6],
          ].map((v) => flip(F.P(...v))),
          '#B9814B',
          { stroke: '#C23B3B', dash: '16 11', sw: 7 },
        )}</g>`;
      g += Wrap.pill(t, tGold + 0.4, 1420, 200, `${short} cm² short`, 'red', 64, tCard - 0.1);
      const [cx, cy] = flip(F.P(8, 3.6)),
        kc = K.pop(t, tCard + 0.4, 0.5);
      if (kc > 0)
        g += `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(-4) scale(${kc.toFixed(3)})"><rect x="-150" y="-92" width="300" height="184" rx="12" fill="#FFFFFF" stroke="${Wrap.OUT}" stroke-width="5"/>${HUD.T(0, -14, 'Happy', { size: 62, fill: '#C23B3B' })}${HUD.T(0, 50, 'birthday!', { size: 62, fill: '#C23B3B' })}</g>`;
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 230, a: SW });
      g += kid('nadeen', 170, [
        [0, P('stand', 'happy', 25)],
        [tGap, P('oops', 'oops', 20)],
        [tCard, P('stand', 'happy', 25)],
        [tLook, P('stand', 'laughing', 25)],
      ]);
      g += kid('hussein', 400, [
        [0, P('stand', 'worried', 25)],
        [tCard, P('present', 'happy', 25)],
        [tReh, P('stand', 'listening', 30)],
        [tLook, P('oops', 'oops', 20)],
      ]);
      g += kid('rehab', 1690, [
        [0, P('stand', 'happy', -25)],
        [tReh, P('present', 'excited', -25)],
        [tLook, P('point', 'laughing', -40)],
      ]);
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
