// Scene 1, hook: a poster with three facts in units that are hard to compare: Mm, µg, GB.
(() => {
  const { P, by } = St;
  const W = Work;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const a = [S.said('The Moon is'), S.said('A small seed'), S.said("And Hussein's new")],
        w = [S.said('megametres'), S.said('micrograms'), S.said('gigabytes')],
        b0 = S.said('These units are'),
        b1 = S.said('Rehab wants'),
        b2 = S.said('and every mass'),
        b3 = S.said('So how do');
      let s = Un.room();
      s += Un.stars([
        [230, 110, 4],
        [420, 630, 5],
        [900, 90, 5],
        [1240, 640, 4],
        [1690, 120, 5],
        [1500, 80, 3],
        [640, 640, 3],
      ]);
      const X = [210, 730, 1250],
        pic = [Un.moon(230, 145, 92), Un.seed(230, 145, 110), Un.phone(172, 40, 116, 205)],
        text = ['384 megametres', '45 000 micrograms', '256 gigabytes'];
      X.forEach((x, i) => {
        const k = Circ.p(t, a[i]);
        s += `<g opacity="${k.toFixed(3)}"><rect x="${x}" y="190" width="460" height="370" rx="20" fill="#FFFFFF" stroke="${W.BRASS}" stroke-width="6"/><g transform="translate(${x},190)">${pic[i]}</g></g>`;
        s += Circ.math(t, w[i] - 0.9, x + 230, 516, text[i], i === 1 ? 43 : 50, W.INK, {
          anchor: 'middle',
        });
      });
      s += HUD.banner(t, 0.2, 'Space and computers', { x: 960, y: 128, size: 56, out: b0 - 0.2 });
      s += Circ.pill(t, b0, 960, 122, 'hard to compare!', 'red', 56, b1);
      s += Circ.pill(t, b1, 620, 122, 'lengths in metres', 'plain', 52, b3);
      s += Circ.pill(t, b2, 1290, 122, 'masses in grams', 'plain', 52, b3);
      s += Circ.pill(t, b3, 960, 122, 'How do we change the units?', 'dark', 56);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 948, h: 300, a: 0.2 });
      s += kid('nadeen', 740, [
        [0, P('stand', 'happy', 20)],
        [a[0], P('present', 'happy', 20)],
        [b0, P('stand', 'thinking', 20)],
      ]);
      s += kid('hussein', 960, [
        [0, P('stand', 'happy', 0)],
        [a[2], P('celebrate', 'excited', 0)],
        [b0, P('think', 'thinking', 10)],
      ]);
      s += kid('rehab', 1180, [
        [0, P('stand', 'happy', -20)],
        [b1, P('pointUp', 'happy', -20)],
        [b3, P('shrug', 'thinking', -10)],
      ]);
      return s;
    },
  });
})();
