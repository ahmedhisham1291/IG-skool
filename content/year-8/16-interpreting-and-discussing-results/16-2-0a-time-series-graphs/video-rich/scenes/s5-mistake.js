// Scene 5, the common mistake: the biggest rise is not where the graph is highest. Padel club
// members Sep to Feb: 14, 22, 25, 27, 38, 40. Noha points at the highest point (Jan to Feb);
// Aya works out each change, +8, +3, +2, +11, +2: the biggest rise is Dec to Jan.
(() => {
  const { ease, prog, mix } = K;
  const P = D.padel;
  Lesson.add({
    id: 's5',
    lines: [
      'Now a classic mistake.',
      'The school padel club records its members at the end of each month.',
      {
        text: 'Fourteen, twenty-two, twenty-five, twenty-seven, thirty-eight and forty.',
        hold: 0.4,
      },
      'The question: between which two months did the members go up the most?',
      {
        text: 'Noha points straight at the highest point. January to February, obviously.',
        hold: 0.5,
      },
      'But the highest point shows the most members, not the biggest rise.',
      'Aya works out each change. Up eight, up three, up two, up eleven, up two.',
      { text: 'The biggest rise is eleven, from December to January.', hold: 0.3 },
      { text: 'January to February was a rise of only two.', hold: 0.4 },
      'So look for the steepest line going up, not the highest point.',
      { text: 'Aya, one. Noha, nil.', hold: 0.8 },
    ],
    draw(t, S) {
      const tClub = S.said('The school padel'),
        tQ = S.said('The question'),
        tNoha = S.said('Noha points'),
        tBut = S.said('But the highest'),
        tAya = S.said('Aya works out'),
        tBig = S.said('The biggest rise'),
        tOnly = S.said('January to February was'),
        tSo = S.said('So look for'),
        tScore = S.said('Aya, one');
      const pts = [
        'Fourteen,',
        'twenty-two,',
        'twenty-five,',
        'twenty-seven,',
        'thirty-eight and',
        'forty.',
      ].map((w) => S.said(w, 2) + 0.2);
      const chg = ['Up eight,', 'up three,', 'up two,', 'up eleven,', 'up two.'].map(
        (w) => S.said(w, 6) + 0.2,
      );
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -8.2], [-0.9, 1.65, -7.4], k1),
        tgt: [-0.9, 1.15, 2],
        fov: 40,
        cx: 500,
        cy: 520,
      });
      const Pi = Pl.pitch(C, t, { benchZ: 1.8, ballX: -0.2, ballZ: -0.6 });
      const nPose =
        t < tNoha
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 }
          : t < tBut
            ? { ...Cast.pose('point'), face: 'smug', turn: 35 }
            : t < tScore
              ? { ...Cast.pose('handsOnHips'), face: 'oops', turn: 25 }
              : { ...Cast.pose('shrug'), face: 'deadpan', turn: 25 };
      const aPose =
        t < tAya
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 }
          : t < tScore
            ? { ...Kids.holding('marker'), face: 'explaining', turn: 35 }
            : { ...Cast.pose('armsFolded'), face: 'smug', turn: 25 };
      const mPose = {
        ...Kids.holding('clipboard'),
        face: t < tBut ? 'listening' : 'thinking',
        turn: 20,
      };
      let s =
        Pi.bg +
        W3.paint([
          ...Pi.items,
          Kids.at(C, 'mahmoud', -2.8, 0.6, t, mPose),
          Kids.at(C, 'noha', -1.4, 0.1, t, nPose),
          Kids.at(C, 'aya', 0.1, 0.5, t, aPose),
        ]);
      s += Work.sheet(1040, 40, 840, 860, Work.fadeIn(t, tClub - 0.2, 0.6));
      s += TS.graph(t, {
        x: 1220,
        y: 200,
        w: 610,
        h: 500,
        n: 6,
        xs: P.t,
        vals: P.v,
        yMax: 40,
        yStep: 10,
        xLabel: 'Month',
        yLabel: 'Members',
        yLabGap: 90,
        title: 'Padel club members',
        colour: Work.SKY_D,
        at: {
          axes: tClub,
          xLab: tClub + 0.6,
          yLab: tClub + 0.8,
          title: tClub + 0.3,
          pts,
          join: pts[5] + 0.5,
        },
        ring: { i: P.top, a: tNoha + 1.0, col: Work.RED_D },
        chg: { a: chg, text: (d) => `+${d}`, flip: [false, false, false, false, true] },
        hl: { seg: P.rise, a: tBig, col: Work.GREEN_D },
      });
      s += HUD.bubble(t, tNoha + 1.6, 'Jan to Feb!', 760, 170, 640, 330, {
        size: 40,
        out: tBut + 0.6,
      });
      if (t > tBut + 0.3 && t < tAya)
        s += HUD.timedPill(t, 1450, 850, 'Highest point = most members', tBut + 0.3, {
          tone: 'red',
          size: 30,
        });
      s += HUD.timedPill(t, 1450, 850, 'Biggest rise: Dec to Jan, +11', tBig, {
        tone: 'green',
        size: 30,
        out: tSo - 0.2,
      });
      s += HUD.timedPill(t, 1450, 850, 'Steepest line up, not highest point', tSo, {
        tone: 'brass',
        size: 28,
      });
      s += HUD.timedPill(t, 540, 110, 'Aya 1 – 0 Noha', tScore, { tone: 'dark', size: 44 });
      return s;
    },
  });
})();
