// Scene 6, two common mistakes. First Omar adds only the labelled sides of the garden (28 m,
// not 36 m). Then a split: a 6 cm by 4 cm plot on squared paper gets a fence round its edge
// (perimeter, 20 cm) on the left and is tiled inside (area, 24 cm²) on the right.
(() => {
  const { ease, prog, clamp, pop } = K;
  const sd = D.gardenSides,
    GP = D.sum(sd),
    { L: RL, W: RW } = D.rect;
  const known = sd.map((v, i) => (D.missing.includes(i) ? null : v)).filter((v) => v !== null);
  // the order Omar adds them in the narration: bottom, left, top, right
  const omarOrder = [sd[0], sd[5], sd[4], sd[1]];
  if (D.sum(omarOrder) !== D.wrongSum || D.sum(known) !== D.wrongSum)
    throw new Error('wrong sum check');
  const OUT = '#0A1A30';
  const rectPts = [
    [0, 0],
    [RL, 0],
    [RL, RW],
    [0, RW],
  ];
  const rectSides = D.sides(rectPts);
  const panelCam = (cx) => W3.cam({ pos: [3, 12.5, -9.5], tgt: [3, 0, 2], fov: 40, cx, cy: 560 });

  function fence(C, upto, t) {
    // posts at every centimetre of the edge, rails between, built up to `upto` cm of the walk
    const items = [];
    const n = Math.floor(upto + 1e-6);
    for (let i = 0; i <= Math.min(n, 2 * (RL + RW) - 1); i++) {
      const p = W3.along(rectPts, i);
      const grow = ease.back(clamp((upto - i) / 0.6 + 0.3));
      items.push({
        ...C.box(
          p.x - 0.12,
          p.z - 0.12,
          p.x + 0.12,
          p.z + 0.12,
          1.1 * Math.min(1, grow),
          '#B9814B',
          0,
          { top: '#D8A46A' },
        ),
      });
    }
    let rails = '';
    if (upto > 0) {
      for (const h of [0.45, 0.85]) {
        const pts = W3.trailPts(rectPts, upto, h);
        rails +=
          C.line(
            pts,
            `stroke="${OUT}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"`,
          ) +
          C.line(
            pts,
            'stroke="#D8A46A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"',
          );
      }
    }
    return { items, rails };
  }
  function tiles(C, n, t, tA) {
    let s = '';
    for (let i = 0; i < n.count; i++) {
      const x = i % RL,
        z = RW - 1 - Math.floor(i / RL);
      const k = ease.out(clamp((t - tA - i * n.step) / 0.35));
      if (k <= 0) continue;
      const lift = (1 - k) * 1.2;
      s += C.box(
        x + 0.06,
        z + 0.06,
        x + 0.94,
        z + 0.94,
        0.12,
        i % 2 ? '#E3B77A' : '#D9A867',
        lift,
        { top: (x + z) % 2 ? '#EBC68E' : '#E0B57B', sw: 1.5 },
      ).svg;
    }
    return s;
  }

  Lesson.add({
    id: 's6',
    lines: [
      'Watch out for two mistakes.',
      'Omar found the perimeter of the garden like this.',
      'Ten, plus eight, plus six, plus four.',
      'He got twenty-eight metres.',
      'He only added the numbers he could see!',
      'He left out the two missing sides.',
      { text: 'Always walk all the way round, and count every side.', hold: 0.4 },
      { text: 'The second mistake is mixing up perimeter and area.', hold: 0.4 },
      'Here is a rectangle, six centimetres by four centimetres.',
      'The perimeter is the distance round the edge.',
      { text: 'Six plus four plus six plus four is twenty centimetres.', hold: 0.6 },
      'The area is the space inside.',
      { text: 'Count the squares.', hold: 2.6 },
      'There are twenty-four squares, so the area is twenty-four square centimetres.',
      'Perimeter is the fence.',
      { text: 'Area is the carpet.', hold: 0.6 },
    ],
    draw(t, S) {
      const tFound = S.said('Omar found'),
        tTerms = S.said('Ten, plus eight'),
        tGot = S.said('He got'),
        tSee = S.said('He only added'),
        tLeft = S.said('He left out'),
        tAlways = S.said('Always walk'),
        tSecond = S.said('The second mistake'),
        tRect = S.said('Here is a rectangle'),
        tEdge = S.said('The perimeter is the distance'),
        tSum = S.said('Six plus four'),
        tInside = S.said('The area is the space'),
        tCount = S.said('Count the squares'),
        tThere = S.said('There are twenty-four'),
        tFence = S.said('Perimeter is the fence'),
        tCarpet = S.said('Area is the carpet');
      const g = HUD.C;
      const kB = ease.io(prog(t, tSecond + 0.3, 0.8));
      let s = '';
      if (kB < 1) {
        // part one: the garden and Omar's sum
        const C = W3.cam({ pos: [5, 13.2, -8.2], tgt: [5, 0, 4.6], fov: 40, cx: 720, cy: 480 });
        s += Garden.base(C, t);
        const flash = t > tLeft ? 0.6 + 0.4 * Math.sin((t - tLeft) * 7) : 0;
        for (const i of D.missing)
          s += Garden.sideLine(
            C,
            i,
            t >= tAlways ? '#2FB57F' : '#E5484D',
            t > tLeft ? (t >= tAlways ? 1 : flash) : 0,
          );
        const b = Cast.blink(t, 3);
        let pose;
        if (t < tSee) pose = { ...Cast.pose('count'), face: 'proud', blink: b };
        else if (t < tAlways) pose = { ...Cast.pose('shrug'), face: 'oops', blink: b };
        else pose = { ...Cast.pose('thumbsUp'), face: 'happy', blink: b };
        const om = Critters.omar(C, -0.9, 1.0, pose, 2.8);
        s += W3.paint([...Garden.props(C, t), om]);
        const lab = (x, z, txt, tone) => {
          const p = C.P(x, 0, z);
          return HUD.pill(p.x, p.y, txt, 1, HUD.tones[tone]);
        };
        s +=
          lab(5, -0.95, `${sd[0]} m`) +
          lab(1.1, 4.6, `${sd[5]} m`) +
          lab(3, 9, `${sd[4]} m`) +
          lab(11.1, 2, `${sd[1]} m`);
        if (t > tLeft) {
          const ok = t >= tAlways;
          s +=
            lab(8.6, 4.75, ok ? `${sd[2]} m` : '?', ok ? 'green' : 'red') +
            lab(6.95, 6.9, ok ? `${sd[3]} m` : '?', ok ? 'green' : 'red');
        }
        s += HUD.bubble(
          t,
          tGot + 0.3,
          `${D.wrongSum} m!`,
          om.head.x + 160,
          om.head.y - 90,
          om.head.x + 30,
          om.head.y,
          { out: tSee, size: 52 },
        );
        const terms = omarOrder
          .map((v, i) => [i ? ` + ${v}` : `${v}`, g.white])
          .filter((_, i) => t >= tTerms + i * 0.75);
        const rows = [];
        if (terms.length)
          rows.push({
            a: tTerms,
            segs: [
              ...terms,
              ...(t >= tGot
                ? [
                    [' = ', g.muted],
                    [`${D.wrongSum} m`, g.dangerInk],
                  ]
                : []),
            ],
            strike: tLeft + 0.6,
          });
        rows.push({
          a: tAlways,
          segs: [
            ['Count every side: ', g.white],
            [`${GP} m`, g.successInk],
          ],
          size: 40,
          gap: 26,
        });
        s += HUD.card(t, { a: tFound, x: 1290, y: 40, w: 590, title: 'Omar’s answer', rows });
        if (kB > 0) s = `<g opacity="${(1 - kB).toFixed(3)}">${s}</g>`;
      }
      if (kB > 0) {
        // part two: the split, fence on the left and carpet on the right
        let p2 = '';
        const fenceD = clamp((t - tSum) / 3.2) * D.rectP;
        const per = [0, 1, 2, 3].map((i) => D.running(rectSides)[i] <= fenceD + 1e-6);
        for (const [cx, kind] of [
          [480, 'fence'],
          [1440, 'carpet'],
        ]) {
          const C = panelCam(cx);
          let q = `<g clip-path="url(#${kind})">${Desk.desk(C)}${Desk.paper(C)}`;
          q += C.quad(0, 0, RL, RW, 'fill="#E3F6EF" opacity="0.6"', 0.002);
          q += C.poly(
            rectPts.map(([x, z]) => [x, 0.003, z]),
            'fill="none" stroke="#0F2542" stroke-width="5" stroke-linejoin="round"',
          );
          if (kind === 'fence') {
            const f = fence(C, t > tEdge ? Math.max(0.0001, fenceD) : 0, t);
            const edgeK = ease.io(prog(t, tEdge, 0.8));
            if (edgeK > 0)
              q += C.line(
                W3.trailPts(rectPts, D.rectP * edgeK, 0.004),
                'stroke="#C9A35B" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"',
              );
            q += f.rails.length ? W3.paint(f.items) + f.rails : W3.paint(f.items);
          } else {
            // the count ends as "twenty-four squares" is said
            const cnt = Math.min(2.4, Math.max(0.8, S.said('twenty-four squares') - tCount));
            q += tiles(C, { count: D.rectA, step: cnt / D.rectA }, t, tCount);
            const n = Math.min(D.rectA, Math.floor(clamp((t - tCount) / cnt) * D.rectA + 1e-6));
            if (t > tCount) {
              const p = C.P(RL / 2, 0, RW + 1.1);
              q += HUD.pill(
                p.x,
                p.y,
                `${n} squares`,
                pop(t, tCount, 0.4) * (1 - prog(t, tThere + 1.6, 0.3)),
                { ...HUD.tones.dark, size: 40 },
              );
            }
          }
          const lab = (x, z, txt, a) => {
            const p = C.P(x, 0, z);
            return HUD.pill(p.x, p.y, txt, pop(t, a, 0.5), { size: 38 });
          };
          q +=
            lab(RL / 2, -0.9, `${RL} cm`, tRect + 0.4) +
            lab(RL + 1.1, RW / 2, `${RW} cm`, tRect + 1.0);
          q += '</g>';
          p2 += q;
        }
        p2 += `<defs><clipPath id="fence"><rect x="0" y="0" width="960" height="1080"/></clipPath><clipPath id="carpet"><rect x="960" y="0" width="960" height="1080"/></clipPath></defs>`;
        // the divider stops above the caption band
        p2 += `<rect x="956" y="0" width="8" height="950" fill="#0F2542"/>`;
        // headers and results
        p2 += HUD.pill(
          480,
          92,
          t >= tFence ? 'Perimeter: the fence' : 'Perimeter',
          pop(t, tSecond + 0.8, 0.5),
          { ...HUD.tones.brass, size: 48 },
        );
        p2 += HUD.pill(
          1440,
          92,
          t >= tCarpet ? 'Area: the carpet' : 'Area',
          pop(t, tSecond + 1.2, 0.5),
          { ...HUD.tones.sky, size: 48 },
        );
        const sumTxt = rectSides.filter((_, i) => per[i]).join(' + ');
        if (t > tSum && sumTxt)
          p2 += HUD.pill(
            480,
            215,
            sumTxt + (fenceD >= D.rectP - 1e-6 ? ` = ${D.rectP} cm` : ''),
            1,
            { ...HUD.tones.dark, size: 44 },
          );
        p2 += HUD.pill(1440, 215, `Area = ${D.rectA} cm²`, pop(t, tThere + 1.6, 0.5), {
          ...HUD.tones.dark,
          size: 44,
        });
        s += `<g opacity="${kB.toFixed(3)}">${p2}</g>`;
      }
      return s;
    },
  });
})();
