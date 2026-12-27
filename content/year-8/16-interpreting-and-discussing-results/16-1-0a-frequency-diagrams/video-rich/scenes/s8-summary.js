// Scene 8, summary: how often, classes, height = frequency, equal widths and one home, gaps for
// counted data; then the bars turn back into blocks: one student, one block. Next time: how long
// Eslam stays in bed, which is measured, not counted.
(() => {
  const W = Work;
  const BL = Blocks;
  const { ink, g } = St;
  const F = D.freq;
  const G = Bars({
    x: 1060,
    y: 760,
    w: 760,
    h: 580,
    max: 10,
    step: 1,
    labels: D.classes.map(D.label),
    title: 'Pencils lost by 20 students',
    xTitle: 'Number of pencils lost',
    yTitle: 'Frequency (students)',
  });
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tA = S.said('A frequency diagram'),
        tB = S.said('We group'),
        tSh = S.said('so we can see'),
        tH = S.said('The height'),
        tUse = S.said('Use classes'),
        tHome = S.said('and give every'),
        tCo = S.said('For things you count'),
        tGap = S.said('leave a gap'),
        tRem = S.said('And remember'),
        tOne = S.said('one student'),
        tNext = S.said('Next time'),
        tBed = S.said('how long he'),
        tCant = S.said("You can't count"),
        tMeas = S.said('You have to measure');
      const until = (a, b) => W.fadeIn(t, a) * (1 - W.fadeIn(t, b));
      const k0 = 1 - W.fadeIn(t, tNext - 0.1, 0.4);
      let s = Board.board(t, { label: t < tNext ? 'Let’s sum up' : 'Next time' });
      if (k0 > 0) {
        const L = (at, y, txt, o = {}) => ink(t, at, 100, y, txt, { j: 1, size: 54, ...o });
        let a =
          L(tA, 190, 'It shows how often values happen.', { size: 52 }) +
          L(tB, 300, 'Group the values into classes,') +
          L(tSh, 364, 'to see the shape.') +
          L(tH, 474, 'Height of a bar = frequency', { fill: W.BRASS_D }) +
          L(tUse, 584, 'Classes of the same width') +
          L(tHome, 648, 'One home for every value') +
          L(tCo, 758, 'Counted data: gaps', { fill: W.SKY_D });
        a += HUD.timedPill(t, 470, 860, 'One student, one block', tOne, { tone: 'dark', size: 60 });
        a += G.all(F, (i) => (i === 1 && t > tH && t < tUse ? BL.GOLD : BL.COL));
        a += G.read(1, F[1], until(tH + 0.4, tUse));
        for (let i = 0; i < 3; i++)
          a += g(
            until(tGap, tRem),
            `<rect x="${(G.X(i) + G.bw / 2 + 4).toFixed(1)}" y="540" width="${(G.slot - G.bw - 8).toFixed(1)}" height="216" rx="8" fill="${BL.GOLD}"/>`,
          );
        // the bars turn back into blocks for the memory line
        F.forEach((n, c) => {
          for (let r = 0; r < n; r++)
            a += BL.block(G.X(c), G.Y(r), G.bw, 58, null, { k: W.fadeIn(t, tRem + 0.4) });
        });
        s += g(k0, a);
      }
      const kN = W.fadeIn(t, tNext);
      if (kN > 0) {
        const pill = (at, x, y, txt, tone) => HUD.timedPill(t, x, y, txt, at, { tone, size: 66 });
        s += g(
          kN,
          Draw.bed(700, 850, 1.25, t) +
            Draw.alarm(1560, 660, 1.3, t) +
            pill(tBed, 960, 160, 'How long does Eslam stay in bed?', 'dark') +
            pill(tCant, 600, 330, 'Count it?  No!', 'red') +
            pill(tMeas, 1290, 330, 'Measure it', 'green'),
        );
      }
      return s;
    },
  });
})();
