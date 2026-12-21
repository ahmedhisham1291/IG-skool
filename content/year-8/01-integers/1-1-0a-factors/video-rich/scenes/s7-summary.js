// Scene 7, summary on the pitch at the end of the day: the five points on one sheet, then the
// tournament sorted: 24 players in 4 teams of 6.
(() => {
  const { ease, prog, mix } = K;
  const W = Work;
  const POINTS = [
    ['A factor divides a number exactly,', 'with no remainder.'],
    ['Factors come in pairs that multiply', 'to give the number.'],
    ['Test 1, 2, 3, … in order and', 'write down each pair.'],
    ['Stop when the left side meets', 'the right side.'],
    ['Never forget 1 and the number itself.', ''],
  ];

  Lesson.add({
    id: 's7',
    lines: [
      'To sum up.',
      'A factor of a number divides into it exactly, with no remainder.',
      'Factors come in pairs that multiply to give the number.',
      'Test one, two, three and so on, in order, and write down each pair.',
      'Stop when the left side meets the right side.',
      { text: 'And never forget one and the number itself.', hold: 0.6 },
      'Thursday, then. Twenty-four players, four teams of six.',
      { text: 'Five on the pitch and one rolling sub each. Nobody left out.', hold: 1.0 },
    ],
    draw(t, S) {
      const pt = [
          S.said('A factor of'),
          S.said('Factors come'),
          S.said('Test one'),
          S.said('Stop when'),
          S.said('And never'),
        ],
        tThu = S.said('Thursday'),
        tFour = S.said('four teams of six'),
        tNobody = S.said('Nobody left out');
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-1.2, 1.8, -8.2], [-0.9, 1.6, -7.2], k1),
        tgt: [-1.0, 1.15, 2],
        fov: 40,
        cx: 540,
        cy: 450,
      });
      const P = Pl.pitch(C, t, { gold: true, benchZ: 1.8, ball: false });
      const ballPose = { ...Cast.pose('holdItem'), props: { item: 'ball' } };
      const mPose =
        t > tThu
          ? { ...ballPose, face: 'proud', turn: 15 }
          : { ...Cast.pose('stand'), face: 'listening', turn: 15 };
      const hPose =
        t > tNobody
          ? { ...Cast.pose('thumbsUp'), face: 'happy', turn: 30 }
          : { ...Cast.pose('armsFolded'), face: 'listening', turn: 30 };
      const nPose =
        t > tNobody
          ? { ...Cast.pose('handsOnHips'), face: 'smug', turn: -30 }
          : { ...Cast.pose('stand'), face: 'listening', turn: -30 };
      let s =
        P.bg +
        W3.paint([
          ...P.items,
          Kids.at(C, 'hana', -2.7, 0.4, t, hPose),
          Kids.at(C, 'mohamed', -1.0, 0.0, t, mPose),
          Kids.at(C, 'nadeen', 0.7, 0.6, t, nPose),
        ]);
      s += `<rect width="1920" height="1080" fill="#E9A86A" opacity="0.08"/>`;
      // the summary sheet
      const out = ease.io(prog(t, tThu, 0.6));
      s += `<g opacity="${(1 - out).toFixed(3)}">${W.sheet(1100, 40, 760, 700, 1)}${W.head(1140, 100, '', 'Factors: in short', 1, { size: 44 })}<path d="M 1140 124 H 1500" stroke="${W.BRASS}" stroke-width="3"/>`;
      POINTS.forEach(([a, b], i) => {
        if (t < pt[i]) return;
        const k = W.fadeIn(t, pt[i], 0.5),
          y = 200 + i * 112;
        s += `<g opacity="${k.toFixed(3)}"><circle cx="1158" cy="${y - 12}" r="18" fill="none" stroke="${W.BRASS}" stroke-width="3"/>${HUD.T(1158, y - 1, String(i + 1), { size: 24, fill: W.BRASS_D })}${HUD.T(1196, y, a, { anchor: 'start', fam: 'Inter', weight: 500, size: 32, fill: W.INK })}${b ? HUD.T(1196, y + 42, b, { anchor: 'start', fam: 'Inter', weight: 500, size: 32, fill: W.INK }) : ''}</g>`;
      });
      s += '</g>';
      // the tournament sorted: 4 teams of 6
      if (out > 0) {
        s += W.sheet(1100, 40, 760, 600, out);
        s += W.head(1140, 100, 'Thursday', '24 players: 4 teams of 6', out, { size: 40 });
        W.grid(4, 6, 1480, 380, 74).forEach(([x, y, r], i) => {
          const a = tFour + i * 0.04;
          if (t > a)
            s += `<g opacity="${W.fadeIn(t, a, 0.3).toFixed(3)}">${W.token(x, y, 24, W.TEAM[r])}</g>`;
        });
        s += `<g opacity="${W.fadeIn(t, tNobody).toFixed(3)}">${HUD.T(1480, 600, '4 × 6 = 24, nobody left out', { size: 36, fill: W.GREEN_D })}</g>`;
      }
      return s;
    },
  });
})();
