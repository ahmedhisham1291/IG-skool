// Scene 4, the pitch worked fully: a running total side by side (160 m), then the colour-paired
// shortcut 2 × (50 + 30) and the rule for a rectangle.
(() => {
  const { ease, prog, mix, clamp, pop } = K;
  const s4 = D.pitchSides,
    [L, W] = s4,
    run = D.running(s4),
    P = run[3];
  const RUN = s4.map((v) => (v === L ? 3.0 : 2.0));
  const LONG = '#3498DB',
    SHORT = '#E8A33C';

  Lesson.add({
    id: 's4',
    lines: [
      'Back to Omar and the pitch.',
      'It is a rectangle, fifty metres by thirty metres.',
      'Let’s walk round it and keep a running total.',
      { text: 'Along the bottom, fifty metres.', hold: 0.6 },
      'The total is fifty.',
      'Up the side, thirty metres.',
      'Fifty plus thirty is eighty.',
      { text: 'Along the top, fifty metres.', hold: 0.6 },
      'Eighty plus fifty is one hundred and thirty.',
      'Down the side, thirty metres.',
      'One hundred and thirty plus thirty is one hundred and sixty.',
      'So Omar ran one hundred and sixty metres.',
      'Now look closely.',
      'The two long sides are both fifty metres.',
      'The two short sides are both thirty metres.',
      'So add one long side and one short side, then double it.',
      'Fifty plus thirty is eighty.',
      'Two times eighty is one hundred and sixty.',
      { text: 'Same answer, less work.', hold: 0.5 },
      { text: 'For a rectangle, the perimeter is two times, length plus width.', hold: 1.0 },
    ],
    draw(t, S) {
      const tRun = ['Along the bottom', 'Up the side', 'Along the top', 'Down the side'].map((p) =>
        S.said(p),
      );
      const tRow = [
        'The total is fifty',
        'Fifty plus thirty',
        'Eighty plus fifty',
        'One hundred and thirty plus',
      ].map((p) => S.said(p));
      // a side takes RUN seconds, or less: Omar is at the corner when its sum is said
      const R = RUN.map((r, i) => Math.min(r, (tRow[i] - tRun[i]) * 0.9));
      const tRan = S.said('So Omar ran'),
        tLook = S.said('Now look closely'),
        tLong = S.said('The two long'),
        tShort = S.said('The two short'),
        tAdd = S.said('So add one long'),
        tEighty = S.said('Fifty plus thirty', 7),
        tTimes = S.said('Two times eighty'),
        tSame = S.said('Same answer'),
        tRule = S.said('For a rectangle');
      let d = 0,
        side = 0,
        moving = false;
      tRun.forEach((a, i) => {
        const k = clamp((t - a) / R[i]);
        if (k > 0) side = i;
        if (k > 0 && k < 1) moving = true;
        d += s4[i] * k;
      });
      const pos = W3.along(D.pitch, Math.min(d, P - 1e-6));
      const done = d >= P - 1e-6;
      // camera: high and to the left of the card; a slow push-in for the shortcut
      const kp = ease.io(prog(t, tLook, 6));
      const C = W3.cam({
        pos: mix([25, 50, -40], [25, 48, -38.2], kp),
        tgt: [25, 0, 15],
        fov: 40,
        cx: 680,
        cy: 540,
      });
      const b = Cast.blink(t, 3.3);
      let pose;
      if (moving)
        pose = Critters.travel(C, pos.x, pos.z, pos.dir, t, {
          prefer: side === 1 ? 1 : -1,
          face: d > 100 ? 'tired' : 'happy',
        });
      else if (!done && t < tRun[0]) pose = { ...Cast.pose('shrug'), face: 'oops', blink: b };
      else if (t < tSame)
        pose = {
          ...Cast.pose('outOfBreath'),
          face: 'tired',
          open: 0.5 + 0.5 * Math.sin(t * 11),
          bob: 2 * Math.sin(t * 11),
        };
      else pose = { ...Cast.pose('thumbsUp'), face: 'proud', blink: b };
      const om = Critters.omar(C, done ? 3 : pos.x, done ? -3.2 : pos.z, pose, 6.0);
      const pair = (i) => (i % 2 === 0 ? ease.io(prog(t, tLong, 1)) : ease.io(prog(t, tShort, 1)));
      let s =
        Sc.sky(C, t) +
        Pitch.backdrop(C, t, moving ? 1 : 0.1) +
        Pitch.ground(C) +
        Pitch.trail(C, d) +
        [0, 1, 2, 3].map((i) => Pitch.sideLine(C, i, i % 2 ? SHORT : LONG, pair(i), 13)).join('') +
        W3.paint([...Pitch.standing(C, t), om]);
      // labels: the given sizes, then all four sides coloured in pairs
      const lab = (x, z, txt, a, tone) => {
        const p = C.P(x, 0, z);
        return HUD.pill(p.x, p.y, txt, pop(t, a, 0.5), HUD.tones[tone]);
      };
      const tl = t >= tLong ? 'sky' : 'plain',
        ts = t >= tShort ? 'sky' : 'plain';
      s += lab(25, -3.4, `${L} m`, S.said('fifty metres by'), tl);
      s += lab(L - 5.5, 15, `${W} m`, S.said('thirty metres.'), t >= tShort ? 'brass' : 'plain');
      s += lab(25, W + 3.2, `${L} m`, tLong + 0.4, tl);
      s += lab(5.5, 15, `${W} m`, tShort + 0.4, ts === 'sky' ? 'brass' : 'plain');
      s += HUD.bubble(
        t,
        0.9,
        'Again?!',
        om.head.x + 170,
        om.head.y - 70,
        om.head.x + 30,
        om.head.y + 10,
        { out: tRun[0] - 0.2, size: 54 },
      );
      // the card
      const g = HUD.C;
      const rows = [
        { a: tRow[0], segs: [[`${run[0]}`, g.white]] },
        ...[1, 2, 3].map((i) => ({
          a: tRow[i],
          segs: [
            [`${run[i - 1]} + ${s4[i]}`, g.white],
            [' = ', g.muted],
            [`${run[i]}`, i === 3 && t >= tRan ? g.successInk : g.white],
          ],
          ...(i === 3
            ? {
                ring: tRan,
                ringX: HUD.tw(`${run[2]} + ${s4[3]} = `, 46),
                ringW: HUD.tw(`${run[3]}`, 46),
              }
            : {}),
        })),
        {
          a: tAdd,
          gap: 40,
          rule: true,
          segs: [
            ['2 × (', g.white],
            [`${L}`, LONG],
            [' + ', g.white],
            [`${W}`, SHORT],
            [')', g.white],
          ],
        },
        {
          a: tEighty,
          segs: [
            ['= 2 × ', g.white],
            [`${L + W}`, g.white],
          ],
        },
        {
          a: tTimes,
          segs: [
            ['= ', g.white],
            [`${2 * (L + W)} m`, t >= tSame ? g.successInk : g.white],
          ],
          ring: tSame,
          ringX: HUD.tw('= ', 46),
          ringW: HUD.tw(`${2 * (L + W)} m`, 46),
        },
      ];
      s += HUD.card(t, {
        a: S.said('keep a running total'),
        x: 1330,
        y: 40,
        w: 540,
        title: 'Running total',
        big: { text: `${Math.floor(d + 1e-6)} m`, colour: done ? g.brass : g.white, ring: d / P },
        rows,
      });
      s += HUD.pill(680, 670, 'Perimeter = 2 × (length + width)', pop(t, tRule, 0.6), {
        ...HUD.tones.dark,
        size: 50,
      });
      return s;
    },
  });
})();
