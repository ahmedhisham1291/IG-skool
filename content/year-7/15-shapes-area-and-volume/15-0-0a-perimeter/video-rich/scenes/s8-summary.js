// Scene 8, summary: the pitch at the end of the day, the five rules building on a card, Omar's
// last lap, the fence and the carpet, and a hint of the next lesson.
(() => {
  const { ease, prog, mix, clamp, pop } = K;
  const P = D.sum(D.pitchSides);
  const LAP = 6.5; // seconds for the summary lap

  Lesson.add({
    id: 's8',
    lines: [
      'Let’s sum up.',
      'Perimeter is the distance all the way round a shape.',
      { text: 'Walk round the edge and add every side.', hold: 1.0 },
      'Find any missing sides first.',
      'For a rectangle, add the length and the width, then double it.',
      'Always write the unit.',
      { text: 'And remember, perimeter is the fence, area is the carpet.', hold: 0.6 },
      'Next time, the coach asks Omar about the area of the pitch.',
      { text: 'Good luck, Omar!', hold: 1.2 },
    ],
    draw(t, S) {
      const tRows = [
        S.said('Perimeter is the distance'),
        S.said('Walk round the edge'),
        S.said('Find any missing'),
        S.said('For a rectangle'),
        S.said('Always write'),
        S.said('perimeter is the fence'),
      ];
      const tFence = S.said('perimeter is the fence'),
        tCarpet = S.said('area is the carpet'),
        tNext = S.said('Next time'),
        tLuck = S.said('Good luck');
      const d = clamp((t - tRows[1]) / LAP) * P;
      const moving = d > 0 && d < P;
      const pos = W3.along(D.pitch, Math.min(d, P - 1e-6));
      const kc = ease.io(prog(t, tNext - 0.3, 2.0));
      const C = W3.cam({
        pos: mix([25, 22, -66], [5.5, 3.4, -11.5], kc),
        tgt: mix([25, 7, 15], [0.8, 2.3, 0], kc),
        fov: 40,
        cx: mix([640], [520], kc)[0],
        cy: 540,
      });
      const b = Cast.blink(t, 3.1);
      let pose;
      if (moving)
        pose = Critters.travel(C, pos.x, pos.z, pos.dir, t, { prefer: pos.side === 1 ? 1 : -1 });
      else if (t < tNext)
        pose = { ...Cast.pose(d >= P ? 'celebrate' : 'wave'), face: 'happy', blink: b };
      else if (t < tLuck)
        pose = { ...Cast.pose('stand'), face: 'surprised', blink: b, headTilt: 6 };
      else pose = { ...Cast.pose('thumbsUp'), face: 'oops', blink: b };
      const om = Critters.omar(
        C,
        moving ? pos.x : -0.2,
        moving ? pos.z : -0.6,
        pose,
        mix([6.5], [4.6], kc)[0],
      );
      const tint = 0.5 * ease.io(prog(t, tCarpet, 0.8));
      let s =
        Sc.sky(C, t, { gold: true, sunX: 1500, sunY: 220 }) +
        Pitch.backdrop(C, t, 0.1) +
        Pitch.ground(C, { tint });
      s += Pitch.trail(C, d * (1 - prog(t, tFence - 0.2, 0.3)));
      const fk = ease.io(prog(t, tFence, 1.2));
      for (let i = 0; i < 4; i++) s += Pitch.sideLine(C, i, '#C9A35B', fk, 12);
      const bench = C.box(8, -15, 20, -13.6, 0.9, '#3498DB', 0, { top: '#5DADE2' });
      const bag = C.box(22, -13.5, 23.6, -12.5, 0.7, '#0F2542', 0, { top: '#24476F' });
      s += W3.paint([
        ...Pitch.standing(C, t),
        om,
        bench,
        bag,
        Pitch.ball(C, 24.5, -12.4),
        Pitch.ball(C, 6.2, -12.8),
      ]);
      s += `<rect width="1920" height="1080" fill="#E9A86A" opacity="0.08"/>`;
      if (t > tFence && kc < 0.5) {
        const p = C.P(25, 0, -3.5),
          q = C.P(25, 0, 15);
        s += HUD.pill(p.x, p.y, 'fence', pop(t, tFence + 0.3, 0.5) * (1 - kc * 2), HUD.tones.brass);
        s += HUD.pill(q.x, q.y, 'carpet', pop(t, tCarpet, 0.5) * (1 - kc * 2), HUD.tones.brass);
      }
      s += HUD.bubble(
        t,
        tNext + 2.2,
        'The area?!',
        om.head.x + 230,
        om.head.y - 60,
        om.head.x + 40,
        om.head.y + 10,
        { out: tLuck + 1.4, size: 56 },
      );
      // the summary card
      const g = HUD.C;
      const items = [
        'Perimeter: the distance all the way round',
        'Walk round the edge, add every side',
        'Find any missing sides first',
        'Rectangle: 2 × (length + width)',
        'Always write the unit',
        'Perimeter is the fence, area is the carpet',
      ];
      const out = 1 - ease.io(prog(t, tNext - 0.4, 0.6));
      if (out > 0) {
        let c = '';
        items.forEach((txt, i) => {
          const k = pop(t, tRows[i], 0.45);
          if (k <= 0) return;
          const y = 168 + i * 96;
          c += `<g transform="translate(1150,${y}) scale(${k.toFixed(3)})"><circle cx="0" cy="-12" r="11" fill="${g.brass}"/>${HUD.T(30, 0, txt, { anchor: 'start', size: 34, fill: '#fff', fam: 'Inter', weight: 500 })}</g>`;
        });
        const k = ease.out(prog(t, 0.3, 0.6));
        const shown = tRows.reduce((a, r, i) => a + ease.out(prog(t, r - 0.1, 0.4)), 0);
        s += `<g opacity="${(k * out).toFixed(3)}"><rect x="1106" y="46" width="776" height="${(110 + shown * 96).toFixed(1)}" rx="28" fill="${g.ink}" stroke="#1F3A5E" stroke-width="2"/>
          ${HUD.T(1140, 108, 'Perimeter: summary', { anchor: 'start', size: 46, fill: g.brass })}${c}</g>`;
      }
      return s;
    },
  });
})();
