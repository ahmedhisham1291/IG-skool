// Scene 1, hook: a pyramid for the school museum, base side 30 cm, to cover with gold card. Aya puts a
// stick up inside, 20 cm, and gets 2100 cm2. Mahmoud measures on the face: 25 cm. Which height?
(() => {
  const { P, by } = St;
  const { gold: G, stick } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tBase = S.said('The base is'),
        t30 = S.said('with sides of thirty'),
        tGold = S.said('They want'),
        tAya = S.said('Aya puts'),
        t20 = S.said('The pyramid is twenty'),
        tSo = S.said('So she uses'),
        t2100 = S.said('Two thousand one'),
        tMah = S.said('But Mahmoud'),
        t25 = S.said('It says'),
        tOr = S.said('Twenty or'),
        tDay = S.said('Today we');
      let s = Pyr.museum(560) + Wrap.table(560);
      const F = Wrap.frame(130, 860, 19);
      const c = G.b / 2;
      const glass = Pyr.p(t, tAya, tMah); // the front turns to glass while the stick is inside
      const tone = Pyr.p(t, tGold);
      s += Pyr.solid(F, G, { col: Pyr.PAPER });
      s += Pyr.solid(F, G, { op: tone * (1 - 0.72 * glass) });
      const lab = (at, q, dx, dy, text, color = 'plain', out) =>
        Wrap.label(t, at, F, q, dx, dy, text, color, 56, out);
      s += lab(t30, [c, 0], 0, 34, `${G.b} cm`);
      s += t < tBase ? '' : Wrap.seg(t, t30, F, [0, 0, 0], [G.b, 0, 0], { col: '#C23B3B', sw: 9 });
      if (t < tMah + 0.4)
        s += `<g opacity="${(1 - Pyr.p(t, tMah)).toFixed(3)}">${Wrap.seg(t, tAya + 0.3, F, [c, 0, c], [c, G.up, c], { col: '#8A5F3C', sw: 16 })}</g>`;
      s += lab(t20, [c, G.up * 0.42, c], 120, 0, `${G.up} cm`, 'plain', tMah);
      s += Wrap.seg(t, tMah + 0.5, F, [c, 0, 0], [c, G.up, c], { col: '#1C6FB7', sw: 16, d: 1 });
      s += lab(t25, [c, G.up * 0.5, c / 2], -120, -10, `${G.f} cm`, 'sky');
      s += lab(tOr, [c, G.up * 0.36, c], 215, 20, `or ${G.up} cm inside?`, 'red');
      const top = (at, text, color, out, y = 200) =>
        HUD.timedPill(t, 1300, y, text, at, { size: 62, tone: color, out });
      s += HUD.banner(t, 0.2, 'A pyramid for the museum', {
        x: 1300,
        y: 210,
        size: 62,
        out: tSo - 0.5,
      });
      s += top(tSo, `the height: ${G.up} cm`, 'plain', tMah - 0.1);
      s += top(t2100, `${stick.total} cm²`, 'brass', tMah - 0.1, 320);
      s += top(tOr, 'Which height do we need?', 'dark');
      void tDay;
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 250, a: 0.2 });
      s += kid('aya', 1130, [
        [0, P('stand', 'happy', -20)],
        [tAya, P('point', 'explaining', -40)],
        [t2100, P('stand', 'proud', -15)],
        [tMah, P('stand', 'listening', 30)],
        [tOr, P('think', 'thinking', -20)],
      ]);
      s += kid('mahmoud', 1400, [
        [0, P('stand', 'happy', -20)],
        [tAya, P('stand', 'listening', -30)],
        [tMah, P('point', 'explaining', -40)],
        [tOr, P('shrug', 'puzzled', -15)],
      ]);
      s += kid('noha', 1670, [
        [0, P('stand', 'happy', -20)],
        [tGold, P('present', 'excited', -25)],
        [tAya, P('stand', 'listening', -30)],
        [tOr, P('think', 'thinking', -20)],
      ]);
      return s;
    },
  });
})();
