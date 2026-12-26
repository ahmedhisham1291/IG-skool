// Scene 1, hook: a school trip in the UK. The sign says Seaview 65. Omar reads kilometres; Layla
// knows that the UK's signs are in miles; a mile is longer. Scene mode: the coach drives across
// the whole screen with the three kids at its windows, and the sign comes up on the verge.
(() => {
  const { P, by, ink } = St;
  const { J } = Rd;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tSign = S.said('The coach comes up'),
        tSea = S.said('Seaview,'),
        tOmar = S.said('Omar does'),
        tKm = S.said('Sixty-five kilometres'),
        tLunch = S.said('We will be'),
        tLay = S.said('Layla sees'),
        tMiles = S.said('In the UK', tLay),
        tSays = S.said('Omar says'),
        tReh = S.said('Rehab says'),
        tLong = S.said('A mile is longer'),
        tHow = S.said('So how far');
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
          [tReh, P('stand', 'explaining', 25)],
          [tHow, P('stand', 'thinking', 20)],
        ]),
        omar: by(t, [
          [0, P('stand', 'happy', 25)],
          [tOmar, P('stand', 'thinking', 30)],
          [tKm, P('stand', 'smug', 15)],
          [tLay, P('stand', 'listening', 35)],
          [tSays, P('stand', 'smug', 10)],
          [tReh, P('stand', 'deadpan', -30)],
          [tLong, P('stand', 'surprised', 15)],
        ]),
        layla: by(t, [
          [0, P('stand', 'listening', 25)],
          [tLay, P('stand', 'explaining', -20)],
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
      s += say(655, tLunch, 'In time for lunch', tLay - 0.1);
      s += say(1015, tMiles, 'UK signs: miles', tSays - 0.1, 'sky');
      s += say(655, tSays, '65 is 65', tReh - 0.1);
      s += say(295, tReh, 'It is not', tLong - 0.1, 'red');
      s += HUD.banner(t, 0.2, 'Miles and kilometres', {
        size: 76,
        y: 130,
        x: 700,
        out: tMiles - 0.2,
      });
      s += HUD.timedPill(t, 700, 110, 'A mile is longer than a kilometre', tLong, {
        size: 58,
        tone: 'dark',
      });
      s += HUD.timedPill(t, 700, 225, 'How far is it, really?', tHow, { size: 54, tone: 'brass' });
      if (t > tMiles)
        s += ink(t, tMiles + 0.8, sx + 210, 640, 'miles', {
          anchor: 'middle',
          ...J(84, '#FFFFFF'),
        });
      return s;
    },
  });
})();
