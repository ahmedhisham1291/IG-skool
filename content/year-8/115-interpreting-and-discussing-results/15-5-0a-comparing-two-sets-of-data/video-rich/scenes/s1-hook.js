// Scene 1, hook: open day, one empty wall. Omar: 24 South students walk, only 20 from North, so
// South walks more. But he asked 80 and Rehab asked 50. Numbers or proportions? First the
// question, then the chart. Scene mode (docs/RICH_VIDEO_LAYOUT.md): the school hall fills the
// screen and the facts are written on its display board as they are said.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Cp;
  const { north: N, south: Z } = D;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tWall = S.said('and one big empty wall'),
        tReh = S.said('Rehab goes'),
        tOma = S.said('Omar goes to the South'),
        tHus = S.said('Hussein has the wall'),
        tFirst = S.said('Omar goes first'),
        t24 = S.said('Twenty-four of our'),
        t20 = S.said('Only twenty of yours'),
        tMore = S.said('So South walks more'),
        tAsks = S.said('Rehab asks how many'),
        t80 = S.said('Eighty.'),
        t50 = S.said('She asked fifty'),
        tWho = S.said('So who really walks'),
        tNum = S.said('numbers, or'),
        tProp = S.said('proportions?'),
        tTo = S.said('To compare two groups'),
        tThen = S.said('Then choose the chart');
      const lx = 510,
        rx = 1410,
        mid = { anchor: 'middle' };
      let s = Pl.hall();
      s += ink(t, tWall, 960, 560, 'Open day: Thursday', {
        ...mid,
        ...J(96, W.INK2),
        out: tReh - 0.2,
      });
      s += HUD.banner(t, 0.2, 'Comparing two sets of data', { size: 100, y: 320, out: tReh - 0.2 });
      // the two campuses and what Omar and Rehab say
      const k = 1 - W.fadeIn(t, tWho - 0.2, 0.5);
      if (k > 0) {
        let a = ink(t, tReh, lx, 190, 'North campus', { ...mid, ...J(90, Cp.NC) });
        a += ink(t, tOma, rx, 190, 'South campus', { ...mid, ...J(90, Cp.ST) });
        a += `<path d="M 960 100 V 704" stroke="${W.LINE}" stroke-width="5" opacity="${W.fadeIn(t, tReh).toFixed(3)}"/>`;
        a += ink(t, t24, rx, 420, `${Z.freq[0]} walk`, { ...mid, ...J(180) });
        a += ink(t, t20, lx, 420, `${N.freq[0]} walk`, { ...mid, ...J(180) });
        a += ink(t, tMore, rx, 610, 'South walks more', { ...mid, ...J(88, Cp.ST), out: tAsks });
        a += ink(t, t80, rx, 610, `${Z.n} students asked`, { ...mid, ...J(94, W.RED_D) });
        a += ink(t, t50, lx, 610, `${N.n} students asked`, { ...mid, ...J(94, W.RED_D) });
        s += `<g opacity="${k.toFixed(3)}">${a}</g>`;
      }
      s += ink(t, tWho, 960, 210, 'Who really walks more?', { ...mid, ...J(112) });
      s += ink(t, tNum, lx, 420, 'numbers', { ...mid, ...J(130, W.SKY_D) });
      s += ink(t, tProp - 0.3, 897, 418, 'or', { ...mid, size: 76, fill: W.INK2 });
      s += ink(t, tProp, rx, 420, 'proportions?', { ...mid, ...J(130, W.BRASS_D) });
      s += ink(t, tTo, lx, 620, '1  The question', { ...mid, ...J(100, W.GREEN_D) });
      s += ink(t, tThen, rx, 620, '2  The chart', { ...mid, ...J(100, W.GREEN_D) });
      s += Pl.kids(t, [
        [tReh, tOma, 'rehab', P('wave', 'happy', 20)],
        [tOma, tHus, 'omar', P('wave', 'happy', -20)],
        [tHus, tFirst, 'hussein', P('present', 'excited', 0)],
        [tFirst, tAsks, 'omar', P('pointUp', 'smug', -30)],
        [tAsks, t80, 'rehab', P('present', 'explaining', 35)],
        [t80, t50, 'omar', P('oops', 'oops', -25)],
        [t50, tWho, 'rehab', P('present', 'explaining', 35)],
      ]);
      return s;
    },
  });
})();
