// Scene 6, three common mistakes on Teta's feteer, each shown and corrected: the diameter used as
// the radius (π × 30² = 900π, four times too big), doubling in place of squaring (15 × 2 = 30, not
// 15 × 15 = 225), and the answer written without square units (706.9 cm, not cm²).
(() => {
  const { ease, prog, mix, pop } = K;
  const F = D.feteer,
    WD = D.wrongDiam;

  Lesson.add({
    id: 's6',
    lines: [
      'Watch out for three mistakes.',
      'Mistake one: Omar used thirty, the diameter, as the radius.',
      'Pi times thirty squared is nine hundred pi.',
      { text: 'That is four times too big. A feteer for the whole street!', hold: 1.0 },
      { text: 'Always halve the diameter first.', hold: 0.4 },
      'Mistake two: he wrote pi times fifteen times two.',
      'But squared does not mean times two. It means times itself.',
      {
        text: 'Fifteen squared is fifteen times fifteen: two hundred and twenty-five, not thirty.',
        hold: 0.8,
      },
      'Mistake three: he wrote seven hundred and six point nine centimetres.',
      { text: 'Area needs square units: square centimetres.', hold: 1.2 },
    ],
    draw(t, S) {
      const t1 = S.said('Mistake one'),
        tNine = S.said('Pi times thirty'),
        tFour = S.said('That is four times'),
        tHalve = S.said('Always halve'),
        t2 = S.said('Mistake two'),
        tNot = S.said('But squared'),
        tItself = S.said('It means times itself'),
        tSq = S.said('Fifteen squared is'),
        t3 = S.said('Mistake three'),
        tUnits = S.said('Area needs square');
      const { CX, CZ, R, TY } = Kitchen;
      const C = W3.cam({
        pos: mix([-18, 160, -104], [-16, 152, -112], ease.io(prog(t, 0, S.dur))),
        tgt: [-16, 82, 10],
        fov: 42,
        cx: 640,
        cy: 620,
      });
      const b = Cast.blink(t, 3.0);
      let pose;
      if (t < t1) pose = { ...Cast.pose('wave'), face: 'happy', blink: b };
      else if (t < tFour) pose = { ...Cast.pose('point'), face: 'happy', blink: b, turn: -20 };
      else if (t < tHalve) pose = { ...Cast.pose('shrug'), face: 'oops', blink: b };
      else if (t < tNot) pose = { ...Cast.pose('write'), face: 'thinking', blink: b };
      else if (t < t3) pose = { ...Cast.pose('think'), face: 'confused', blink: b };
      else if (t < tUnits) pose = { ...Cast.pose('stand'), face: 'happy', blink: b, turn: 20 };
      else pose = { ...Cast.pose('thumbsUp'), face: 'proud', blink: b };
      const Y = TY + 3;
      // mistake 1: the feteer of radius 30, four times the area, drawn as a red ghost under it
      const kG = ease.out(prog(t, tNine, 1.0)) * (1 - ease.io(prog(t, tHalve + 0.6, 0.5)));
      const r = R + (WD.r - R) * kG;
      const ghost =
        kG > 0
          ? Round.disc(
              C,
              CX,
              CZ,
              r,
              TY + 0.3,
              `fill="#E5484D" opacity="${(0.3 * kG).toFixed(2)}"`,
            ) +
            C.line(
              Round.arc(CX, CZ, r, TY + 0.35),
              `stroke="#C23B3B" stroke-width="6" stroke-dasharray="16 10" opacity="${kG.toFixed(2)}"`,
            )
          : '';
      let { s } = Kitchen.kitchenShot(t, C, pose, { under: ghost });
      if (kG > 0) {
        const gone = 1 - ease.io(prog(t, tHalve + 0.6, 0.4));
        const p = C.P(CX + r + 4, Y, CZ - r * 0.45);
        s += HUD.pill(p.x + 90, p.y, '4 × too big', pop(t, tFour) * gone, {
          ...HUD.tones.red,
          size: 40,
        });
        const q = C.P(CX + r * 0.5, Y, CZ + r * 0.75);
        s += HUD.pill(q.x, q.y, `r = ${F.d}?`, pop(t, tNine + 0.3) * gone, {
          ...HUD.tones.red,
          size: 38,
        });
      }
      // mistake 2: the square on the radius (15 × 15) next to a thin strip (15 × 2)
      const kS = ease.io(prog(t, tItself, 1.0)) * (1 - ease.io(prog(t, t3 + 0.4, 0.5)));
      if (kS > 0) {
        const x0 = CX + R + 8;
        s += C.quad(
          x0,
          -R / 2,
          x0 + R,
          -R / 2 + R * kS,
          `fill="#C9A35B" opacity="0.75" stroke="#8A6A24" stroke-width="4"`,
          TY + 0.4,
        );
        for (let i = 1; i < 5; i++) {
          const v = (R * i) / 5;
          if (v < R * kS)
            s += C.line(
              [
                [x0, TY + 0.5, -R / 2 + v],
                [x0 + R, TY + 0.5, -R / 2 + v],
              ],
              'stroke="#8A6A24" stroke-width="1.5" opacity="0.6"',
            );
          s += C.line(
            [
              [x0 + v, TY + 0.5, -R / 2],
              [x0 + v, TY + 0.5, -R / 2 + R * kS],
            ],
            'stroke="#8A6A24" stroke-width="1.5" opacity="0.6"',
          );
        }
        const sx = x0 + R + 7;
        s += C.quad(
          sx,
          -R / 2,
          sx + 2,
          -R / 2 + R * kS,
          `fill="#E5484D" stroke="#9E2B2B" stroke-width="3"`,
          TY + 0.4,
        );
        const out = 1 - ease.io(prog(t, t3 + 0.4, 0.4));
        const p = C.P(x0 + R / 2, TY, -R / 2 - 6),
          q = C.P(sx + 1, TY, R / 2 + 6);
        s += HUD.pill(p.x, p.y, `${F.r} × ${F.r} = ${F.sq}`, pop(t, tSq) * out, {
          ...HUD.tones.green,
          size: 34,
        });
        s += HUD.pill(q.x, q.y, `${F.r} × 2 = ${D.wrongDouble.sq}`, pop(t, tSq + 1.6) * out, {
          ...HUD.tones.red,
          size: 30,
        });
      }
      // mistake 3: the units, on the feteer itself
      {
        const p = C.P(CX, Y, CZ);
        const ok = t >= tUnits + 0.4;
        s += HUD.pill(
          p.x,
          p.y,
          ok ? `${F.d1} cm²` : `${F.d1} cm`,
          pop(t, ok ? tUnits + 0.4 : t3 + 1.0),
          { ...HUD.tones[ok ? 'green' : 'red'], size: 44 },
        );
      }
      const g = HUD.C;
      const X = (c) => ['✗  ', c],
        V = ['✓  ', g.successInk];
      s += HUD.card(t, {
        a: t1,
        x: 1320,
        y: 36,
        w: 560,
        title: 'Three mistakes',
        rows: [
          {
            a: tNine,
            size: 38,
            segs: [X(g.dangerInk), [`π × ${F.d}² = ${WD.exact}`, g.dangerInk]],
            strike: tHalve,
          },
          { a: tHalve, size: 38, segs: [V, [`r = ${F.d} ÷ 2 = ${F.r}`, g.successInk]] },
          {
            a: t2 + 1.2,
            size: 38,
            gap: 30,
            segs: [X(g.dangerInk), [`π × ${F.r} × 2`, g.dangerInk]],
            strike: tItself,
          },
          { a: tSq, size: 38, segs: [V, [`${F.r}² = ${F.r} × ${F.r} = ${F.sq}`, g.successInk]] },
          {
            a: t3 + 1.0,
            size: 38,
            gap: 30,
            segs: [X(g.dangerInk), [`${F.d1} cm`, g.dangerInk]],
            strike: tUnits,
          },
          { a: tUnits + 0.4, size: 38, segs: [V, [`${F.d1} cm²`, g.successInk]] },
        ],
      });
      return s;
    },
  });
})();
