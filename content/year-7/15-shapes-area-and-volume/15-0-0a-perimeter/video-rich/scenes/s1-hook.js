// Scene 1, the hook: Omar runs once round the 50 m by 30 m pitch. How far did he run?
(() => {
  const { ease, prog, mix, clamp, pop } = K;
  const [L, W] = [D.pitchSides[0], D.pitchSides[1]];
  const RUN = [3.4, 2.4, 3.4, 2.4]; // seconds to run each side
  const close = { pos: [5.2, 3.0, -10.5], tgt: [0.6, 2.3, 0] };
  const wide = { pos: [25, 15, -38], tgt: [25, 2.4, 14] };
  const end = { pos: [6.8, 3.2, -11.5], tgt: [1.6, 2.2, 0] };

  Lesson.add({
    id: 's1',
    lead: 0.8,
    lines: [
      'This is Omar.',
      'He plays football for his school team in Giza.',
      'At training, the coach blows his whistle.',
      { text: 'Everyone, run once all the way round the pitch!', hold: 0.4 },
      { text: 'The pitch is fifty metres long.', hold: 0.6 },
      'It is thirty metres wide.',
      'Omar starts at the corner flag, and off he goes.',
      { text: 'Along the bottom.', hold: 1.8 },
      { text: 'Up the side.', hold: 0.7 },
      { text: 'Along the top.', hold: 1.8 },
      { text: 'And back down to the flag.', hold: 0.3 },
      { text: 'Phew!', hold: 0.8 },
      { text: 'How far did he run?', hold: 0.6 },
      'Today we learn the word for this distance.',
      { text: 'Perimeter.', hold: 1.0 },
    ],
    draw(t, S) {
      const tRun = ['Along the bottom', 'Up the side', 'Along the top', 'And back down'].map((p) =>
        S.said(p),
      );
      const tWhistle = S.said('blows his whistle'),
        tWide = S.said('The pitch is'),
        tPhew = S.said('Phew'),
        tHow = S.said('How far'),
        tTitle = S.said('Perimeter.');
      // how far he has run
      let run = 0,
        side = 0,
        moving = false;
      for (let i = 0; i < 4; i++) {
        // a side takes RUN seconds, or less when the voice moves on sooner
        const next = i < 3 ? tRun[i + 1] : tPhew;
        const k = clamp((t - tRun[i]) / Math.min(RUN[i], (next - tRun[i]) * 0.9));
        if (k > 0) side = i;
        if (k > 0 && k < 1) moving = true;
        run += D.pitchSides[i] * k;
      }
      const pos = W3.along(D.pitch, Math.min(run, L * 2 + W * 2 - 1e-6));
      const done = run >= 2 * (L + W) - 1e-6;
      // camera: close on Omar, wide for the run (following him a little), close again at "Phew"
      const follow = {
        pos: [wide.pos[0] + 0.12 * (pos.x - 25), wide.pos[1], wide.pos[2] + 0.1 * (pos.z - 15)],
        tgt: mix(wide.tgt, [pos.x, 1, pos.z], 0.12),
      };
      const k1 = ease.io(prog(t, tWide - 0.3, 2.6)),
        k2 = ease.io(prog(t, tPhew - 0.6, 1.8));
      let cp = mix(close.pos, follow.pos, k1),
        ct = mix(close.tgt, follow.tgt, k1);
      cp = mix(cp, end.pos, k2);
      ct = mix(ct, end.tgt, k2);
      const C = W3.cam({ pos: cp, tgt: ct });

      // Omar
      const b = Cast.blink(t, 3.1, 0.7);
      let pose;
      if (moving && !done)
        pose = Critters.travel(C, pos.x, pos.z, pos.dir, t, {
          prefer: side === 1 ? 1 : -1,
          face: run > 100 ? 'tired' : 'happy',
        });
      else if (t < tWhistle) pose = { ...Cast.pose('wave'), face: 'happy', blink: b };
      else if (t < tWhistle + 2.6)
        pose = { ...Cast.pose('stand'), face: 'surprised', blink: b, headTilt: -6 };
      else if (t < tRun[0]) pose = { ...Cast.pose('thumbsUp'), face: 'happy', blink: b };
      else if (t < tHow)
        pose = {
          ...Cast.pose('outOfBreath'),
          face: 'tired',
          open: 0.5 + 0.5 * Math.sin(t * 13),
          bob: 3 * Math.sin(t * 13),
        };
      else if (t < tTitle) pose = { ...Cast.pose('shrug'), face: 'confused', blink: b };
      else pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      const om = Critters.omar(
        C,
        done ? 0.4 : pos.x,
        done ? -0.4 : pos.z,
        pose,
        4.2 + 1.4 * k1 * (1 - k2),
      );

      const cheer = moving ? 1 : 0.15;
      let s =
        Sc.sky(C, t) +
        Pitch.backdrop(C, t, cheer) +
        Pitch.ground(C) +
        Pitch.trail(C, run) +
        Pitch.sideLine(
          C,
          0,
          '#FFFFFF',
          ease.io(prog(t, S.said('fifty metres'), 1.0)) * (1 - prog(t, tRun[0], 0.3)),
          8,
        ) +
        Pitch.sideLine(
          C,
          1,
          '#FFFFFF',
          ease.io(prog(t, S.said('thirty metres'), 1.0)) * (1 - prog(t, tRun[0], 0.3)),
          8,
        ) +
        W3.paint([...Pitch.standing(C, t), om]);

      // side labels while the camera is wide
      const lOut = 1 - ease.io(prog(t, tPhew - 0.6, 0.5));
      const lab = (x, z, txt, a) => {
        const p = C.P(x, 0, z);
        return HUD.pill(p.x, p.y, txt, pop(t, a, 0.5) * lOut);
      };
      s +=
        lab(25, -4.2, `${L} m`, S.said('fifty metres')) +
        lab(L + 5.5, 15, `${W} m`, S.said('thirty metres'));

      // the whistle, from the coach off-screen
      s += HUD.bubble(t, tWhistle + 0.3, 'Phweeet!', 330, 300, -60, 380, {
        out: tWhistle + 2.4,
        size: 60,
      });
      s += HUD.bubble(
        t,
        tPhew,
        'Phew!',
        om.head.x + 250,
        om.head.y - 60,
        om.head.x + 60,
        om.head.y + 10,
        { out: tHow - 0.2, size: 56 },
      );
      // the question
      s += HUD.card(t, {
        a: tHow,
        x: 1300,
        y: 50,
        w: 560,
        title: 'Distance run',
        big: { text: '? m', colour: HUD.C.brass, a: tHow },
      });
      s += HUD.banner(t, tTitle, 'Perimeter', { size: 84, y: 150, x: 640 });
      return s;
    },
  });
})();
