// Scene 2, a quick reminder on the drained fountain: radius, diameter, circumference and π.
(() => {
  const { ease, prog, mix, pop } = K;
  const R = D.fountain.r;
  const Y = 0.62; // the lines are drawn just above the rim
  const A = -0.38; // direction of the radius (towards the front right)

  Lesson.add({
    id: 's2',
    lines: [
      'Quick reminder.',
      { text: 'The radius, r, goes from the centre to the edge.', hold: 0.4 },
      { text: 'The diameter goes right across. It is two radii.', hold: 0.4 },
      'The distance round the edge is the circumference.',
      { text: 'It is pi times the diameter, or two pi r.', hold: 0.4 },
      { text: 'And pi is about three point one four.', hold: 1.0 },
    ],
    draw(t, S) {
      const tR = S.said('The radius'),
        tD = S.said('The diameter'),
        tC = S.said('The distance round'),
        tPi = S.said('It is pi times'),
        tVal = S.said('And pi is about');
      const C = W3.cam({
        pos: mix([0.0, 7.0, -10.2], [0.0, 7.8, -9.0], ease.io(prog(t, 0, S.dur))),
        tgt: [0.2, 0, 0.6],
        fov: 42,
        cx: 680,
        cy: 520,
      });
      let s = Places.club(C, t);
      const font = Round.fountain(C, R, { t, water: 0, spray: 0, tiles: 0 });
      const b = Cast.blink(t, 3.3);
      const pose =
        t < tR
          ? { ...Cast.pose('wave'), face: 'happy', blink: b }
          : t < tVal
            ? { ...Cast.pose('point'), face: 'listening', blink: b, turn: 20 }
            : { ...Cast.pose('thumbsUp'), face: 'happy', blink: b };
      const om = Critters.omar(C, -3.2, -3.4, pose, 1.6);
      s += W3.paint([...Places.clubProps(C, t), font, om]);
      // the radius (brass), the diameter (sky), the circumference traced round (brass)
      const glowLine = (pts, col, w) =>
        C.line(
          pts,
          `stroke="${col}" stroke-width="${w * 2.4}" stroke-linecap="round" opacity="0.35" filter="url(#glow)"`,
        ) + C.line(pts, `stroke="${col}" stroke-width="${w}" stroke-linecap="round"`);
      const kR = ease.io(prog(t, tR + 0.6, 1.0));
      if (kR > 0)
        s += glowLine(
          [
            [0, Y, 0],
            [R * Math.cos(A) * kR, Y, R * Math.sin(A) * kR],
          ],
          '#C9A35B',
          9,
        );
      const kD = ease.io(prog(t, tD + 0.4, 1.2));
      const DA = 0.55; // the diameter runs from the back right to the front left, through the centre
      if (kD > 0)
        s += glowLine(
          [
            [R * Math.cos(DA), Y + 0.02, R * Math.sin(DA)],
            [R * Math.cos(DA) * (1 - 2 * kD), Y + 0.02, R * Math.sin(DA) * (1 - 2 * kD)],
          ],
          '#3498DB',
          9,
        );
      const kC = ease.io(prog(t, tC + 0.3, 2.4));
      if (kC > 0)
        s += glowLine(Round.arc(0, 0, R + 0.16, Y, A, A + 2 * Math.PI * kC, 90), '#C9A35B', 7);
      const centre = C.P(0, Y, 0);
      if (t > tR)
        s += `<circle cx="${centre.x.toFixed(1)}" cy="${centre.y.toFixed(1)}" r="9" fill="#0F2542" stroke="#fff" stroke-width="3"/>`;
      const lab = (x, z, txt, a, o) => {
        const p = C.P(x, Y, z);
        return HUD.timedPill(t, p.x, p.y, txt, a, o);
      };
      s += lab(R * 0.55 * Math.cos(A) + 0.2, R * 0.55 * Math.sin(A) - 0.55, 'r', tR + 1.2, {
        tone: 'brass',
        size: 50,
      });
      s += lab(-1.9 * Math.cos(0.55) - 0.3, -1.9 * Math.sin(0.55) + 0.5, 'd = 2r', tD + 1.4, {
        tone: 'sky',
        size: 44,
      });
      const g = HUD.C;
      s += HUD.card(t, {
        a: tR,
        x: 1310,
        y: 50,
        w: 570,
        title: 'Quick reminder',
        rows: [
          {
            a: tR + 0.5,
            segs: [
              ['radius ', g.muted],
              ['r', g.brass],
            ],
          },
          {
            a: tD + 0.8,
            segs: [
              ['diameter ', g.muted],
              ['d = 2r', '#7CC4F2'],
            ],
          },
          { a: tC + 1.0, segs: [['circumference', g.muted]] },
          { a: tPi + 0.2, segs: [['C = πd = 2πr', g.brass]] },
          { a: tVal + 0.4, gap: 26, segs: [['π ≈ 3.14', g.white]] },
        ],
      });
      return s;
    },
  });
})();
