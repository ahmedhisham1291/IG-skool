// Scene 9, summary: cut, find, add; the areas first when the length is the same; melted, the volume
// stays. Then the stand: Mohamed pours, and Nadeen brings one straw.
(() => {
  const W = Work;
  const { P, by } = St;
  const { carton: C } = D;
  Lesson.add({
    id: 's9',
    draw(t, S) {
      const a0 = S.said('A compound prism'),
        a1 = S.said('Cut it'),
        a2 = S.said('find each'),
        a3 = S.said('and add'),
        b1 = S.said('Or add the areas'),
        b2 = S.said('then multiply'),
        c1 = S.said('And when we'),
        c2 = S.said('the volume stays'),
        d1 = S.said('Remember'),
        e0 = S.said('The juice stand is'),
        e1 = S.said('Mohamed pours'),
        e2 = S.said('Six hundred'),
        e3 = S.said('And Nadeen brings'),
        e4 = S.said('Only one'),
        e5 = S.said('Next time');
      const SW = e0 - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        const F = Wrap.frame(180, 850, 44);
        const lift = 1.8 * K.ease.io(K.prog(t, a1, 0.8)) * (1 - K.ease.io(K.prog(t, a3, 0.8)));
        s += `<g opacity="${W.fadeIn(t, 0.2, 0.4).toFixed(3)}">${Carton.solid(F, C, { lift })}</g>`;
        s += Carton.rows(
          t,
          900,
          170,
          [
            [a0, 'a compound prism: simple parts', 60, W.INK2],
            [a1, '1.  cut it', 66],
            [a2, '2.  find each part', 66],
            [a3, '3.  add', 66],
            [b1, 'or: areas first, then × length', 60, W.SKY_D],
            [c1, 'melted: the volume stays the same', 56, W.BRASS_D],
            [d1, 'Cut, find, add.', 96, W.RED_D],
          ],
          112,
        );
        void b2;
        void c2;
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Carton.stand(t, 600);
      const F = Wrap.frame(560, 880, 48);
      g += Carton.solid(F, C);
      // the jug tips over the open corner of the roof while the juice falls in
      const pour = Carton.p(t, e1 + 0.5, e3);
      const [jx, jy] = F.P(C.w / 2, C.high, C.l / 2);
      if (pour > 0)
        g += `<g opacity="${pour.toFixed(3)}"><path d="M ${jx - 4} ${jy - 92} q 10 50 0 ${96}" stroke="#F08A24" stroke-width="16" fill="none" stroke-linecap="round"/><g transform="translate(${jx + 78},${jy - 128}) rotate(-62)"><path d="M -44 -62 H 44 L 34 62 H -34 Z" fill="#F6A94B" stroke="${Wrap.OUT}" stroke-width="6" stroke-linejoin="round"/><path d="M 40 -36 q 48 30 -4 66" fill="none" stroke="${Wrap.OUT}" stroke-width="9"/></g></g>`;
      const straw = K.pop(t, e3 + 0.8, 0.5);
      if (straw > 0)
        g += `<g transform="translate(${jx},${jy + 26}) scale(${straw.toFixed(3)})"><path d="M 0 0 V -150 l 52 -34" stroke="#C23B3B" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      g += HUD.timedPill(t, 330, 200, `${C.total} cm³`, e2, { size: 74, tone: 'green' });
      g += HUD.timedPill(t, 1520, 200, '1 straw!', e4, { size: 66, tone: 'brass', out: e5 - 0.1 });
      g += HUD.timedPill(t, 1480, 200, 'Next time: a present', e5, { size: 62, tone: 'dark' });
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 250, a: SW });
      g += kid('hana', 240, [
        [0, P('present', 'happy', 25)],
        [e1, P('stand', 'listening', 30)],
        [e4, P('stand', 'laughing', 25)],
      ]);
      g += kid('mohamed', 1240, [
        [0, P('stand', 'happy', -25)],
        [e1, P('present', 'determined', -30)],
        [e3, P('stand', 'happy', 25)],
        [e4, P('stand', 'laughing', 25)],
      ]);
      g += kid('nadeen', 1580, [
        [0, P('stand', 'happy', -25)],
        [e3, P('holdUp', 'proud', -25)],
        [e4, P('shrug', 'laughing', -20)],
      ]);
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
