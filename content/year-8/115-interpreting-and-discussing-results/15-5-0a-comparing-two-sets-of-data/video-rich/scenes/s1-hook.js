// Scene 1, hook: open day, one empty wall. Omar: 24 South students walk, only 20 from North, so
// South walks more. But he asked 80 and Rehab asked 50. Numbers or proportions? First the
// question, then the chart. Scene mode (docs/RICH_VIDEO_LAYOUT.md): the school hall fills the
// screen and the facts are written on its display board as they are said.
(() => {
  const W = Work;
  const { P, by, ink } = St;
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
      const { C, svg } = Pl.hall();
      const lx = 560,
        rx = 1360;
      let s = svg;
      const mid = { anchor: 'middle' };
      s += ink(t, tWall, 960, 460, 'Open day: Thursday', {
        ...mid,
        ...J(64, W.INK2),
        out: tReh - 0.2,
      });
      s += HUD.banner(t, 0.2, 'Comparing two sets of data', { size: 72, y: 270, out: tReh - 0.2 });
      // the two campuses and what Omar and Rehab say
      const k = 1 - W.fadeIn(t, tWho - 0.2, 0.5);
      if (k > 0) {
        let a = ink(t, tReh, lx, 190, 'North campus', { ...mid, ...J(64, Cp.NC) });
        a += ink(t, tOma, rx, 190, 'South campus', { ...mid, ...J(64, Cp.ST) });
        a += `<path d="M 960 130 V 500" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, tReh).toFixed(3)}"/>`;
        a += ink(t, t24, rx, 325, `${Z.freq[0]} walk`, { ...mid, ...J(110) });
        a += ink(t, t20, lx, 325, `${N.freq[0]} walk`, { ...mid, ...J(110) });
        a += ink(t, tMore, rx, 440, 'South walks more', { ...mid, ...J(56, Cp.ST), out: tAsks });
        a += ink(t, t80, rx, 450, `${Z.n} students asked`, { ...mid, ...J(66, W.RED_D) });
        a += ink(t, t50, lx, 450, `${N.n} students asked`, { ...mid, ...J(66, W.RED_D) });
        s += `<g opacity="${k.toFixed(3)}">${a}</g>`;
      }
      s += ink(t, tWho, 960, 190, 'Who really walks more?', { ...mid, ...J(70) });
      s += ink(t, tNum, 620, 320, 'numbers', { ...mid, ...J(84, W.SKY_D) });
      s += ink(t, tProp - 0.3, 960, 320, 'or', { ...mid, size: 50, fill: W.INK2 });
      s += ink(t, tProp, 1330, 320, 'proportions?', { ...mid, ...J(84, W.BRASS_D) });
      s += ink(t, tTo, 620, 460, '1  The question', { ...mid, ...J(68, W.GREEN_D) });
      s += ink(t, tThen, 1330, 460, '2  The chart', { ...mid, ...J(68, W.GREEN_D) });
      s += Pl.kids(C, t, {
        rehab: by(t, [
          [0, P('stand', 'happy', 25)],
          [tReh, P('wave', 'happy', 20)],
          [tOma, P('stand', 'listening', 35)],
          [tMore, P('armsFolded', 'deadpan', 35)],
          [tAsks, P('present', 'explaining', 35)],
          [t80, P('armsFolded', 'smug', 30)],
          [tWho, P('think', 'thinking', 20)],
        ]),
        hussein: by(t, [
          [0, P('stand', 'thinking', 0)],
          [tHus, P('present', 'excited', 0)],
          [tFirst, P('stand', 'listening', -25)],
          [tAsks, P('stand', 'listening', 25)],
          [tTo, P('thumbsUp', 'determined', 0)],
        ]),
        omar: by(t, [
          [0, P('stand', 'happy', -25)],
          [tOma, P('wave', 'happy', -20)],
          [tHus, P('stand', 'listening', -30)],
          [tFirst, P('pointUp', 'smug', -30)],
          [tMore, P('armsFolded', 'proud', -30)],
          [t80, P('oops', 'oops', -25)],
          [tTo, P('stand', 'listening', -30)],
        ]),
      });
      return s;
    },
  });
})();
