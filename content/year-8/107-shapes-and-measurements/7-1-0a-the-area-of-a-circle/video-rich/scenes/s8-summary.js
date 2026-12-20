// Scene 8, summary at Teta's table: the six rules build on a card, then Omar finally gets his
// slice of feteer.
(() => {
  const { ease, prog, mix, pop } = K;
  const N = 8;

  Lesson.add({
    id: 's8',
    lines: [
      'Let’s sum up.',
      'The area of a circle is pi, times the radius, times the radius.',
      { text: 'A equals pi r squared.', hold: 0.4 },
      'Thin slices make a rectangle, pi r wide and r tall.',
      'If you are given the diameter, halve it first.',
      'Squared means times itself, not times two.',
      'Give the answer in terms of pi, or round it.',
      { text: 'And always write square units.', hold: 0.6 },
      { text: 'And now, Omar can finally have his slice of feteer.', hold: 2.2 },
    ],
    draw(t, S) {
      const tRows = [
        S.said('The area of a circle'),
        S.said('Thin slices'),
        S.said('If you are given'),
        S.said('Squared means'),
        S.said('Give the answer'),
        S.said('And always write'),
      ];
      const tSlice = S.said('And now, Omar');
      const { CX, CZ, R, TY } = Kitchen;
      const C = W3.cam({
        pos: mix([-20, 165, -118], [-22, 160, -104], ease.io(prog(t, 0, S.dur))),
        tgt: [-20, 82, 10],
        fov: 42,
        cx: 600,
        cy: 620,
      });
      const b = Cast.blink(t, 3.1);
      const fly = ease.io(prog(t, tSlice + 0.6, 1.6));
      let pose;
      if (t < tRows[0]) pose = { ...Cast.pose('wave'), face: 'happy', blink: b };
      else if (t < tSlice) pose = { ...Cast.pose('stand'), face: 'listening', blink: b, turn: 20 };
      else if (fly < 1) pose = { ...Cast.pose('celebrate'), face: 'surprised', blink: b };
      else
        pose = {
          ...Cast.pose('celebrate'),
          face: 'laughing',
          blink: b,
          mouth: t % 0.5 < 0.25 ? 'O' : 'M',
        };
      let { s, om } = Kitchen.kitchenShot(t, C, pose, { feteer: false });
      // the feteer cut in 8; slice 2 lifts off and flies to Omar
      s += Round.feteer(C, {
        n: N,
        cx: CX,
        cz: CZ,
        y: TY + 0.6,
        R,
        skip: (j) => j === 2 && t > tSlice + 0.6,
      });
      if (t > tSlice + 0.6 && fly < 1) {
        const home = 2.5 * ((2 * Math.PI) / N);
        const x = mix([CX], [-60], fly)[0],
          z = mix([CZ], [52], fly)[0],
          y = TY + 2.2 + Math.sin(Math.PI * fly) * 40 + fly * 20;
        const w = Round.wedge(
          C,
          x,
          z,
          y,
          home + fly * 2,
          -Math.PI / N,
          Math.PI / N,
          R * (1 - 0.4 * fly),
          { lift: 8, table: TY + 0.1 },
        );
        s += w.low + w.top;
      }
      s += HUD.bubble(
        t,
        tSlice + 2.4,
        'Yum!',
        om.head.x + 330,
        om.head.y + 100,
        om.head.x + 215,
        om.head.y + 170,
        { size: 52 },
      );
      // the summary card
      const g = HUD.C;
      const items = [
        'A = πr²: π × radius × radius',
        'Slices make a rectangle: πr × r',
        'Given the diameter? Halve it first',
        'r² means r × r, not r × 2',
        'Answer in terms of π, or round it',
        'Square units: cm², m²',
      ];
      let c = '';
      items.forEach((txt, i) => {
        const k = pop(t, tRows[i], 0.45);
        if (k <= 0) return;
        const y = 170 + i * 92;
        c += `<g transform="translate(1176,${y}) scale(${k.toFixed(3)})"><circle cx="0" cy="-12" r="11" fill="${g.brass}"/>${HUD.T(30, 0, txt, { anchor: 'start', size: 34, fill: '#fff', fam: 'Inter', weight: 500 })}</g>`;
      });
      const k = ease.out(prog(t, 0.3, 0.6));
      const shown = tRows.reduce((a, r) => a + ease.out(prog(t, r - 0.1, 0.4)), 0);
      s += `<g opacity="${k.toFixed(3)}"><rect x="1136" y="46" width="748" height="${(110 + shown * 92).toFixed(1)}" rx="28" fill="${g.ink}" stroke="#1F3A5E" stroke-width="2"/>
        ${HUD.T(1170, 108, 'Area of a circle: summary', { anchor: 'start', size: 46, fill: g.brass })}${c}</g>`;
      return s;
    },
  });
})();
