// Scene 7, your turn: a park sprinkler waters a circle of radius 6 m. A real 5-second pause; then
// 6² = 36, 36π m², ≈ 113.1 m²; 6 × 2 is the slip (12π ≈ 37.7 m²). The cat finds out it is inside.
(() => {
  const { ease, prog, mix, clamp, pop } = K;
  const SP = D.sprinkler,
    R = SP.r;
  const CAT = [2.4, -1.6]; // inside the circle (about 2.9 m from the sprinkler)

  Lesson.add({
    id: 's7',
    lines: [
      'Your turn.',
      'In the park, a sprinkler turns round and round.',
      { text: 'Its water reaches six metres in every direction.', hold: 0.6 },
      'What area of grass does it water?',
      'Give your answer in terms of pi, and to one decimal place.',
      { text: 'Pause the video now, and work it out.', hold: 5.0 },
      'Ready?',
      'The radius is six metres.',
      'Six squared is thirty-six.',
      'So the area is thirty-six pi square metres.',
      {
        text: 'With the pi button, that is one hundred and thirteen point one square metres.',
        hold: 0.8,
      },
      {
        text: 'If you got thirty-seven point seven, you did six times two. Square it instead!',
        hold: 0.6,
      },
      { text: 'And the cat? It just found out it is inside the circle.', hold: 2.2 },
    ],
    draw(t, S) {
      const tTurn = S.said('a sprinkler turns'),
        tReach = S.said('Its water reaches'),
        tWhat = S.said('What area'),
        tGive = S.said('Give your answer'),
        tPause = S.said('Pause the video'),
        tRad = S.said('The radius is six'),
        tSq = S.said('Six squared'),
        tExact = S.said('So the area is'),
        tVal = S.said('With the pi button'),
        tSlip = S.said('If you got'),
        tCat = S.said('And the cat');
      const C = W3.cam({
        pos: mix([0, 9.5, -15.5], [0, 8.8, -13.8], ease.io(prog(t, 0, S.dur))),
        tgt: [0, 0, 1.2],
        fov: 42,
        cx: 640,
        cy: 520,
      });
      // the jet turns all the time; the wet circle is swept once after "turns round and round"
      const ang = -Math.PI / 2 + t * 1.25;
      const wet = clamp(((t - tTurn) * 1.25) / (2 * Math.PI));
      // at "And the cat", the jet swings round to the cat
      const catAng = Math.atan2(CAT[1], CAT[0]);
      const aim =
        t > tCat
          ? mix(
              [ang],
              [catAng + 2 * Math.PI * Math.ceil((ang - catAng) / (2 * Math.PI))],
              ease.io(prog(t, tCat, 1.2)),
            )[0]
          : ang;
      let s = Places.park(C, t) + Places.wetGrass(C, R, wet);
      // the radius, 6 m, from the sprinkler to the edge (towards the front right)
      const A = -0.5;
      const kR = ease.io(prog(t, tReach, 1.0));
      if (kR > 0) {
        const pts = [
          [0, 0.05, 0],
          [R * Math.cos(A) * kR, 0.05, R * Math.sin(A) * kR],
        ];
        s +=
          C.line(
            pts,
            'stroke="#C9A35B" stroke-width="22" stroke-linecap="round" opacity="0.35" filter="url(#glow)"',
          ) + C.line(pts, 'stroke="#C9A35B" stroke-width="9" stroke-linecap="round"');
      }
      const startled = t > tCat + 1.0;
      const jump = startled
        ? Math.max(0, Math.sin(Math.min(Math.PI, (t - tCat - 1.0) * 4))) * 0.5
        : 0;
      const cat = Places.cat(C, CAT[0], CAT[1], 0.85, t, {
        startled,
        open: startled,
        y: jump,
        happy: !startled && t < tWhat,
      });
      const b = Cast.blink(t, 3.2);
      let pose;
      if (t < tWhat) pose = { ...Cast.pose('wave'), face: 'happy', blink: b };
      else if (t < tRad) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tSlip) pose = { ...Cast.pose('stand'), face: 'listening', blink: b, turn: 20 };
      else if (t < tCat + 1.0) pose = { ...Cast.pose('point'), face: 'happy', blink: b, turn: 20 };
      else pose = { ...Cast.pose('celebrate'), face: 'laughing', blink: b };
      const om = Critters.omar(C, 7.0, -4.6, pose, 2.3);
      s += W3.paint([...Places.parkProps(C, t), Places.sprinkler(C, t, aim, R), cat, om]);
      const p = C.P(R * 0.55 * Math.cos(A) + 0.5, 0.05, R * 0.55 * Math.sin(A) - 0.6);
      s += HUD.pill(p.x, p.y, `${R} m`, pop(t, tReach + 0.6), { ...HUD.tones.brass, size: 44 });
      s += HUD.bubble(
        t,
        tCat + 1.1,
        'Mrrreow!',
        cat.head.x + 30,
        cat.head.y - 90,
        cat.head.x,
        cat.head.y,
        { size: 46 },
      );
      const g = HUD.C;
      const done = t >= tVal;
      s += HUD.card(t, {
        a: tWhat,
        x: 1320,
        y: 36,
        w: 560,
        title: 'Grass watered',
        big: {
          text: done ? `${SP.d1} m²` : '? m²',
          colour: done ? g.brass : g.white,
          a: done ? tVal : tWhat,
        },
        rows: [
          { a: tGive, size: 34, gap: 8, segs: [['in terms of π, and to 1 d.p.', g.muted]] },
          {
            a: tRad,
            size: 40,
            gap: 22,
            segs: [
              ['r = ', g.white],
              [`${R} m`, g.brass],
            ],
          },
          {
            a: tSq,
            size: 40,
            segs: [
              [`A = π × ${R}² = π × `, g.white],
              [`${SP.sq}`, g.brass],
            ],
          },
          {
            a: tExact,
            size: 40,
            segs: [
              ['= ', g.muted],
              [`${SP.exact} m²`, '#7CC4F2'],
            ],
          },
          {
            a: tVal,
            size: 40,
            segs: [
              ['≈ ', g.muted],
              [`${SP.d1} m²`, g.successInk],
            ],
            ring: tVal + 0.6,
            ringX: HUD.tw('≈ ', 40),
            ringW: HUD.tw(`${SP.d1} m²`, 40),
          },
          {
            a: tSlip,
            size: 34,
            gap: 24,
            segs: [[`✗  π × ${R} × 2 ≈ ${D.turnDouble} m²`, g.dangerInk]],
            strike: tSlip + 2.4,
          },
        ],
      });
      s += HUD.pauseCard(t, tPause, S.lines[5].end - tPause, 640, 260);
      return s;
    },
  });
})();
