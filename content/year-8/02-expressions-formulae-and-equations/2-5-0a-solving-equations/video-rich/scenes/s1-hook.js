// Scene 1, the hook: at the old market Omar finds a balance that is level with three bags of
// dates and a 4 kg weight on one pan and 19 kg on the other. How heavy is one bag?
(() => {
  const E = D.dates;
  Lesson.add({
    id: 's1',
    lead: 0.8,
    lines: [
      'This is Omar.',
      'He is at the old market in Cairo, buying dates for his grandmother.',
      { text: 'The date seller has an old balance scale.', hold: 0.4 },
      { text: 'On one pan, three bags of dates and a four-kilogram weight.', hold: 0.5 },
      { text: 'On the other pan, nineteen kilograms of weights.', hold: 0.6 },
      { text: 'The scale is perfectly level.', hold: 1.6 },
      'All the bags of dates weigh the same.',
      { text: 'How heavy is one bag?', hold: 1.0 },
      { text: 'Omar wants to open a bag, but the seller says no!', hold: 0.8 },
      'Today we find out with maths, without opening anything.',
      { text: 'We learn to solve equations.', hold: 1.0 },
    ],
    draw(t, S) {
      const { ease, prog, pop } = K;
      const tWalk = S.said('He is at'),
        tSeller = S.said('The date seller'),
        tLeft = S.said('On one pan'),
        tRight = S.said('On the other pan'),
        tLevel = S.said('perfectly level'),
        tBags = S.said('All the bags'),
        tHow = S.said('How heavy'),
        tOpen = S.said('Omar wants to open'),
        tNo = S.said('but the seller'),
        tTitle = S.said('We learn to solve');
      const kCam = ease.io(prog(t, tSeller - 0.6, 3.2));
      const C = Shot.cam('wide', 'stall', kCam);
      // Omar walks in from the left
      const wk = ease.io(prog(t, tWalk, 3.6));
      const ox = -4.5 + 2.88 * wk;
      const b = Cast.blink(t, 3.1, 0.4);
      let pose;
      if (wk > 0 && wk < 1) pose = Critters.travel(C, ox, 0.2, [1, 0], t, { walk: true });
      else if (t < tWalk) pose = { ...Cast.pose('wave'), face: 'happy', blink: b };
      else if (t < tLevel) pose = { ...Cast.pose('point'), face: 'explaining', blink: b };
      else if (t < tHow) pose = { ...Cast.pose('stand'), face: 'surprised', blink: b };
      else if (t < tOpen) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tNo) pose = { ...Cast.pose('present'), face: 'happy', blink: b };
      else if (t < tTitle - 1) pose = { ...Cast.pose('shrug'), face: 'oops', blink: b };
      else pose = { ...Cast.pose('thumbsUp'), face: 'proud', blink: b };
      const arriveL = (i) => Shot.arrive(t, tLeft + 0.5 + i * 0.35);
      const left = [
        ...Shot.bags(E.a, 'dates').map((it, i) => ({ ...it, p: arriveL(i) })),
        { kind: 'w', m: E.b, p: Shot.arrive(t, S.said('four-kilogram')) },
      ];
      const right = Shot.weights(E.right).map((it, i) => ({
        ...it,
        p: Shot.arrive(t, tRight + 0.5 + i * 0.3),
      }));
      const sh = Shot.stall(C, t, {
        balance: { left, right, unit: E.x },
        omar: pose,
        omarAt: [ox, 0.2],
        cat: { mode: t > tNo && t < tNo + 1.7 ? 'startle' : 'sleep' },
      });
      let s = sh.svg;
      const { L, R } = sh.bal.pans;
      s += HUD.timedPill(t, L.x, L.bottom + 52, '3 bags + 4 kg', tLeft + 1.6, { size: 40 });
      s += HUD.timedPill(t, R.x, R.bottom + 52, '19 kg', tRight + 1.8, { size: 40 });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 170, 'Level', tLevel, {
        tone: 'green',
        size: 42,
        out: tBags,
      });
      s += HUD.timedPill(t, (L.x + R.x) / 2, 170, 'Left side = right side', tLevel + 1.2, {
        tone: 'green',
        size: 40,
        out: tHow,
      });
      if (sh.om)
        s += HUD.bubble(
          t,
          tNo + 0.2,
          'Oh well!',
          sh.om.head.x - 10,
          sh.om.head.y - 200,
          sh.om.head.x + 10,
          sh.om.head.y - 60,
          { size: 44, out: tTitle - 0.6 },
        );
      if (sh.cat && t > tNo)
        s += HUD.bubble(
          t,
          tNo + 0.3,
          'Mrrp?',
          sh.cat.head.x + 10,
          sh.cat.head.y - 70,
          sh.cat.head.x,
          sh.cat.head.y,
          { size: 36, out: tNo + 1.7 },
        );
      s += HUD.card(t, {
        a: tBags,
        x: 1320,
        y: 60,
        w: 560,
        title: 'One bag of dates',
        big: { text: '? kg', colour: HUD.C.brass, a: tHow },
        rows: [{ a: tBags + 0.6, size: 36, segs: [['every bag weighs the same', HUD.C.muted]] }],
      });
      s += HUD.banner(t, tTitle, 'Solving equations', { y: 860, x: 700 });
      void pop;
      return s;
    },
  });
})();
