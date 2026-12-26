// Scene 9, summary: from, north, clockwise, three figures. Hana finds the well in the fog.
(() => {
  const { P, H, by } = St;
  const { tent, well } = D.P;
  const { ease, prog, mix } = K;
  Lesson.add({
    id: 's9',
    draw(t, S) {
      const a = [S.said('Stand at the place'), S.said('Face north'), S.said('Turn clockwise'), S.said('Write three figures')];
      const tRadio = S.said('Now Youssef'),
        tNum = S.said('on a bearing of'),
        tGo = S.said('And Hana walks'),
        tRem = S.said('Remember'),
        tFog = S.said('But the fog'),
        tNext = S.said('That is next time');
      const k = ease.io(prog(t, tGo, tRem - tGo - 0.2));
      const at = mix(tent, [well[0] - 60, well[1] + 24], k);
      let s = Mp.land(t);
      s += Mp.line(tent, well, Mp.fi(t, tNum, 0.8), { dash: '4 18' });
      if (t > a[2]) s += Mp.turn(tent, Mp.sweep(t, a[2], a[2] + 1.2, 70), { r: 120 });
      s += Mp.north(tent, Mp.fi(t, a[1], 0.7), { h: 200 });
      s += Mp.size(tent, 70, Mp.fi(t, a[3]), '070°', { r: 210 });
      s += Mp.place('tent') + Mp.place('well');
      s += Mp.fog(t, t < tRadio ? 0 : 0.5 + (t > tFog ? 0.2 * Mp.fi(t, tFog, 1) : 0));
      const walking = k > 0 && k < 1;
      s += Mp.kid(t, 'hana', walking ? { ...Cast.walk(t * 7), turn: 90, face: 'determined' } : by(t, [
        [0, P('stand', 'listening', 15)],
        [tRadio, H('radio', 'listening', 20)],
        [tRem, P('celebrate', 'cheer', 10)],
        [tFog, P('puzzled', 'puzzled', -20)],
        [tNext, P('wave', 'happy', 0)],
      ]), [at[0], at[1] + 70], { h: 220 });
      s += Mp.kid(t, 'youssef', by(t, [[0, H('radio', 'explaining', -20)], [tNext, P('wave', 'happy', 0)]]), [1480, 900], { a: tRadio, h: 220 });
      s += HUD.bubble(t, tNum, '070°', 1600, 580, 1490, 690, { size: 64, out: tRem });
      ['1  From: start there', '2  North', '3  Clockwise', '4  Three figures'].forEach((x, i) => {
        s += HUD.timedPill(t, 330, 110 + i * 105, x, a[i], { size: 46, tone: t > tRem ? 'dark' : 'brass' });
      });
      s += HUD.timedPill(t, 1250, 110, 'How does she get back?', S.said('How does she'), { size: 54, tone: 'dark' });
      return s;
    },
  });
})();
