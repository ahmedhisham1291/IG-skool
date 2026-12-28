// Scene 9, summary: one unit first, then multiply or divide, then check. Then Nadeen, 0.004 km away.
(() => {
  const W = Work;
  const { P, by } = St;
  Lesson.add({
    id: 's9',
    draw(t, S) {
      const a0 = S.said('First, write'),
        a1 = S.said('From a large'),
        a2 = S.said('multiply.'),
        a3 = S.said('From a small'),
        a4 = S.said('divide.'),
        a5 = S.said('Then ask'),
        e0 = S.said('The poster is'),
        e1 = S.said('Nadeen stands'),
        e2 = S.said('I am zero'),
        e3 = S.said('That is four'),
        e4 = S.said('Just say');
      const SW = e0 - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        s += Circ.math(t, a0, 110, 250, '1.  What is one unit equal to?', 72);
        s +=
          Circ.math(t, a1, 110, 420, '2.  large → smaller', 72, W.SKY_D) +
          Circ.math(t, a2, 1100, 420, '×  multiply', 80, W.SKY_D);
        s +=
          Circ.math(t, a3, 110, 590, '3.  small → larger', 72, W.BRASS_D) +
          Circ.math(t, a4, 1100, 590, '÷  divide', 80, W.BRASS_D);
        s += Circ.math(t, a5, 110, 760, '4.  Does it make sense?', 72, W.GREEN_D);
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = `<rect width="1920" height="1080" fill="#E3EDF3"/><rect y="770" width="1920" height="310" fill="#B9A488"/><rect y="758" width="1920" height="16" fill="#7F6A4E"/>`;
      g += `<rect x="130" y="110" width="760" height="520" rx="16" fill="#17324F" stroke="${Circ.OUT}" stroke-width="8"/>${Un.stars(
        [
          [180, 160, 4],
          [500, 580, 5],
          [820, 170, 4],
          [640, 150, 5],
        ],
      )}`;
      const card = (x, y, pic, text) =>
        `<rect x="${x}" y="${y}" width="300" height="190" rx="14" fill="#FFFFFF" stroke="${W.BRASS}" stroke-width="5"/>${pic}${HUD.T(x + 150, y + 166, text, { size: 32 })}`;
      g +=
        card(180, 160, Un.moon(330, 232, 46), '384 000 000 m') +
        card(540, 160, Un.seed(690, 232, 60), `${D.seed} g`) +
        card(360, 400, Un.phone(482, 412, 56, 108), `${D.songs.all} songs`);
      const kid = (id, x, h, list) => Board.kid(t, id, by(t, list), { x, y: 948, h, a: SW });
      g += kid('rehab', 420, 300, [
        [0, P('stand', 'happy', 20)],
        [e3, P('present', 'laughing', 30)],
      ]);
      g += kid('hussein', 660, 300, [
        [0, P('thumbsUp', 'happy', 20)],
        [e2, P('stand', 'surprised', 30)],
        [e4, P('stand', 'laughing', 30)],
      ]);
      g += kid('nadeen', 1660, 300, [
        [0, P('stand', 'happy', -30)],
        [e2, P('pointUp', 'smug', -30)],
        [e4, P('shrug', 'laughing', -25)],
      ]);
      const d = Circ.p(t, e1);
      g += `<path d="M 780 700 H 1570 M 800 684 L 776 700 L 800 716 M 1550 684 L 1574 700 L 1550 716" fill="none" stroke="${W.RED_D}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="${d.toFixed(3)}"/>`;
      g += Circ.pill(t, e2, 1180, 630, '0.004 km', 'plain', 60, e3);
      g += Circ.pill(t, e3, 1180, 630, '4 m!', 'green', 68);
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
