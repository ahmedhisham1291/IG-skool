// Scene 1, hook: sports day. Year 8 paints one giant parallelogram on the playground. Yassin's
// measures appear on it (base 10 m, sloping side 5 m, height 3 m), a pot covers 5 square metres, and
// Youssef asks for 10 x 5 = 50, ten pots. Scene mode: the playground fills the screen.
(() => {
  const { P, by } = St;
  const { court: Ct, pot: Pt, wrong: Wr } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tPar = S.said('It is a parallelogram'),
        tYas = S.said('Yassin measures'),
        tBase = S.said('The base is'),
        tSlope = S.said('The sloping side'),
        tH = S.said('And straight across'),
        tPot = S.said('One pot'),
        tYou = S.said('Youssef is'),
        tFifty = S.said('Ten times five'),
        tTen = S.said('So we need'),
        tHad = S.said('Hadeer thinks'),
        tHow = S.said('So how big');
      let s = Gd.school(t, 262) + Gd.ground(262);
      const F = Gd.frame(330, 680, 90);
      const sh = Gd.shape(Ct.b, Ct.h, Ct.lean);
      // the outline is painted first, then a light fill
      const len = 2 * (Ct.b + Ct.slope) * F.u,
        u = K.ease.io(K.prog(t, 0.6, tPar - 0.4));
      s += Gd.poly(F, sh, { fo: 0.55 * K.fade(t, tPar - 0.4, 0.8), sw: 1, stroke: Gd.PAINT });
      s += Gd.poly(F, sh, { fo: 0, sw: 12, dash: `${(len * u).toFixed(0)} ${len.toFixed(0)}` });
      s += Gd.seg(t, tBase, F, [0, 0], [Ct.b, 0]);
      s += Gd.seg(t, tSlope, F, [0, 0], [Ct.lean, Ct.h]);
      s += Gd.seg(t, tH, F, [Ct.lean, 0], [Ct.lean, Ct.h], { dash: '26 18' });
      s += Gd.under(t, tBase + 0.3, F, 0, Ct.b, `${Ct.b} m`, { size: 54 });
      s += Gd.label(t, tSlope + 0.3, 420, 520, `${Ct.slope} m`, 'plain', 54);
      s += Gd.label(t, tH + 0.8, 790, 560, `${Ct.h} m`, 'plain', 54);
      // the paint: one pot, then Youssef's ten
      const kOne = W1(t, tPot) * (1 - W1(t, tTen));
      s += Gd.pot(1710, 590, 120, kOne);
      s += Gd.label(t, tPot + 0.5, 1710, 650, `1 pot: ${Pt.covers} m²`, 'sky', 48, tTen - 0.2);
      s += Gd.pots(t, tTen, Pt.wrong / 2, 1550, 590, 66, 72, 0.1);
      s += Gd.pots(t, tTen + 0.5, Pt.wrong / 2, 1550, 690, 66, 72, 0.1);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 940, h: 210, a: 0.2 });
      s += kid('yassin', 330, [
        [0, P('stand', 'happy', 25)],
        [tYas, St.H('clipboard', 'explaining', 20)],
        [tPot, P('stand', 'listening', 30)],
        [tHow, P('think', 'thinking', 20)],
      ]);
      s += kid('youssef', 960, [
        [0, P('stand', 'happy', 10)],
        [tYas, P('stand', 'listening', -30)],
        [tYou, P('present', 'excited', 15)],
        [tTen, P('handsOnHips', 'smug', 10)],
        [tHow, P('shrug', 'puzzled', 15)],
      ]);
      s += kid('hadeer', 1590, [
        [0, P('stand', 'happy', -20)],
        [tYas, P('stand', 'listening', -30)],
        [tHad, P('present', 'worried', -20)],
        [tHow, P('think', 'thinking', -20)],
      ]);
      s += HUD.timedPill(t, 1268, 860, `${Ct.b} × ${Ct.slope} = ${Wr.slope} m²?`, tFifty, {
        size: 56,
        out: tHow - 0.2,
      });
      s += HUD.banner(t, 0.2, 'Area of a parallelogram', { size: 72, y: 120, out: tYas - 0.2 });
      s += HUD.timedPill(t, 960, 545, 'Parallelogram: 2 pairs of parallel sides', tPar + 0.3, {
        size: 42,
        out: tSlope - 0.2,
      });
      s += HUD.timedPill(t, 960, 105, 'Too much paint?', tHad, {
        size: 62,
        tone: 'red',
        out: tHow - 0.2,
      });
      s += HUD.timedPill(t, 960, 105, 'How big is it, really?', tHow, { size: 66, tone: 'dark' });
      return s;
    },
  });
  function W1(t, a) {
    return Work.fadeIn(t, a, 0.4);
  }
})();
