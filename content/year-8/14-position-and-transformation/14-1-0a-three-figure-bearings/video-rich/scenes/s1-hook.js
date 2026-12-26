// Scene 1, hook: fog at the camp. Hana cannot see the well; Youssef points at a radio.
(() => {
  const { P, H, by } = St;
  const { tent, well } = D.P;
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tTent = S.said('Hana is at the tent'),
        tWell = S.said('the well'),
        tFog = S.said('foggy'),
        tCall = S.said('She calls'),
        tWhere = S.said('Where is the well'),
        tOver = S.said('Over there'),
        tLook = S.said('Hana looks'),
        tWhere2 = S.said('Over where'),
        tNo = S.said('She cannot see his finger'),
        tHow = S.said('How can Youssef'),
        tToday = S.said('Today');
      const you = [1420, 860];
      let s = Mp.land(t);
      s += Mp.place('tent', 1);
      s += Mp.place('well', Mp.fi(t, tWell));
      s += Mp.fog(t, Mp.fi(t, tFog - 0.4, 1.6) * 0.95);
      s += Mp.kid(t, 'hana', by(t, [
        [0, P('stand', 'happy', 20)],
        [tFog, P('stand', 'worried', 30)],
        [tCall, H('radio', 'explaining', 25)],
        [tLook, H('radio', 'confused', 10)],
        [tHow, H('radio', 'thinking', 20)],
      ]), [tent[0] + 60, tent[1] + 60], { a: tTent, h: 230 });
      s += Mp.kid(t, 'youssef', by(t, [
        [0, H('radio', 'happy', -20)],
        [tOver, { ...P('point', 'explaining', -35), props: undefined }],
        [tNo, P('oops', 'oops', -10)],
        [tHow, P('think', 'thinking', -20)],
      ]), you, { a: 0.2, h: 230 });
      s += HUD.bubble(t, tWhere, 'Where is the well?', 560, 300, tent[0] + 40, tent[1] - 150, { out: tOver - 0.1 });
      s += HUD.bubble(t, tOver, 'Over there!', 1560, 540, you[0] + 10, you[1] - 215, { out: tWhere2 - 0.1 });
      s += HUD.bubble(t, tWhere2, 'Over where?', 560, 300, tent[0] + 40, tent[1] - 150, { out: tHow - 0.2 });
      s += HUD.banner(t, 0.3, 'Three-figure bearings', { size: 64, y: 110, out: tCall - 0.3 });
      s += HUD.timedPill(t, 960, 130, 'Which way is the well? One number!', tHow, { tone: 'dark', size: 54 });
      if (t > tToday) s += Mp.halo(well[0], well[1] - 130, '?', { size: 110, fill: Work.BRASS_D });
      return s;
    },
  });
})();
