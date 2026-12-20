// Scene 3, the idea and why: Teta's round feteer, radius r. A = πr². Cut into 16 slices, crusts
// coloured gold and blue in turn, laid in a row pointing up and down: almost a rectangle, r tall
// and half the circumference (πr) wide, so the area is πr × r = πr². Thinner slices: closer still.
(() => {
  const { ease, prog, mix, clamp, pop } = K;
  const TY = 76,
    R = 15,
    N = D.slices;
  const CX = -40,
    CZ = 0; // the feteer on its tray
  const OX = -12,
    OZ = -9; // the left end and near edge of the row on the board
  const W = D.rowWidth(N, R);
  const room = { pos: [-10, 185, -255], tgt: [-10, 95, 30], cx: 760 };
  const near = { pos: [-4, 182, -50], tgt: [-4, 74, 4], cx: 640 };
  const end = { pos: [-14, 162, -150], tgt: [-14, 92, 22], cx: 720 };

  Lesson.add({
    id: 's3',
    lines: [
      'Omar’s grandmother, Teta, has baked a round feteer.',
      { text: 'Its radius is r.', hold: 0.4 },
      { text: 'The area of a circle is pi, times the radius, times the radius.', hold: 0.6 },
      { text: 'We write it: A equals pi r squared.', hold: 0.4 },
      'Let’s see why.',
      { text: 'Teta cuts the feteer into sixteen thin slices.', hold: 1.2 },
      { text: 'We colour every other crust gold, and the rest blue.', hold: 0.6 },
      {
        text: 'Now we lay the slices in a row, one pointing up, the next pointing down.',
        hold: 1.6,
      },
      { text: 'Look! It is almost a rectangle.', hold: 0.6 },
      'How tall is it?',
      { text: 'Each slice is as long as the radius, so the height is r.', hold: 0.4 },
      'How wide is it?',
      'All the gold crust is along the bottom.',
      'The whole crust is the circumference, two pi r.',
      { text: 'Half of it is gold, so the width is pi r.', hold: 0.6 },
      'The area of a rectangle is width times height.',
      'So the area is pi r, times r.',
      { text: 'That is pi r squared!', hold: 1.0 },
      { text: 'Thinner slices make it even closer to a rectangle.', hold: 2.0 },
      { text: 'Omar, wait! We still need that feteer.', hold: 1.4 },
    ],
    draw(t, S) {
      const tFet = S.said('has baked'),
        tRad = S.said('Its radius'),
        tIdea = S.said('The area of a circle is pi'),
        tWrite = S.said('We write it'),
        tWhy = S.said('Let’s see why'),
        tCut = S.said('Teta cuts'),
        tCol = S.said('We colour every'),
        tLay = S.said('Now we lay'),
        tRect = S.said('It is almost'),
        tTall = S.said('How tall'),
        tH = S.said('so the height is r'),
        tWide = S.said('How wide'),
        tGold = S.said('All the gold crust'),
        tCirc = S.said('The whole crust'),
        tHalf = S.said('so the width is'),
        tRule = S.said('The area of a rectangle'),
        tSo = S.said('So the area is pi r'),
        tSq = S.said('That is pi r squared'),
        tThin = S.said('Thinner slices'),
        tWait = S.said('Omar, wait');
      // The thinner slices and the camera's move back fit the time the voice gives them.
      const gThin = tWait - tThin,
        t32 = tThin + 0.3 * gThin,
        t64 = tThin + 0.6 * gThin,
        tBack = tThin + 0.85 * gThin;
      // The 17 slices reach the row before the voice says it is almost a rectangle.
      const step = clamp((tRect - tLay - 1.7) / N, 0.15, 0.36);
      const kc = ease.io(prog(t, tWhy - 0.5, 2.4)),
        ke = ease.io(prog(t, tBack, 2.2));
      const C = W3.cam({
        pos: mix(mix(room.pos, near.pos, kc), end.pos, ke),
        tgt: mix(mix(room.tgt, near.tgt, kc), end.tgt, ke),
        fov: 42,
        cx: mix([mix([room.cx], [near.cx], kc)[0]], [end.cx], ke)[0],
        cy: 520,
      });
      let s = Places.kitchen(C, t);
      // Omar, standing behind the table on the left
      const b = Cast.blink(t, 3.2);
      let pose;
      if (t < tFet) pose = { ...Cast.pose('wave'), face: 'happy', blink: b };
      else if (t < tIdea) pose = { ...Cast.pose('stand'), face: 'happy', blink: b, turn: 20 };
      else if (t < tCut) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else if (t < tRect) pose = { ...Cast.pose('stand'), face: 'surprised', blink: b, turn: 20 };
      else if (t < tWait) pose = { ...Cast.pose('point'), face: 'happy', blink: b, turn: -20 };
      else pose = { ...Cast.pose('point'), face: 'oops', blink: b, turn: -20 };
      const om = Critters.omar(C, -74, 64, pose, 150, { y: kc > 0.66 ? -40 : 0 }); // he sits down off frame
      // he leaves the top of the frame in the close shot, so he fades out there and back
      const seen = 1 - ease.io(prog(kc, 0.35, 0.3)) + ease.io(prog(ke, 0.3, 0.4));
      if (seen > 0.01) s += `<g opacity="${Math.min(1, seen).toFixed(3)}">${om.svg}</g>`;
      s += Places.lantern(C, t, 20, 30);
      s += Places.table(C, t, {
        trayX: CX,
        board: t > tLay - 0.6 ? [OX - 5, OZ - 4, OX + W + 5, OZ + R + 4] : null,
      });
      s +=
        Places.plate(C, 52, -10) +
        Places.dates(C, -30, 34) +
        Places.teaGlass(C, 52, 32) +
        Places.teaGlass(C, 62, 24) +
        Places.honeyJar(C, 30, 34);
      // the feteer: whole with cut lines, then the slices
      const nNow = t < t32 ? N : t < t64 ? 32 : 64;
      if (t < tCut + 2.2) {
        s += Round.wholeFeteer(C, CX, CZ, TY + 0.6, R, N, ease.io(prog(t, tCut + 0.3, 1.8)));
      } else {
        const move = (j) => {
          const order = j === N ? N : j;
          return clamp((t - (tLay + 0.6 + order * step)) / 0.9);
        };
        const rowOnly = nNow !== N;
        s += Round.feteer(C, {
          n: nNow,
          cx: CX,
          cz: CZ,
          y: TY + 0.6,
          R,
          ox: OX,
          oz: OZ,
          move: rowOnly ? () => 1 : move,
          colour: ease.io(prog(t, tCol + 0.6, 1.2)),
        });
      }
      // the radius on the whole feteer
      const kR = ease.io(prog(t, tRad, 0.8)) * (1 - prog(t, tCut, 0.3));
      if (kR > 0) {
        s += C.line(
          [
            [CX, TY + 2.4, CZ],
            [CX + R * kR * 0.97, TY + 2.4, CZ - 0.01],
          ],
          'stroke="#0F2542" stroke-width="7" stroke-linecap="round"',
        );
        const p = C.P(CX + R / 2, TY + 2.4, CZ + 4);
        s += HUD.pill(p.x, p.y, 'r', pop(t, tRad + 0.5) * (1 - prog(t, tCut, 0.3)), {
          ...HUD.tones.brass,
          size: 44,
        });
      }
      // height r at the left end of the row, width πr under it
      const Y = TY + 3.4,
        fadeL = 1 - ke;
      const kH = ease.io(prog(t, tH, 0.8)) * fadeL;
      if (kH > 0) {
        const x = OX + W + 3.2;
        s += C.line(
          [
            [x, Y, OZ],
            [x, Y, OZ + R * kH],
          ],
          'stroke="#0F2542" stroke-width="6" stroke-linecap="round"',
        );
        for (const z of [OZ, OZ + R * kH])
          s += C.line(
            [
              [x - 1.2, Y, z],
              [x + 1.2, Y, z],
            ],
            'stroke="#0F2542" stroke-width="6" stroke-linecap="round"',
          );
        const p = C.P(x + 5.5, Y, OZ + R / 2);
        s += HUD.pill(p.x, p.y, 'r', pop(t, tH + 0.3) * fadeL, { ...HUD.tones.brass, size: 46 });
      }
      const kG = ease.io(prog(t, tGold, 1.0)) * fadeL;
      if (kG > 0) {
        const z = OZ - 3.2;
        s += C.line(
          [
            [OX, Y, z],
            [OX + W * kG, Y, z],
          ],
          `stroke="${Round.GOLD}" stroke-width="10" stroke-linecap="round"`,
        );
      }
      const kB = ease.io(prog(t, tCirc + 0.4, 0.8)) * fadeL;
      if (kB > 0)
        s += C.line(
          [
            [OX, Y, OZ + R + 3],
            [OX + W * kB, Y, OZ + R + 3],
          ],
          `stroke="${Round.BLUE}" stroke-width="8" stroke-linecap="round" opacity="0.8"`,
        );
      if (fadeL > 0.01) {
        const p = C.P(OX + W / 2, Y, OZ - 8.5);
        s += HUD.timedPill(t, p.x, p.y, 'πr', tHalf + 0.2, { tone: 'brass', size: 46, out: tBack });
        const q = C.P(OX + W / 2, Y, OZ + R + 7.5);
        s += HUD.timedPill(t, q.x, q.y, 'πr', tHalf + 0.9, { tone: 'sky', size: 40, out: tBack });
      }
      // the rectangle outline, while it is called almost a rectangle
      const kRe = ease.out(prog(t, tRect, 0.5)) * (1 - prog(t, tTall, 0.4));
      if (kRe > 0)
        s += C.quad(
          OX,
          OZ,
          OX + W,
          OZ + R,
          `fill="none" stroke="#0F2542" stroke-width="5" stroke-dasharray="14 10" opacity="${kRe.toFixed(2)}"`,
          Y,
        );
      s += HUD.bubble(
        t,
        tWait + 0.3,
        'Just one slice?',
        om.head.x + 40,
        om.head.y - 80,
        om.head.x,
        om.head.y + 10,
        { size: 44 },
      );
      // the card: the idea, then the reason
      const g = HUD.C;
      s += HUD.banner(t, tIdea, 'Area = π × radius × radius', {
        size: 58,
        y: 120,
        x: 700,
        out: tCut - 0.4,
      });
      s += HUD.card(t, {
        a: tWrite,
        x: 1320,
        y: 46,
        w: 560,
        title: 'Area of a circle',
        big: { text: 'A = πr²', colour: g.brass, a: tWrite },
        rows: [
          {
            a: tH + 0.6,
            segs: [
              ['height  ', g.muted],
              ['r', g.white],
            ],
          },
          {
            a: tHalf + 0.4,
            segs: [
              ['width  ', g.muted],
              ['πr', Round.GOLD],
            ],
          },
          { a: tRule + 0.3, gap: 26, size: 40, segs: [['area = width × height', g.muted]] },
          { a: tSo, segs: [['= πr × r', g.white]] },
          {
            a: tSq,
            segs: [['= πr²', g.successInk]],
            ring: tSq + 0.3,
            ringX: HUD.tw('= ', 46),
            ringW: HUD.tw('πr²', 46),
          },
        ],
      });
      return s;
    },
  });
})();
