// Scene 1, hook: the school stage needs a carpet: front 13 m, back 7 m, 4 m deep. The rectangle
// 13 x 4 = 52 m2 sticks out at the corners, 7 x 4 = 28 m2 leaves them bare. Scene mode.
(() => {
  const { P, by } = St;
  const { stage: Sg, big, small } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tShape = S.said('But this stage'),
        tF = S.said('The front is'),
        tB = S.said('The back is'),
        tH = S.said('From front to back'),
        tMah = S.said('Mahmoud says'),
        t52 = S.said('Thirteen times'),
        tLook = S.said('But look at'),
        tBig = S.said('Fifty-two is too'),
        tAya = S.said('Aya tries'),
        t28 = S.said('Seven times'),
        tBare = S.said('Now the corners'),
        tSmall = S.said('Twenty-eight is too'),
        tSo = S.said('So the answer'),
        tBut = S.said('But what is it'),
        tToday = S.said('Today we');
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
      s += Hall.seg(t, tF, F, [0, 0], [Sg.b, 0]);
      s += Hall.seg(t, tB, F, [Sg.lean, Sg.h], [Sg.lean + Sg.a, Sg.h]);
      s += Hall.under(t, tF, F, 0, Sg.b, `${Sg.b} m`, { size: 54 });
      s += Hall.label(t, tB, 960, F.Y(Sg.h) - 4, `${Sg.a} m`, 'plain', 54);
      s += Hall.seg(t, tH, F, [Sg.lean, 0], [Sg.lean, Sg.h], { dash: '26 18' });
      s += Hall.label(t, tH + 0.6, F.X(Sg.lean) + 5, 590, `${Sg.h} m`, 'plain', 54);
      s += Hall.label(t, tSo + 1, 1000, 470, `${small} m²  <  ?  <  ${big} m²`, 'plain', 66);
      // the corners: carpet that sticks out, or floor that stays bare
      const corners = (at, out, col) => {
        const k = Work.fadeIn(t, at, 0.4) * (1 - Work.fadeIn(t, out, 0.3));
        const tri = (list) => Hall.poly(F, list, { fill: col, fo: 0.75, sw: 0, op: k });
        const { b, h, lean, a } = Sg;
        return k <= 0
          ? ''
          : col === '#FF8585'
            ? tri([
                [0, 0],
                [0, h],
                [lean, h],
              ]) +
              tri([
                [b, 0],
                [b, h],
                [lean + a, h],
              ])
            : tri([
                [0, 0],
                [lean, 0],
                [lean, h],
              ]) +
              tri([
                [b, 0],
                [lean + a, 0],
                [lean + a, h],
              ]);
      };
      s += corners(tLook, tAya, '#FF8585') + corners(tBare, tSo, '#0F2542');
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
        [tBare, P('shrug', 'puzzled', 15)],
      ]);
      s += kid('mahmoud', 1590, [
        [0, P('stand', 'happy', -20)],
        [tMah, P('present', 'excited', -20)],
        [tLook, P('oops', 'oops', -20)],
        [tAya, P('stand', 'listening', -30)],
      ]);
      const top = (a, text, tone, out) =>
        HUD.timedPill(t, 960, 125, text, a, { size: 62, tone, out });
      s += HUD.banner(t, 0.2, 'A carpet for the stage', { size: 72, y: 125, out: tShape - 0.2 });
      s += top(tShape, 'A strange shape', 'dark', tMah - 0.2);
      s += top(tLook, 'The carpet sticks out', 'red', tBig - 0.1);
      s += top(tBig, 'Too big', 'red', tAya - 0.2);
      s += top(tBare, 'The corners are bare', 'sky', tSmall - 0.1);
      s += top(tSmall, 'Too small', 'sky', tSo - 0.2);
      s += top(tSo, 'Somewhere in between', 'dark', tBut - 0.1);
      s += top(tBut, 'What is the area?', 'dark', tToday + 60);
      return s;
    },
  });
})();
