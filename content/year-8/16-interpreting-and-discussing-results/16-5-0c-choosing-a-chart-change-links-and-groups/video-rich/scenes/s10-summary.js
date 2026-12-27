// Scene 10, summary: four questions, four tools. Then Friday morning: the slides are perfect, and Omar
// has soup again, with a spoon this time.
(() => {
  const W = Work;
  const { P, H, by, g } = St;
  Lesson.add({
    id: 's10',
    draw(t, S) {
      const at = [
          S.said('Change over'),
          S.said('Two measurements'),
          S.said('Lots of grouped'),
          S.said('Every single'),
        ],
        nm = [
          S.said('A time series'),
          S.said('A scatter'),
          S.said('A frequency'),
          S.said('A stem-and-leaf'),
        ],
        tPick = S.said('The question picks'),
        tFri = S.said('It is Friday'),
        tPer = S.said('The slides are'),
        tCl = S.said('Everybody claps'),
        tO = S.said('Then Omar'),
        tSoup = S.said('Soup And'),
        tSp = S.said('And this time');
      let s = Board.board(t, { label: t < tFri ? 'Let’s sum up' : '' });
      const Q = [
          'Change over time?',
          'Two measurements together?',
          'Lots of grouped values?',
          'Every single value?',
        ],
        N = [
          'Time series graph',
          'Scatter graph',
          'Frequency diagram',
          'Stem-and-leaf diagram + key',
        ];
      s += g(
        1 - W.fadeIn(t, tFri - 0.2, 0.4),
        Q.map((q, i) => {
          const y = 150 + i * 152;
          return (
            g(
              W.fadeIn(t, at[i]),
              `<rect x="110" y="${y}" width="820" height="122" rx="24" fill="#FBF4E6" stroke="${W.BRASS_D}" stroke-width="4"/>` +
                HUD.T(520, y + 80, q, { size: 56 }),
            ) +
            g(
              W.fadeIn(t, nm[i]),
              `<path d="M 950 ${y + 61} h 50 m -18 -18 l 18 18 l -18 18" fill="none" stroke="${W.INK}" stroke-width="8" stroke-linecap="round"/>` +
                `<rect x="1020" y="${y}" width="800" height="122" rx="24" fill="${W.INK}"/>` +
                HUD.T(1420, y + 80, N[i], { size: 54, fill: '#FFFFFF' }),
            )
          );
        }).join('') +
          HUD.timedPill(t, 960, 840, 'The question picks the tool', tPick, {
            tone: 'green',
            size: 68,
          }),
      );
      const stage = W.fadeIn(t, tFri) * (1 - W.fadeIn(t, tO - 0.2, 0.4));
      s += g(
        stage,
        `<rect x="260" y="800" width="1400" height="70" rx="10" fill="#A8713A" stroke="#0A1A30" stroke-width="5"/><path d="M 260 120 H 1660 M 300 120 Q 380 460 300 800 M 1620 120 Q 1540 460 1620 800" fill="none" stroke="#B23434" stroke-width="44" stroke-linecap="round"/>` +
          HUD.timedPill(t, 960, 250, 'Friday morning', tFri, {
            tone: 'dark',
            size: 72,
            out: tPer - 0.1,
          }) +
          HUD.timedPill(t, 960, 250, 'The slides are perfect!', tPer, { tone: 'green', size: 72 }),
      );
      [
        ['hussein', 640],
        ['rehab', 960],
        ['omar', 1280],
      ].forEach(([id, x], i) => {
        s += Board.kid(
          t,
          id,
          by(t, [
            [0, P('stand', 'happy', 0)],
            [tCl, P(i === 1 ? 'wave' : 'cheer', 'happy', 0)],
          ]),
          {
            x,
            a: tFri + 0.2,
            out: tO - 0.3,
            h: 420,
            y: 806,
          },
        );
      });
      s += g(
        W.fadeIn(t, tO),
        `<rect x="820" y="740" width="920" height="44" rx="12" fill="#A8713A" stroke="#0A1A30" stroke-width="5"/><path d="M 900 784 V 930 M 1660 784 V 930" stroke="#0A1A30" stroke-width="16"/>` +
          g(
            1 - W.fadeIn(t, tSoup - 0.1),
            Draw.box(1280, 742, 1.3, K.ease.io(K.prog(t, tO + 0.9, 0.9))),
          ) +
          g(W.fadeIn(t, tSoup), Draw.soup(1280, 742, 1.4, t)) +
          HUD.timedPill(t, 960, 170, 'This time, he has a spoon', tSp, { tone: 'green', size: 72 }),
      );
      s += Board.kid(
        t,
        'omar',
        by(t, [
          [0, P('stand', 'happy', 15)],
          [tSp, H('spoon', 'proud', 15)],
        ]),
        {
          x: 520,
          a: tO,
          h: 480,
          y: 925,
        },
      );
      return s;
    },
  });
})();
