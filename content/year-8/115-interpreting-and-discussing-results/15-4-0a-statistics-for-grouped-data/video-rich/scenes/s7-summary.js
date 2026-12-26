// Scene 7, summary: modal class, median class, range and mean of grouped data in four tiles; then
// the new route (8 to 6.9 minutes, about one minute less late), and the payoff at the bus stop.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const { J } = Tb;
  const { bus: B, route: R } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const at = [
          S.said('One: the modal'),
          S.said('Two: the median'),
          S.said('Three: for the'),
          S.said('Four: for the'),
        ],
        tNew = S.said('And the new route'),
        tEight = S.said('from eight minutes'),
        tDown = S.said('down to six point nine'),
        tAvg = S.said('On average, the bus'),
        tMo = S.said('Mohamed says'),
        tNa = S.said('Nadeen starts'),
        tFor = S.said('This one is for');
      const SW = tMo - 0.35;
      let s = Board.board(t, {
        label: t < tNew ? 'Summary: grouped data' : 'Old route and new route',
      });
      const kp = 1 - W.fadeIn(t, tNew - 0.2, 0.5);
      if (kp > 0) {
        let a = '';
        const tiles = [
          ['Modal class', ['the class with the', 'greatest frequency']],
          ['Median', ['in the class that holds', 'the middle value']],
          ['Range (estimate)', ['highest possible value', '− lowest possible value']],
          ['Mean (estimate)', ['total of midpoint × frequency', '÷ total frequency']],
        ];
        tiles.forEach(([name, lines], i) => {
          const k = W.fadeIn(t, at[i], 0.5);
          if (k <= 0) return;
          const x = 80 + (i % 2) * 890,
            y = 120 + Math.floor(i / 2) * 402,
            on = t < (at[i + 1] ?? tNew);
          let c = `<rect x="${x}" y="${y}" width="870" height="380" rx="28" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS : W.LINE}" stroke-width="3"/>`;
          c += HUD.T(x + 44, y + 100, `${i + 1}  ${name}`, {
            anchor: 'start',
            size: 68,
            fill: i < 2 ? W.SKY_D : W.BRASS_D,
          });
          lines.forEach(
            (l, j) =>
              (c += HUD.T(x + 44, y + 210 + j * 74, l, { anchor: 'start', size: 54, fill: W.INK })),
          );
          a += `<g opacity="${k.toFixed(3)}">${c}</g>`;
        });
        s += `<g opacity="${kp.toFixed(3)}">${a}</g>`;
      }
      const kf = W.fadeIn(t, tNew, 0.5);
      if (kf > 0 && t < SW + 0.7) {
        let a = HUD.T(960, 170, 'Estimated mean delay', { size: 60, fill: W.INK });
        const u = 130,
          x0 = 520;
        [
          [360, 'Old route', B.mean, tEight, W.SKY_D],
          [580, 'New route', R.mean, tDown, W.GREEN_D],
        ].forEach(([y, name, v, a0, col]) => {
          a += HUD.T(470, y + 20, name, { anchor: 'end', size: 60, fill: W.INK });
          const g = K.ease.io(K.prog(t, a0, 0.7));
          a += `<rect x="${x0}" y="${y - 65}" width="${(v * u * g).toFixed(1)}" height="130" rx="10" fill="${col}"/>`;
          a += ink(t, a0 + 0.5, x0 + v * u + 28, y + 22, `${v} min`, J(64, col));
        });
        a += ink(t, tAvg, 960, 820, 'On average, about 1 minute less late', {
          anchor: 'middle',
          ...J(66, W.GREEN_D),
        });
        s += `<g opacity="${kf.toFixed(3)}">${a}</g>`;
        s += Board.kid(t, 'hana', P('thumbsUp', 'happy', 20), { x: 180, h: 260, a: tAvg, out: SW });
      }
      // the payoff, at the bus stop: the bus pulls in
      const kb = Board.fi(t, SW, 0.6);
      if (kb <= 0) return s;
      const C = W3.cam({ pos: [0, 1.35, -4.1], tgt: [0, 1.62, 3], fov: 50, cx: 960, cy: 560 });
      const go = K.ease.out(K.prog(t, SW, 3.2));
      const St7 = Pl.street(C, t, { busX: 9 - 12.6 * go, signX: 3.3 });
      const poses = {
        hana: by(t, [
          [0, P('stand', 'happy', 20)],
          [tFor, P('stand', 'laughing', 20)],
        ]),
        mohamed: by(t, [
          [0, P('shrug', 'smug', 0)],
          [tNa, P('stand', 'listening', 35)],
          [tFor + 0.4, P('oops', 'oops', 20)],
        ]),
        nadeen: by(t, [
          [0, H('clipboard', 'listening', -25)],
          [tNa, H('clipboard', 'determined', -35)],
          [tFor, H('clipboard', 'smug', -30)],
        ]),
      };
      const spot = { hana: [-1.75, 0.45], mohamed: [0, 0.1], nadeen: [1.75, 0.45] };
      const kids = Kids.ids.map((id) => Kids.at(C, id, spot[id][0], spot[id][1], t, poses[id]));
      let a = St7.bg + W3.paint([...St7.items, ...kids]);
      a += HUD.timedPill(t, 960, 130, 'One more minute of sleep', tMo + 0.6, {
        tone: 'plain',
        size: 54,
        out: tNa - 0.1,
      });
      a += HUD.timedPill(t, 960, 130, 'New log: Mohamed', tNa + 0.5, { tone: 'dark', size: 54 });
      return s + `<g opacity="${kb.toFixed(3)}">${a}</g>`;
    },
  });
})();
