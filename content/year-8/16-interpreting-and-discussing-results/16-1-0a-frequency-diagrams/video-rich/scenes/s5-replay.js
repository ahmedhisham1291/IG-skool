// Scene 5, the common mistake as a replay, on the pitch: a speed camera outside the school logs
// 32 cars; classes 50 < s ≤ 60 ... 90 < s ≤ 100. Youssef tallies and puts the three cars at
// exactly 80 in 80 < s ≤ 90. Stop, run it back (the picture rewinds): "<" at the start means that
// class begins just above 80; 70 < s ≤ 80 includes 80, so the three go there. Over the limit of
// 80: Youssef's diagram says 7 + 2 = 9, the right one 4 + 2 = 6.
(() => {
  const { ease, prog, mix, clamp } = K;
  const W = Work;
  const { C, f, text, show, line, math, check, cross } = Kit;
  const V = D.speed;
  const SX = 600,
    SY = 40,
    SW = 1260,
    SH = 860;
  const CLS = ['50 < s <= 60', '60 < s <= 70', '70 < s <= 80', '80 < s <= 90', '90 < s <= 100'];
  const chart = Chart({
    x: 1300,
    y: 760,
    w: 500,
    h: 420,
    max: 12,
    tick: 2,
    n: 5,
    mode: 'touch',
    edges: V.edges,
    tickSize: 22,
    labelSize: 24,
    valueSize: 28,
    xTitle: 'speed, s (km/h)',
  });
  const chipX = (i) => 690 + (i % 8) * 62,
    chipY = (i) => 250 + Math.floor(i / 8) * 58;
  const TX = 680,
    TY = 560,
    TR = 62; // Youssef's tally table

  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tCam = S.said('A speed camera'),
        tTallies = S.said('Youssef tallies'),
        tCls = S.said('The classes go'),
        tThisTime = S.said('This time each class'),
        tThree = S.said('Three cars were doing'),
        tPuts = S.said('Youssef puts all three'),
        tStop = S.said('Stop. Run it back'),
        tThat = S.said('That class starts'),
        tNotIn = S.said('Eighty is not in it'),
        tSeventy = S.said('Seventy to eighty ends'),
        tGo = S.said('That is where all three'),
        tQuestion = S.said('Now the question'),
        tLimit = S.said('The speed limit is'),
        tHowMany = S.said('How many cars went'),
        tNine = S.said("Youssef's diagram says"),
        tRight = S.said('The right diagram'),
        tSix = S.said('Six.'),
        tDrivers = S.said('Three drivers kept');
      // the replay clock: from "Stop" the picture runs back to just before Youssef placed the 80s
      const REW = 1.6,
        back = tPuts + 0.2;
      const tt =
        t < tStop
          ? t
          : t < tStop + REW
            ? tStop - ((t - tStop) * (tStop - back)) / REW
            : t < tGo
              ? back
              : t;
      const rewinding = t >= tStop && t < tStop + REW;
      // when each car is tallied (the 80s wait), and where Youssef or the right method puts it
      let j = 0;
      const others = V.list.filter((v) => v !== 80).length;
      const when = V.list.map((v) =>
        v === 80 ? null : tTallies + 0.6 + (j++ * (tThree - 0.4 - tTallies - 0.6)) / (others - 1),
      );
      const counts = [0, 0, 0, 0, 0];
      let wrong80 = 0;
      V.list.forEach((v, i) => {
        if (v !== 80) {
          if (tt >= when[i]) counts[V.rightClass(v)]++;
          return;
        }
        if (t >= tGo + 0.4) counts[V.rightClass(v)]++;
        else if (tt >= tPuts + 0.5) {
          counts[V.youssefClass(v)]++;
          wrong80++;
        }
      });

      // the pitch and the kids (they run back too)
      const k1 = ease.io(prog(t, 0, S.dur));
      const Cm = W3.cam({
        pos: mix([-0.3, 1.7, -7.0], [-0.5, 1.6, -6.4], k1),
        tgt: [-0.5, 1.1, 2],
        fov: 40,
        cx: 300,
        cy: 500,
      });
      const Pt = Pl.pitch(Cm, tt, { benchZ: 1.8, ballX: 1.4, ballZ: 0.5 });
      const clip = Kids.holding('clipboard');
      const yPose =
        tt < tPuts
          ? { ...clip, face: 'determined', turn: 20 }
          : t < tStop
            ? { ...Cast.pose('thumbsUp'), face: 'smug', turn: 20 }
            : t < tNine
              ? { ...clip, face: 'listening', turn: 25 }
              : t < tDrivers
                ? { ...Cast.pose('oops'), face: 'oops', turn: 25 }
                : { ...Cast.pose('shrug'), face: 'deadpan', turn: 25 };
      const hPose =
        tt < tPuts
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 35 }
          : t < tStop
            ? { ...Cast.pose('handsOnHips'), face: 'determined', turn: 40 }
            : t < tQuestion
              ? { ...Cast.pose('point'), face: 'explaining', turn: 50 }
              : { ...Cast.pose('armsFolded'), face: 'smug', turn: 35 };
      const ePose =
        tt < tPuts
          ? { ...Cast.pose('stand'), face: 'listening', turn: -30 }
          : t < tDrivers
            ? { ...Cast.pose('armsFolded'), face: 'thinking', turn: -30 }
            : { ...Cast.pose('handsOnHips'), face: 'laughing', turn: -30 };
      let s =
        Pt.bg +
        W3.paint([
          ...Pt.items,
          Kids.at(Cm, 'hadeer', -1.35, 0.5, tt, hPose),
          Kids.at(Cm, 'youssef', -0.45, 0.0, tt, yPose),
          Kids.at(Cm, 'eslam', 0.4, 0.6, tt, ePose),
        ]);
      if (rewinding)
        s += `<rect width="1920" height="1080" fill="#0A1A30" opacity="${(0.28 * Math.sin((Math.PI * (t - tStop)) / REW)).toFixed(3)}"/>`;
      s += W.sheet(SX, SY, SW, SH, 1);
      s += W.head(
        SX + 50,
        SY + 64,
        'Speed camera outside the school · 1 hour',
        'Common mistake: the class of 80',
        1,
        { size: 44 },
      );

      // the camera log: 32 speeds
      const lk = W.fadeIn(t, tCam, 0.5);
      if (lk > 0) {
        let g = text(670, 200, `${V.list.length} cars, km/h`, {
          size: 24,
          fam: 'Inter',
          anchor: 'start',
          fill: W.INK2,
        });
        V.list.forEach((v, i) => {
          const k = W.fadeIn(t, tCam + 0.2 + i * 0.04, 0.3);
          const is80 = v === 80,
            used = is80 ? tt >= tPuts + 0.5 || t >= tGo + 0.4 : tt >= when[i];
          const hi80 = is80 && t >= tThree;
          const fill = hi80
            ? t >= tGo
              ? '#E3F6EF'
              : tt >= tPuts + 0.5
                ? '#FBEAEA'
                : C.brassSoft
            : used
              ? '#EEF1F5'
              : '#FFFFFF';
          const stroke = hi80
            ? t >= tGo
              ? W.GREEN_D
              : tt >= tPuts + 0.5
                ? W.RED_D
                : C.brass
            : W.LINE;
          g += `<rect x="${chipX(i) - 27}" y="${chipY(i) - 34}" width="54" height="44" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="${hi80 ? 3 : 1.5}" opacity="${k.toFixed(3)}"/>`;
          g += text(chipX(i), chipY(i) - 2, String(v), {
            size: 26,
            fam: 'Inter',
            fill: used && !hi80 ? '#9AA6B5' : W.INK,
            op: k,
          });
        });
        s += g;
      }
      // the tally table (fades for the close-up of the two classes)
      const zoom = W.fadeIn(t, tThat - 0.2, 0.4) * (1 - W.fadeIn(t, tQuestion, 0.5));
      const tk = W.fadeIn(t, tCls, 0.5) * (1 - zoom);
      if (tk > 0) {
        let g = text(TX, TY - 50, "Youssef's tally", {
          size: 24,
          fam: 'Inter',
          anchor: 'start',
          fill: W.INK2,
        });
        CLS.forEach((c, i) => {
          const y = TY + i * TR;
          const flag =
            i === 3 && wrong80 > 0 ? W.RED_D : i === 2 && t >= tGo + 0.4 ? W.GREEN_D : null;
          if (flag)
            g += `<rect x="${TX - 14}" y="${y - 42}" width="520" height="${TR - 6}" rx="12" fill="${flag === W.RED_D ? '#FBEAEA' : '#E3F6EF'}"/>`;
          g += math(TX, y, c, {
            size: 30,
            hi: t >= tThisTime && t < tThree ? { 1: C.brassDeep, 3: C.brassDeep } : null,
          });
          g += Kit.tally(TX + 290, y + 2, counts[i], { h: 34, gap: 11 });
          g += text(TX + 500, y, String(counts[i]), {
            size: 32,
            weight: 600,
            anchor: 'end',
            fill: W.SKY_D,
          });
        });
        s += show(tk, g);
      }
      // the close-up: 80 < s ≤ 90 starts just above 80; 70 < s ≤ 80 includes it
      if (zoom > 0) {
        const nx = (v) => 720 + (v - 70) * 22;
        let z = '';
        const a1 = W.fadeIn(t, tThat, 0.4),
          a2 = W.fadeIn(t, tSeventy, 0.4);
        z += math(700, 560, '80 < s <= 90', { size: 50, weight: 600, ring: { 1: a1 } });
        z += show(
          W.fadeIn(t, tNotIn, 0.4),
          text(1200, 548, '80 is not in it', {
            size: 30,
            weight: 600,
            anchor: 'end',
            fill: W.RED_D,
          }),
        );
        z += show(
          a2,
          math(700, 690, '70 < s <= 80', { size: 50, weight: 600, ring: { 3: a2 } }) +
            text(1200, 678, '80 is in it', {
              size: 30,
              weight: 600,
              anchor: 'end',
              fill: W.GREEN_D,
            }),
        );
        z += `<path d="M ${nx(70)} 790 H ${nx(90)}" stroke="${W.INK}" stroke-width="3"/>`;
        [70, 75, 80, 85, 90].forEach(
          (v) =>
            (z +=
              `<path d="M ${nx(v)} 790 V 802" stroke="${W.INK}" stroke-width="2"/>` +
              text(nx(v), 836, String(v), { size: 24, fam: 'Inter' })),
        );
        z += show(
          a1,
          `<path d="M ${nx(80) + 12} 770 H ${nx(90)}" stroke="${W.RED_D}" stroke-width="6"/><circle cx="${nx(80)}" cy="770" r="10" fill="#fff" stroke="${W.RED_D}" stroke-width="4"/>`,
        );
        z += show(
          a2,
          `<path d="M ${nx(70) + 12} 750 H ${nx(80)}" stroke="${W.GREEN_D}" stroke-width="6"/><circle cx="${nx(70)}" cy="750" r="10" fill="#fff" stroke="${W.GREEN_D}" stroke-width="4"/><circle cx="${nx(80)}" cy="750" r="10" fill="${W.GREEN_D}"/>`,
        );
        s += show(zoom, z);
      }
      // the diagram, as Youssef draws it (the wrong 80s in red), then as it should be
      const ck = W.fadeIn(t, tTallies, 0.5);
      if (ck > 0) {
        const values = counts.map((n) => (n > 0 ? 1 : 0));
        const outline = t >= tLimit + 0.4 ? [null, null, null, C.brass, C.brass] : [];
        s += show(
          ck,
          chart.draw({
            freq: counts,
            values,
            outline,
            valueFill: wrong80 ? [null, null, null, W.RED_D] : [],
          }),
        );
        if (wrong80 > 0) {
          const y0 = chart.yOf(counts[3]),
            y1 = chart.yOf(counts[3] - wrong80);
          s += `<rect x="${f(chart.barX(3) + 1)}" y="${f(y0)}" width="${f(chart.barW - 2)}" height="${f(y1 - y0)}" fill="${W.RED_D}"/>`;
        }
        const limK = W.fadeIn(t, tLimit, 0.5);
        if (limK > 0)
          s += show(
            limK,
            `<path d="M ${chart.edgeX(3)} ${chart.o.y + 6} V ${chart.o.y - chart.o.h - 20}" stroke="${C.brassDeep}" stroke-width="4" stroke-dasharray="10 8"/>` +
              text(chart.edgeX(3) + 10, chart.o.y - chart.o.h - 30, 'limit 80 km/h: over →', {
                size: 26,
                weight: 600,
                anchor: 'start',
                fill: W.BRASS_D,
              }),
          );
      }
      // the replay badge and scrubber
      const rk = W.fadeIn(t, tStop, 0.3) * (1 - W.fadeIn(t, tQuestion - 0.4, 0.4));
      if (rk > 0) {
        const p = t < tStop + REW ? 1 - (t - tStop) / REW : 0;
        let r = `<rect x="1350" y="70" width="460" height="64" rx="32" fill="${W.INK}"/>`;
        r += `<path d="M 1396 102 l 18 -13 v 26 Z M 1416 102 l 18 -13 v 26 Z" fill="${C.brass}"/>`;
        r += text(1450, 113, 'Replay', { size: 32, weight: 600, anchor: 'start', fill: '#FFFFFF' });
        r += `<rect x="1580" y="98" width="200" height="8" rx="4" fill="#24476F"/><rect x="1580" y="98" width="${f(200 * (0.15 + 0.85 * p))}" height="8" rx="4" fill="${C.brass}"/>`;
        s += show(rk, r);
      }
      // the stats card: over the limit
      s += HUD.card(t, {
        a: tNine - 0.3,
        x: 50,
        y: 40,
        w: 500,
        title: 'Cars over 80 km/h',
        rows: [
          {
            a: tNine,
            segs: [
              ['Youssef: ', HUD.C.muted],
              [`${V.youssef[3]} + ${V.youssef[4]} = ${V.overYoussef}`, HUD.C.dangerInk],
            ],
            strike: tRight,
            size: 40,
          },
          {
            a: tRight,
            segs: [
              ['Right: ', HUD.C.muted],
              [`${V.right[3]} + ${V.right[4]} = `, '#FFFFFF'],
              [String(V.overRight), HUD.C.successInk],
            ],
            size: 40,
          },
        ],
      });
      s += HUD.timedPill(t, 300, 330, '3 drivers at exactly 80: no fine', tDrivers + 0.3, {
        tone: 'green',
        size: 30,
      });
      return s;
    },
  });
})();
