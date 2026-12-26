// Scene 1, hook: the school play needs a carpet for the stage, a trapezium from above: front 13 m,
// back 7 m, 4 m deep. The rectangle 13 x 4 = 52 is too big, 7 x 4 = 28 is too small. Scene mode: the
// stage fills the hall, the kids stand in front of it.
(() => {
  const { P, by } = St;
  const { stage: Sg, big, small } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tTrap = S.said('the stage is a trapezium'),
        tPar = S.said('It has one pair'),
        tF = S.said('The front is'),
        tB = S.said('The back is'),
        tH = S.said('From front to back'),
        tMah = S.said('Mahmoud tries'),
        t52 = S.said('Fifty-two'),
        tBig = S.said('and it is too big'),
        tAya = S.said('Aya tries'),
        t28 = S.said('Twenty-eight'),
        tSmall = S.said('That rectangle'),
        tSo = S.said('So the answer'),
        tBut = S.said('But where');
      let s = Hall.floor(230) + Hall.curtains(232);
      const F = Hall.frame(375, 680, 90);
      s += Hall.poly(F, Hall.trap(Sg.a, Sg.b, Sg.h));
      const rect = (a, out, x, w, col, text, ta) => {
        const k = Work.fadeIn(t, a, 0.4) * (1 - Work.fadeIn(t, out, 0.3));
        if (k <= 0) return '';
        return (
          `<rect x="${F.X(x)}" y="${F.Y(Sg.h)}" width="${w * F.u}" height="${Sg.h * F.u}" fill="${col}" fill-opacity="0.4" stroke="${col}" stroke-width="12" stroke-dasharray="26 16" opacity="${k.toFixed(3)}"/>` +
          Hall.label(t, ta, 960, 470, text, 'plain', 66, out)
        );
      };
      s += rect(tMah, tAya, 0, Sg.b, '#FF8585', `${Sg.b} × ${Sg.h} = ${big} m²`, t52);
      s += rect(tAya, tSo, Sg.lean, Sg.a, '#7CC4F2', `${Sg.a} × ${Sg.h} = ${small} m²`, t28);
      s += Hall.seg(t, Math.min(tPar, tF), F, [0, 0], [Sg.b, 0]);
      s += Hall.seg(t, Math.min(tPar, tB), F, [Sg.lean, Sg.h], [Sg.lean + Sg.a, Sg.h]);
      s += Hall.under(t, tF, F, 0, Sg.b, `${Sg.b} m`, { size: 54 });
      s += Hall.label(t, tB, 960, F.Y(Sg.h) - 4, `${Sg.a} m`, 'plain', 54);
      s += Hall.seg(t, tH, F, [Sg.lean, 0], [Sg.lean, Sg.h], { dash: '26 18' });
      s += Hall.label(t, tH + 0.6, F.X(Sg.lean) + 5, 590, `${Sg.h} m`, 'plain', 54);
      s += Hall.label(t, tBut, 1000, 470, `${small}  <  ?  <  ${big}`, 'plain', 74);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 200, a: 0.2 });
      s += kid('eslam', 330, [
        [0, P('stand', 'happy', 25)],
        [tF, St.H('clipboard', 'explaining', 25)],
        [tMah, P('stand', 'listening', 30)],
        [tSo, P('think', 'thinking', 20)],
      ]);
      s += kid('aya', 720, [
        [0, P('stand', 'happy', 15)],
        [tMah, P('stand', 'listening', 30)],
        [tAya, P('present', 'explaining', 15)],
        [tSmall, P('shrug', 'puzzled', 15)],
      ]);
      s += kid('mahmoud', 1590, [
        [0, P('stand', 'happy', -20)],
        [tMah, P('present', 'excited', -20)],
        [tBig, P('oops', 'oops', -20)],
        [tAya, P('stand', 'listening', -30)],
      ]);
      s += HUD.banner(t, 0.2, 'Area of a trapezium', { size: 72, y: 125, out: tTrap - 0.2 });
      const top = (a, text, tone, out) =>
        HUD.timedPill(t, 960, 125, text, a, { size: 62, tone, out });
      s += top(tPar, 'One pair of parallel sides', 'dark', tMah - 0.2);
      s += top(tBig, 'Too big', 'red', tAya - 0.2);
      s += top(tSmall, 'Too small', 'sky', tSo - 0.2);
      s += top(tSo, 'Somewhere in between', 'dark');
      return s;
    },
  });
})();
