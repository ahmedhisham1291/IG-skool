// Scene 7, summary: the box opens once more, its letters come, the areas are added; a net hides
// nothing. Then the party: 40 cm2 of paper short, and a big birthday card over the gap.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Wrap;
  const { box: Bx, short } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tOpen = S.said('Open the solid'),
        tNet = S.said('and sketch'),
        tLet = S.said('Give every'),
        tWork = S.said('Work out each'),
        tSame = S.said('and see which'),
        tAdd = S.said('Then add'),
        tUnit = S.said('in square'),
        tRem = S.said('Remember'),
        tGold = S.said('The paper is still'),
        tCard = S.said('So Hussein covers'),
        tReh = S.said('Rehab opens'),
        tSorry = S.said('It says'),
        tNext = S.said('Next time');
      const SW = tGold - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        const N = { x: 340, y: 652, u: 14.6 },
          F = Wrap.frame(170, 800, 25);
        const open = K.ease.io(K.prog(t, tOpen, 1.8)),
          p = (x, z) => W.fadeIn(t, x, 0.3) * (1 - W.fadeIn(t, z, 0.3));
        const same = p(tSame, tAdd);
        s += Wrap.box(F, Bx, N, open, { on: (n) => (n === 'base' ? 0 : same) });
        const Q = Wrap.faces(F, Bx, N, 1);
        [
          ['base', 'A'],
          ['left', 'B'],
          ['right', 'C'],
          ['front', 'D'],
          ['back', 'E'],
        ].forEach(
          ([n, l], i) =>
            (s += Wrap.letter(t, tLet + i * 0.22, Q, n, l, {
              dy: n === 'front' ? -8 : n === 'back' ? 8 : 0,
            })),
        );
        const L = (at, y, text, size, col = W.INK) => ink(t, at, 930, y, text, J(size, col));
        s +=
          L(tNet, 170, '1.  open it: sketch the net', 64) +
          L(tLet, 290, '2.  a letter for every face', 64);
        s +=
          L(tWork, 410, '3.  each different area', 64) +
          L(tSame, 500, '     B = C,  D = E', 60, W.SKY_D);
        s += L(tAdd, 620, '4.  add them all', 64) + L(tUnit, 710, '     cm², m²', 60, W.SKY_D);
        s += L(tRem, 860, 'A net hides nothing.', 92, W.RED_D);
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
      const kg = W.fadeIn(t, tGold + 0.4, 0.4);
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
        g += `<g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(-4) scale(${kc.toFixed(3)})"><rect x="-150" y="-92" width="300" height="184" rx="12" fill="#FFFFFF" stroke="${Wrap.OUT}" stroke-width="5"/>${t < tReh + 0.4 ? HUD.T(0, -14, 'Happy', { size: 62, fill: '#C23B3B' }) + HUD.T(0, 50, 'birthday!', { size: 62, fill: '#C23B3B' }) : HUD.T(0, -14, 'Sorry about', { size: 50, fill: '#C23B3B' }) + HUD.T(0, 48, 'the paper!', { size: 50, fill: '#C23B3B' })}</g>`;
      g += Wrap.pill(t, tNext, 960, 150, 'Next time: a pyramid', 'dark', 62);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 230, a: SW });
      g += kid('nadeen', 170, [
        [0, P('stand', 'happy', 25)],
        [tGold + 0.5, P('oops', 'oops', 20)],
        [tCard, P('stand', 'happy', 25)],
        [tSorry, P('stand', 'laughing', 25)],
      ]);
      g += kid('hussein', 400, [
        [0, P('stand', 'worried', 25)],
        [tCard, P('present', 'happy', 25)],
        [tReh, P('stand', 'listening', 30)],
        [tSorry, P('shrug', 'laughing', 20)],
      ]);
      g += kid('rehab', 1690, [
        [0, P('stand', 'happy', -25)],
        [tReh, P('present', 'excited', -25)],
        [tSorry, P('point', 'laughing', -40)],
      ]);
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
