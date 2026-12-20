// Part two of the cast test clip: the natural motion. The old stiff run next to the new run,
// a run round a corner toward and away from the camera, a pick-up-and-hold, a sit-down, and
// two kids who walk in and hold a card and a ball. Times are local to the part (0 to 13.6 s).
/* global Cast */
(() => {
  const DUR = 13.6;
  const f = (n) => n.toFixed(1);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const io = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const depth = (y) => 1 + ((y - 760) * 0.2) / 215; // scale on the yard floor at screen y
  const fig = (id, x, y, pose, s = depth(y)) => ({
    id,
    x,
    y,
    s,
    pose,
    svg: `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">${Cast.draw(id, pose)}</g>`,
  });
  const idle = (u, seed) => ({ ...Cast.pose('stand'), ...Cast.idle(u, seed) });

  // ----- the corner run: a smooth path on the floor, its length in each kid's own units ------
  const PTS = [
    [-150, 880],
    [560, 880],
    [860, 905],
    [1010, 985],
    [1110, 960],
    [1170, 800],
    [1215, 650],
  ];
  const path = (() => {
    const cr = (p0, p1, p2, p3, t) =>
      [0, 1].map(
        (i) =>
          0.5 *
          (2 * p1[i] +
            (-p0[i] + p2[i]) * t +
            (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t +
            (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t * t * t),
      );
    const P = [PTS[0], ...PTS, PTS.at(-1)],
      out = [];
    for (let i = 1; i < P.length - 2; i++)
      for (let j = 0; j < 40; j++) out.push(cr(P[i - 1], P[i], P[i + 1], P[i + 2], j / 40));
    out.push(PTS.at(-1));
    let L = 0,
      U = 0;
    return out.map((p, i) => {
      if (i) {
        const q = out[i - 1],
          d = Math.hypot(p[0] - q[0], p[1] - q[1]);
        L += d;
        U += d / depth((p[1] + q[1]) / 2);
      }
      return { x: p[0], y: p[1], L, U };
    });
  })();
  const along = (d) => {
    const i = Math.max(
      1,
      path.findIndex((p) => p.L >= d),
    );
    const a = path[i - 1],
      b = path[Math.min(i, path.length - 1)],
      k = clamp((d - a.L) / (b.L - a.L || 1));
    // facing: across the screen is 90, toward the camera 0, away 180
    const turn = (Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI;
    return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), U: lerp(a.U, b.U, k), turn };
  };

  function frame(u) {
    const Y = window.Yard;
    let s = Y.BG + Y.bench();
    const figs = [],
      labels = [],
      props = [];
    let chip = '';

    // 1. the old run and the new run, side by side
    if (u < 4.7) {
      chip = 'Old run (top) and new run (bottom)';
      const x = -150 + 590 * (u - 0.4);
      if (u > 0.4) {
        const sa = depth(640),
          sb = depth(1000);
        figs.push(
          fig('omar', x, 640, {
            ...Cast.classic.run(2 * Math.PI * 2.4 * u),
            turn: 90,
            face: 'happy',
          }),
        );
        const ph = (2 * Math.PI * (x + 150)) / sb / Cast.stride('omar', 'run');
        figs.push(fig('omar', x, 1000, { ...Cast.run(ph), face: 'happy' }));
        labels.push(
          [x, 640 - 280 * sa, 'before', '#8C99AB'],
          [x, 1000 - 290 * sb, 'now', '#C9A35B'],
        );
      }
    } else {
      chip = 'Walk · run round a corner · pick up · sit down · hold';
      // 2. Noha runs round the corner, toward the camera, then away from it
      const t0 = 5.0,
        total = path.at(-1).L;
      const d = clamp((u - t0) * 560, 0, total);
      if (u > t0) {
        const P = along(d);
        const ph = (2 * Math.PI * P.U) / Cast.stride('noha', 'run');
        let pose = { ...Cast.run(ph), turn: P.turn, face: 'laughing' };
        if (d >= total) {
          const st = clamp((u - t0 - total / 560) / 0.6);
          pose = Cast.mix(
            'noha',
            { ...pose, turn: 170 },
            { ...Cast.pose('wave'), turn: 0, face: 'happy' },
            io(st),
          );
        }
        figs.push(fig('noha', P.x, P.y, pose));
        labels.push([P.x, P.y - 270 * depth(P.y), 'Noha', '#FF7A5C']);
      }
      // 3. Eslam walks in, picks up a box, holds it and turns to the camera
      const E = Cast.track('eslam', u, {
        kind: 'walk',
        t0: 5.2,
        x0: 2060,
        x1: 1580,
        speed: 230 * depth(800),
        scale: depth(800),
      });
      const es = depth(800),
        B = Cast.get('eslam').body,
        chest = -(B.foot + B.shin + B.thigh + B.torso * 0.45);
      const box = [(1580 - 1505) / es, -21];
      const p0 = 5.2 + 480 / (230 * es) + 0.7;
      let ep = E.pose,
        boxOnFloor = true;
      if (u >= p0) {
        const down = clamp((u - p0) / 0.6),
          up = clamp((u - p0 - 0.8) / 0.6),
          turn = clamp((u - p0 - 1.6) / 0.5);
        if (up <= 0)
          ep = {
            ...Cast.pose('stand'),
            turn: -90,
            squat: 0.85 * io(down),
            lean: 30 * io(down),
            reach: { L: [box[0], box[1], -22], R: [box[0], box[1], 22] },
            face: 'thinking',
          };
        else {
          boxOnFloor = false;
          const k = io(up);
          ep = {
            ...Cast.pose('stand'),
            turn: lerp(-90, -25, io(turn)),
            squat: 0.85 * (1 - k),
            lean: 30 * (1 - k),
            hold: { item: 'box', fwd: lerp(box[0], 34, k), up: lerp(box[1], chest, k), size: 1.15 },
            face: up >= 1 ? 'proud' : 'determined',
          };
        }
      }
      if (boxOnFloor)
        props.push({
          y: 790,
          svg: `<g transform="translate(1505 ${f(800 - 21 * es)}) scale(${f(es)})">${window.CastProps.held({ item: 'box', x: 0, y: 0 })}</g>`,
        });
      figs.push(fig('eslam', E.x, 800, ep));
      labels.push([E.x, 800 - 285 * es, 'Eslam', '#D9443A']);
      // 4. Hana walks to a chair, turns and sits down
      const hs = depth(790),
        H = Cast.track('hana', u, {
          kind: 'walk',
          t0: 5.6,
          x0: -130,
          x1: 420,
          speed: 230 * hs,
          scale: hs,
        });
      const sit0 = 5.6 + 550 / (230 * hs) + 0.75;
      let hp = H.pose;
      if (u >= sit0) {
        const st = clamp((u - sit0) / 1.1);
        const down = { ...Cast.pose('stand'), turn: 0, squat: 0.5, face: 'happy' },
          sit = { ...Cast.pose('sit', { face: 'happy' }), ...Cast.idle(u, 2), bob: 0 };
        hp =
          st < 0.35
            ? Cast.mix(
                'hana',
                { ...Cast.pose('stand'), turn: 90 },
                { ...Cast.pose('stand'), turn: 0 },
                io(st / 0.35),
              )
            : st < 0.7
              ? Cast.mix('hana', { ...Cast.pose('stand'), turn: 0 }, down, io((st - 0.35) / 0.35))
              : Cast.mix('hana', down, sit, io((st - 0.7) / 0.3));
      }
      props.push({
        y: 789,
        svg: `<g transform="translate(420 790) scale(${f(hs)})">${Cast.chair('hana', 0)}</g>`,
      });
      figs.push(fig('hana', H.x, 790, hp));
      labels.push([H.x, 790 - 270 * hs, 'Hana', '#6CC5A0']);
      // 5. Hadeer and Yassin walk in at the back: a card and a ball
      for (const [id, x0, x1, t0b, hold] of [
        ['hadeer', -130, 660, 5.4, { card: '3.5', face: 'proud' }],
        ['yassin', 2060, 950, 5.0, { hold: { item: 'ball', size: 1.3 }, face: 'excited' }],
      ]) {
        const ks = depth(700),
          K = Cast.track(id, u, {
            kind: 'walk',
            t0: t0b,
            x0,
            x1,
            speed: 230 * ks,
            scale: ks,
            end: { turn: 0 },
          });
        let p = K.pose;
        const at = t0b + Math.abs(x1 - x0) / (230 * ks) + 0.8;
        if (u >= at)
          p = Cast.mix(id, p, { ...idle(u, 3), ...hold, turn: 0 }, io(clamp((u - at) / 0.4)));
        figs.push(fig(id, K.x, 700, p));
        labels.push([K.x, 700 - 285 * ks, Cast.get(id).name, Cast.get(id).signature]);
      }
    }
    const all = [...figs, ...props].sort((a, b) => a.y - b.y);
    for (const g of all) s += g.svg;
    for (const [x, y, text, c] of labels) {
      const w = text.length * 13.6 + 52;
      s += `<g transform="translate(${f(x)} ${f(y)})"><rect x="${f(-w / 2)}" y="-19" width="${f(w)}" height="38" rx="19" fill="#FFFFFF" stroke="${Y.INK}" stroke-width="2.5"/><circle cx="${f(-w / 2 + 20)}" cy="0" r="8" fill="${c}" stroke="${Y.INK}" stroke-width="2"/><text x="${f(-w / 2 + 35)}" y="8" font-family="Jost" font-weight="600" font-size="24" fill="${Y.INK}">${text}</text></g>`;
    }
    if (chip && u < 11.2) {
      const w = chip.length * 13.2 + 60;
      s += `<g transform="translate(40 40)"><rect width="${f(w)}" height="56" rx="28" fill="${Y.INK}"/><text x="30" y="37" font-family="Jost" font-weight="600" font-size="28" fill="#FFFFFF">${chip}</text></g>`;
    }
    const tt = clamp((u - 11.4) / 0.5);
    if (tt > 0)
      s += `<g opacity="${f(tt)}" transform="translate(960 150)"><rect x="-330" y="-56" width="660" height="112" rx="28" fill="${Y.INK}"/><text x="0" y="22" text-anchor="middle" font-family="Jost" font-weight="600" font-size="64" fill="#FFFFFF">IG Skool cast</text><path d="M -250 40 H 250" stroke="#C9A35B" stroke-width="3" stroke-linecap="round"/></g>`;
    const fade = Math.max(1 - u / 0.4, (u - (DUR - 0.5)) / 0.5, 0);
    if (fade > 0)
      s += `<rect width="${Y.W}" height="${Y.H}" fill="${Y.INK}" opacity="${f(Math.min(1, fade))}"/>`;
    return s;
  }

  window.Yard2 = { frame, dur: DUR };
})();
