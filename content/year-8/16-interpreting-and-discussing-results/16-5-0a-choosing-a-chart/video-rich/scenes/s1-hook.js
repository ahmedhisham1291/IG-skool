// Scene 1, hook: the Year 8 assembly slot "the term in numbers". Omar made all five slides as
// pie charts, including weekly screen time. Choosing a chart is not taste: ask two questions.
(() => {
  const { pop } = K;
  const W = Work;
  const { P, H, by, ink } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tTeam = S.said('Hussein, Rehab and Omar'),
        tOmar = S.said('Omar volunteered'),
        tS1 = S.said('Slide one'),
        tS2 = S.said('Slide two'),
        tS3 = S.said('Slides three'),
        tScroll = S.said('Rehab scrolls'),
        tAsk = S.said('Hussein asks'),
        tColour = S.said('Omar says'),
        tNoHelp = S.said('It is also'),
        tTaste = S.said('Choosing a chart'),
        tQ1 = S.said('What kind of data'),
        tQ2 = S.said('And what question');
      const poses = {
        hussein: by(t, [
          [0, P('armsFolded', 'listening', 25)],
          [tAsk, P('think', 'puzzled', 25)],
          [tNoHelp, P('handsOnHips', 'deadpan', 25)],
          [tTaste, P('stand', 'listening', 20)],
        ]),
        rehab: by(t, [
          [0, P('stand', 'listening', 10)],
          [tScroll, H('phone', 'deadpan', 0, { headTilt: 8 })],
          [tAsk, P('armsFolded', 'deadpan', 10)],
          [tTaste, P('stand', 'determined', 10)],
        ]),
        omar: by(t, [
          [0, P('stand', 'happy', -20)],
          [tOmar, P('present', 'proud', 55)],
          [tScroll, P('handsOnHips', 'smug', -20)],
          [tColour, P('shrug', 'happy', -25)],
          [tNoHelp, P('stand', 'deadpan', -25)],
          [tTaste, P('think', 'listening', -20)],
        ]),
      };
      let s = St.room(t, S, poses);
      // the slide deck: five thumbnails, every one a pie chart
      const kd = W.fadeIn(t, tTeam, 0.6);
      s += W.sheet(1080, 60, 780, 640, kd);
      if (kd > 0) {
        s += `<g opacity="${kd.toFixed(3)}">`;
        s += W.head(1120, 112, 'Friday assembly', 'Year 8: the term in numbers', 1, { size: 38 });
        s += '</g>';
        const at = [tS1, tS2 - 0.1, tS3, tS3 + 0.7, tS3 + 1.3];
        const big = W.fadeIn(t, tAsk, 0.6) * (1 - W.fadeIn(t, tTaste, 0.5));
        at.forEach((a, i) => {
          const k = pop(t, a, 0.45);
          if (k <= 0) return;
          const x = 1120 + (i % 3) * 245,
            y = 230 + Math.floor(i / 3) * 210;
          let th = `<rect x="${x}" y="${y}" width="220" height="180" rx="14" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="2"/>`;
          th += HUD.T(x + 16, y + 32, `Slide ${i + 1}`, {
            anchor: 'start',
            fam: 'Inter',
            weight: 600,
            size: 20,
            fill: W.INK2,
          });
          th += Ch.pie(
            x + 110,
            y + 108,
            56,
            [3, 2, 2, 1, 1].map((v, j) => v + ((i + j) % 3)),
            k,
          );
          s += `<g opacity="${(k * (1 - 0.6 * big)).toFixed(3)}">${th}</g>`;
        });
        // slide 2 blown up: a pie chart of twelve weeks of screen time
        if (big > 0) {
          let b = `<rect x="1160" y="190" width="620" height="470" rx="20" fill="#FFFFFF" stroke="${W.INK}" stroke-width="2"/>`;
          b += HUD.T(1190, 236, 'Slide 2: weekly screen time', {
            anchor: 'start',
            fam: 'Inter',
            weight: 600,
            size: 26,
            fill: W.INK,
          });
          b += Ch.pie(1470, 470, 150, D.screen.hours, 1, { cols: Ch.COL.concat(Ch.COL) });
          for (let i = 0; i < 12; i++) {
            const a = Ch.pieMid(D.screen.hours, i);
            b += HUD.T(1470 + 180 * Math.cos(a), 477 + 180 * Math.sin(a), `W${i + 1}`, {
              fam: 'Inter',
              weight: 500,
              size: 20,
              fill: W.INK2,
            });
          }
          s += `<g opacity="${big.toFixed(3)}">${b}</g>`;
          s += HUD.timedPill(t, 1470, 760, 'Colourful. No help.', tNoHelp, {
            tone: 'red',
            size: 30,
            out: tTaste - 0.2,
          });
        }
        // the two questions
        const kq = W.fadeIn(t, tTaste + 0.4, 0.5);
        if (kq > 0) {
          s += `<g opacity="${kq.toFixed(3)}"><rect x="1100" y="190" width="740" height="480" rx="16" fill="#FFFFFF"/></g>`;
          s += ink(t, tTaste + 0.6, 1130, 250, 'Before you draw, ask two questions.', {
            size: 30,
            fill: W.INK2,
          });
          s += ink(t, tQ1, 1130, 360, '1  What kind of data is it?', {
            fam: 'Jost',
            weight: 600,
            size: 44,
          });
          s += ink(t, tQ2, 1130, 470, '2  What question should', {
            fam: 'Jost',
            weight: 600,
            size: 44,
          });
          s += ink(t, tQ2, 1186, 528, 'the chart answer?', { fam: 'Jost', weight: 600, size: 44 });
        }
      }
      s += HUD.banner(t, 0.4, 'Choosing a chart', { size: 72, y: 110, x: 540, out: tTeam + 1.5 });
      return s;
    },
  });
})();
