// Scene 1, hook: karting day. 11 lap times for Talia's Falcons and 12 for Ahmed's Sharks. The
// Sharks have the bigger numbers and Ahmed celebrates. 23 times in no order are hard to compare:
// a back-to-back stem-and-leaf diagram puts both sets on one stem.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const TEAMS = [
    [D.falcons, 70, W.SKY_D, W.SKY_L, '#3498DB'],
    [D.sharks, 990, W.BRASS_D, W.BRASS_L, '#C9A35B'],
  ];
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tTeam = [S.said("Talia's Falcons"), S.said("and Ahmed's Sharks")],
        tYas = S.said('Yassir times'),
        tLaps = [S.said('Eleven laps'), S.said('twelve laps')],
        tLook = S.said('Ahmed looks'),
        tBig = S.said('The Sharks have the bigger'),
        tCel = S.said('He is already'),
        tTal = S.said('Talia is not'),
        tHard = S.said('Twenty-three lap'),
        tKnow = S.said('You already know'),
        tToday = S.said('Today, two sets'),
        tName = S.said('It is called');
      let s = Board.board(t, { label: 'Karting day' });
      // the track, full width, with both karts driving
      const k1 = 1 - W.fadeIn(t, tLaps[0] - 0.4, 0.5);
      if (k1 > 0) {
        const run = t * 520;
        let a = Draw.track(42, 1878, 480, 520, run);
        a += Draw.kart(900 + 60 * Math.sin(t * 0.8), 420, 1.05, '#3498DB', run * 1.6);
        a += Draw.kart(1330 + 70 * Math.sin(t * 0.7 + 2), 690, 1.05, '#C9A35B', run * 1.6);
        a += HUD.timedPill(t, 420, 330, "Talia's Falcons", tTeam[0], { tone: 'sky', size: 58 });
        a += HUD.timedPill(t, 700, 620, "Ahmed's Sharks", tTeam[1], { tone: 'brass', size: 58 });
        a += HUD.timedPill(t, 960, 830, 'Every lap timed, in seconds', tYas + 0.4, {
          tone: 'dark',
          size: 52,
        });
        s += g(k1, a);
      }
      TEAMS.forEach(([d, x, col, pale, kart], i) => {
        let a = `<rect x="${x}" y="110" width="860" height="500" rx="24" fill="${pale}" stroke="${col}" stroke-width="4"/>`;
        a += HUD.T(x + 40, 210, d.name, { anchor: 'start', size: 76, fill: col });
        a += HUD.T(x + 40, 272, `${d.n} laps, in seconds`, {
          anchor: 'start',
          fam: 'Inter',
          weight: 500,
          size: 40,
          fill: W.INK2,
        });
        a += Draw.kart(x + 690, 296, 0.72, kart);
        d.values.forEach((v, j) => {
          a += g(
            W.fadeIn(t, tLaps[i] + 0.4 + j * 0.12),
            HUD.T(x + 110 + (j % 6) * 128, 400 + Math.floor(j / 6) * 120, String(v), { size: 72 }),
          );
        });
        s += g(W.fadeIn(t, tLaps[0] - 0.2), a);
      });
      s += HUD.timedPill(t, 1420, 700, 'Bigger numbers!', tBig + 0.6, {
        tone: 'brass',
        size: 54,
        out: tTal,
      });
      s += ink(
        t,
        tHard,
        960,
        710,
        `${D.falcons.n + D.sharks.n} times, in no order: hard to compare`,
        { anchor: 'middle', j: 1, size: 60, fill: W.RED_D, out: tKnow - 0.1 },
      );
      s += ink(t, tKnow + 0.3, 960, 700, 'One set: a stem-and-leaf diagram', {
        anchor: 'middle',
        size: 50,
        fill: W.INK2,
      });
      s += ink(t, tToday, 960, 780, 'Two sets share one stem:', {
        anchor: 'middle',
        j: 1,
        size: 56,
      });
      s += HUD.timedPill(t, 960, 876, 'Back-to-back stem-and-leaf diagram', tName + 0.3, {
        tone: 'dark',
        size: 60,
      });
      s += Board.kid(t, 'yassir', H('stopwatch', 'determined', 25), {
        x: 170,
        a: tYas,
        out: tLook,
      });
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('stand', 'thinking', -20)],
          [tBig, P('point', 'happy', -20)],
          [tCel, P('celebrate', 'excited', -20)],
        ]),
        { x: 1770, a: tLook, out: tTal },
      );
      s += Board.kid(t, 'talia', P('think', 'puzzled', 25), { x: 170, a: tTal, out: tKnow });
      return s;
    },
  });
})();
