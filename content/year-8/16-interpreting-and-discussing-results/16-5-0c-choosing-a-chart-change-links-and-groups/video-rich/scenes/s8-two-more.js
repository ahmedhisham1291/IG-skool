// Scene 8, two more tools: who belongs where (a Venn diagram with circles, a Carroll diagram in a
// table), and a few facts shown quickly (an infographic). Ten students, our own data.
(() => {
  const W = Work;
  const { ink, g } = St;
  // f: plays football, p: plays padel; 4 only football, 2 both, 3 only padel, 1 neither: 10 students.
  const DOT = '#3E86BD';
  const dots = (list, col) =>
    list
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="17" fill="${col}" stroke="${W.INK}" stroke-width="4"/>`,
      )
      .join('');
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tWho = S.said('who belongs'),
        tF = S.said('Who plays football'),
        tP = S.said('who plays padel'),
        tB = S.said('and who plays both'),
        tV = S.said('A Venn'),
        tC = S.said('A Carroll'),
        tFew = S.said('And sometimes'),
        tI = S.said('That is an'),
        tPic = S.said('It uses');
      let s = Board.board(t);
      const sort = 1 - W.fadeIn(t, tFew - 0.1, 0.4);
      s += HUD.timedPill(t, 960, 100, 'Who belongs where?', tWho, {
        tone: 'dark',
        size: 66,
        out: tFew - 0.1,
      });
      s += g(
        sort * W.fadeIn(t, tF),
        `<rect x="90" y="190" width="860" height="600" rx="24" fill="#F5F7FA" stroke="${W.INK}" stroke-width="5"/>` +
          `<circle cx="400" cy="510" r="220" fill="#7FB3DC" fill-opacity="0.35" stroke="${W.INK}" stroke-width="5"/>` +
          HUD.T(270, 262, 'football', { size: 50, fill: W.SKY_D }) +
          g(
            W.fadeIn(t, tP),
            `<circle cx="650" cy="510" r="220" fill="#F0C96A" fill-opacity="0.4" stroke="${W.INK}" stroke-width="5"/>` +
              HUD.T(780, 262, 'padel', { size: 50, fill: W.BRASS_D }),
          ) +
          dots(
            [
              [270, 440],
              [330, 540],
              [260, 580],
              [360, 420],
            ],
            DOT,
          ) +
          g(
            W.fadeIn(t, tP),
            dots(
              [
                [740, 440],
                [790, 540],
                [720, 610],
              ],
              '#F0C96A',
            ),
          ) +
          g(
            W.fadeIn(t, tB),
            dots(
              [
                [525, 460],
                [525, 560],
              ],
              '#C8504F',
            ),
          ) +
          dots([[130, 750]], '#FFFFFF'),
      );
      s += HUD.timedPill(t, 520, 860, 'Venn diagram', tV, {
        tone: 'brass',
        size: 56,
        out: tFew - 0.1,
      });
      const cell = (x, y, n, col, k) =>
        `<rect x="${x}" y="${y}" width="260" height="190" fill="#FFFFFF" stroke="${W.INK}" stroke-width="5"/>` +
        dots(
          Array.from({ length: n }, (_, i) => [
            x + 80 + (i % 2) * 100,
            y + (n > 2 ? 60 : 95) + Math.floor(i / 2) * 74,
          ]),
          col,
        ) +
        (k || '');
      s += g(
        sort * W.fadeIn(t, tC),
        HUD.T(1430, 280, 'football', { size: 44, fill: W.SKY_D }) +
          HUD.T(1690, 280, 'not football', { size: 44 }) +
          HUD.T(1270, 420, 'padel', { size: 44, fill: W.BRASS_D, anchor: 'end' }) +
          HUD.T(1270, 610, 'not padel', { size: 44, anchor: 'end' }) +
          cell(1300, 310, 2, '#C8504F') +
          cell(1560, 310, 3, '#F0C96A') +
          cell(1300, 500, 4, DOT) +
          cell(1560, 500, 1, '#FFFFFF'),
      );
      s += HUD.timedPill(t, 1480, 860, 'Carroll diagram', tC, {
        tone: 'brass',
        size: 56,
        out: tFew - 0.1,
      });
      s += g(
        W.fadeIn(t, tFew),
        HUD.timedPill(t, 960, 110, 'Infographic', tI, { tone: 'dark', size: 80 }) +
          `<rect x="460" y="210" width="1000" height="560" rx="30" fill="#E8F2FA" stroke="${W.INK}" stroke-width="6"/>` +
          HUD.T(960, 310, 'Sport in our group', { size: 70 }) +
          HUD.T(710, 540, '9', { size: 230, fill: W.SKY_D }) +
          HUD.T(710, 640, 'of 10 play', { size: 60 }) +
          `<circle cx="1190" cy="490" r="120" fill="#FFFFFF" stroke="${W.INK}" stroke-width="7"/><path d="M 1190 440 l 48 35 l -18 56 h -60 l -18 -56 Z" fill="${W.INK}"/><path d="M 1190 440 V 372 M 1238 475 L 1304 456 M 1220 531 L 1260 586 M 1160 531 L 1120 586 M 1142 475 L 1076 456" stroke="${W.INK}" stroke-width="7"/>` +
          HUD.T(1190, 690, 'football: 6', { size: 60 }),
      );
      s += ink(t, tPic, 960, 860, 'pictures and a few big numbers', {
        size: 56,
        anchor: 'middle',
        fill: W.INK2,
      });
      return s;
    },
  });
})();
