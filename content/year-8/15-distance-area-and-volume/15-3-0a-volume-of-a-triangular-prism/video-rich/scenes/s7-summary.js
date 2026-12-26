// Scene 7, summary on the board: the same cross-section, the two steps, units and litres; then the
// night at the camp: two tents, four people each, and Ahmed halves the sandwiches.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Camp;
  const { tent: Tn } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tPr = S.said('A prism has'),
        t1 = S.said('Step one'),
        t2 = S.said('Step two'),
        t3 = S.said('Use the same'),
        t4 = S.said('One thousand cubic'),
        tN = S.said('That night'),
        tO = S.said('and four people sleep'),
        tAh = S.said('And Ahmed'),
        tNow = S.said('Now he always'),
        tSan = S.said('Even with');
      const SW = tN - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        const F = Camp.frame(90, 430, 78);
        const T = Camp.tri(Tn.b, Tn.h);
        s += Camp.prism(F, T, 0, Tn.l * 1.25, { hidden: true, front: '#FFE08A', side: '#E8B84A' });
        for (const z of [1.25, 2.5, 3.75])
          s += Camp.seg(9, 0, F, [Tn.b, 0, z], [Tn.b / 2, Tn.h, z], { col: Camp.OUT, sw: 4 });
        s += ink(t, tPr, 660, 160, 'Prism: the same cross-section all the way', J(58));
        s += ink(t, t1, 660, 270, 'V = area of cross-section × length', J(66, W.BRASS_D));
        s += ink(t, t1 + 1, 660, 400, 'V = ½ × b × h × l', J(100, W.RED_D));
        const tile = (x, y, at, end, l1, l2, col) => {
          const k = W.fadeIn(t, at, 0.4),
            on = t < end;
          return k <= 0
            ? ''
            : `<rect x="${x}" y="${y}" width="870" height="196" rx="26" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS : W.LINE}" stroke-width="3" opacity="${k.toFixed(3)}"/>` +
                ink(t, at, x + 36, y + 86, l1, J(60, col)) +
                ink(t, at, x + 36, y + 160, l2, J(50, W.INK2));
        };
        s += tile(80, 502, t1, t2, '1.  the triangle', '½ × base × perpendicular height', W.INK);
        s += tile(970, 502, t2, t3, '2.  × the length', 'that gives the volume', W.INK);
        s += tile(80, 720, t3, t4, '✓  same units first', 'answer in cm³ or m³', W.GREEN_D);
        s += tile(970, 720, t4, SW, '✓  1000 cm³ = 1 litre', 'so divide by 1000', W.GREEN_D);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Camp.land(t, 470, true);
      const glow = { front: '#FFD27A', side: '#C9853B', door: true };
      g += Camp.tent(Camp.frame(110, 720, 118), Tn, glow);
      g += Camp.people(t, tN + 0.8, Tn.people, 200, 850, { gap: 84, col: '#3498DB' });
      g += `<g opacity="${W.fadeIn(t, tO, 0.5).toFixed(3)}">${Camp.tent(Camp.frame(1130, 720, 118), Tn, glow)}</g>`;
      g += Camp.people(t, tO + 0.6, Tn.people, 1290, 850, { gap: 84, col: '#0E7A5B' });
      g += HUD.timedPill(t, 960, 110, `${Tn.people} + ${Tn.people} people, 2 tents`, tO, {
        size: 62,
        tone: 'plain',
        out: tNow - 0.2,
      });
      g += HUD.timedPill(t, 960, 110, 'Remember the ½', tNow, { size: 72, tone: 'dark' });
      g += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('stand', 'happy', 0)],
          [tNow, P('present', 'proud', 15)],
          [tSan, P('present', 'happy', 15)],
        ]),
        { x: 860, y: 942, h: 380, a: tAh - 0.2 },
      );
      // a sandwich, cut into two equal triangles
      const ks = K.pop(t, tSan, 0.4),
        o = 16 * K.ease.io(K.prog(t, tSan + 0.7, 0.5));
      if (ks > 0) {
        const half = (d, sx) =>
          `<g transform="translate(${sx * o},${-sx * o})"><path d="${d}" fill="#F6DDAE" stroke="#B9814B" stroke-width="12" stroke-linejoin="round"/></g>`;
        g += `<g transform="translate(1075,800) scale(${ks.toFixed(3)})"><ellipse cy="104" rx="130" ry="22" fill="#FFFFFF" stroke="${Camp.OUT}" stroke-width="5"/>${half('M -86 -86 V 86 H 86 Z', -1)}${half('M -86 -86 H 86 V 86 Z', 1)}</g>`;
      }
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
