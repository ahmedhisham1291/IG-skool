// Scene 1, hook: a coach in the UK. The sign says Seaview 65, with no unit. Omar reads
// kilometres; Layla knows that the signs there are in miles. How far is it, really? Scene mode: the coach drives across
// the whole screen with the three kids at its windows, and the sign comes up on the verge.
(() => {
  const { P, by } = St;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tSign = S.said('A road sign'),
        tSea = S.said('Seaview,'),
        tKm = S.said('Sixty-five kilometres'),
        tLunch = S.said('We will be'),
        tLay = S.said('Layla shakes'),
        tNot = S.said('Here, road signs'),
        tMiles = S.said('They use miles'),
        tSays = S.said('Omar shrugs'),
        tIs = S.said('Is it?'),
        tHow = S.said('How far is'),
        tToday = S.said('Today we find');
      // the drive: the land rolls by, then slows as the sign arrives
      const v = K.ease.out(K.prog(t, 0, tSea + 0.8));
      const scroll = 2600 * v + 26 * t;
      let s = Rd.land(t, { scroll, horizon: 560 }) + Rd.road(800, 150, scroll);
      const sx = 1440 + 1500 * (1 - K.ease.out(K.prog(t, tSign, tSea - tSign + 0.6)));
      if (t > tSign)
        s += Rd.sign(
          sx,
          250,
          420,
          330,
          [
            ['Seaview', 92],
            ['65', 130],
          ],
          { post: 230 },
        );
      const seat = {
        rehab: by(t, [
          [0, P('stand', 'happy', 25)],
          [tLay, P('stand', 'listening', 35)],
          [tIs, P('stand', 'thinking', 20)],
          [tToday, P('stand', 'excited', 15)],
        ]),
        omar: by(t, [
          [0, P('stand', 'happy', 25)],
          [tSea, P('stand', 'thinking', 30)],
          [tKm - 0.6, P('stand', 'smug', 15)],
          [tLay, P('stand', 'listening', 35)],
          [tSays, P('stand', 'smug', 10)],
          [tIs, P('stand', 'puzzled', 15)],
        ]),
        layla: by(t, [
          [0, P('stand', 'listening', 25)],
          [tLay, P('stand', 'deadpan', -25)],
          [tNot, P('stand', 'explaining', -20)],
          [tSays, P('stand', 'deadpan', -25)],
          [tHow, P('stand', 'thinking', 20)],
        ]),
      };
      const bob = 3 * Math.sin(t * 7) * (1 - v * 0.6);
      s += Rd.coach(t, 70, 910 + bob, 1300, {
        kids: Kids.ids.map((id) => [id, seat[id]]),
        turn: scroll * 0.9,
      });
      const say = (x, a, text, out, tone = 'plain') =>
        HUD.timedPill(t, x, 330, text, a, { size: 48, tone, out });
      s += say(655, tKm, '65 kilometres!', tLunch - 0.1);
      s += say(655, tLunch, 'There for lunch!', tLay - 0.1);
      s += say(1015, tNot, 'Not kilometres', tMiles - 0.1, 'red');
      s += say(1015, tMiles, 'They use miles', tSays - 0.1, 'sky');
      s += say(655, tSays + 0.5, '65 is 65', tIs - 0.1);
      s += HUD.banner(t, 0.2, 'Miles and kilometres', {
        size: 76,
        y: 130,
        x: 700,
        out: tHow - 0.3,
      });
      s += HUD.timedPill(t, 700, 130, 'How far is Seaview, really?', tHow, {
        size: 66,
        tone: 'dark',
      });
      return s;
    },
  });
})();
