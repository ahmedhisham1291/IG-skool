// Scene 1, hook, scene mode: the camel race. Two dice, eleven camels numbered 2 to 12; Noha picks
// 12, Ahmed picks 7; after a few throws camel 7 is ahead and camel 12 is asleep.
(() => {
  const { P, by } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tEleven = S.said('There are eleven'),
        tThrow = S.said('Throw two dice'),
        tStep = S.said('The camel with that'),
        tLook = S.said('Noha looks'),
        tTwelve = S.said('She picks number'),
        tSeven = S.said('Ahmed picks'),
        tThey = S.said('They throw'),
        tRun = S.said('Camel seven is'),
        tSleep = S.said('Camel twelve is'),
        tLucky = S.said('Is Ahmed just'),
        tToday = S.said('Today we');
      // the shown throws: one as the rule is explained, the others while they throw
      const gap = (tLucky - tThey) / (D.race.length - 1);
      const when = D.race.map((_, i) => (i === 0 ? tThrow + 0.4 : tThey + (i - 1) * gap));
      const last = when.filter((a) => t >= a).length - 1;
      const steps = (n) =>
        D.race.reduce(
          (k, p, i) =>
            k + (D.total(p) === n ? K.ease.io(K.prog(t, (i ? when[i] : tStep) + 0.25, 0.4)) : 0),
          0,
        );
      let s = Race.draw({
        t,
        steps,
        lit: (n) => ((n === 12 && t > tTwelve) || (n === 7 && t > tSeven) ? '#FBF0D9' : null),
        run: (n) => n === 7 && t > tRun && t < tSleep,
        asleep: (n) => n === 12 && t > tSleep,
      });
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('stand', 'excited', 25)],
          [tLook, P('think', 'thinking', 25)],
          [tTwelve, P('point', 'smug', 25)],
          [tSleep, P('stand', 'oops', 25)],
          [tToday, P('stand', 'surprised', 20)],
        ]),
        { x: 225, y: 455, h: 400, a: -1 },
      );
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('wave', 'happy', 25)],
          [tSeven, P('point', 'happy', 25)],
          [tRun, P('cheer', 'excited', 20)],
          [tLucky, P('shrug', 'smug', 20)],
        ]),
        { x: 225, y: 930, h: 400, a: -1 },
      );
      s += HUD.banner(t, 0.2, 'Equally likely outcomes', {
        size: 64,
        y: 470,
        x: 1160,
        out: tEleven,
      });
      if (last >= 0 && t < tToday) {
        const [a, b] = D.race[last];
        s += `<g transform="translate(1330,480)"><rect x="-310" y="-85" width="620" height="170" rx="28" fill="#0F2542" stroke="#C9A35B" stroke-width="5"/>${Grid.die(-215, 0, 110, a, '#1C6FB7')}${HUD.T(-125, 24, '+', { size: 70, fill: '#FFFFFF' })}${Grid.die(-35, 0, 110, b, '#8A6A24')}${HUD.T(155, 28, `= ${a + b}`, { size: 90, fill: '#FFFFFF' })}</g>`;
      }
      s += HUD.timedPill(t, 1330, 480, 'Lucky, or a better camel?', tToday, {
        tone: 'dark',
        size: 64,
      });
      return s;
    },
  });
})();
