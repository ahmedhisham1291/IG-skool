// Scene 2, the idea: a factor divides exactly, with no remainder. The 24 players regroup into
// equal teams on the board: 2 × 12, 3 × 8, 4 × 6, 1 × 24. Factor pairs; the eight factors of 24
// in order on the strip, each pair joined by an arc.
(() => {
  const { ease, prog, mix } = K;
  const W = Work,
    F = D.f24;
  const CX = 1480,
    CY = 360;
  const lay = (teams, size) => {
    const sp = Math.min(64, 640 / size);
    return W.grid(teams, size, CX, CY, sp).map((p) => [...p, 1, Math.min(22, sp * 0.4)]);
  };
  const START = Array.from({ length: 24 }, (_, i) =>
    i < 20 ? lay(4, 5)[i] : [CX - 180 + (i - 20) * 64, CY + 200, 9, 0.45, 22],
  );
  const LAYOUTS = [START, lay(2, 12), lay(3, 8), lay(4, 6), lay(1, 24)];

  Lesson.add({
    id: 's2',
    lines: [
      'A factor of a number divides into it exactly, with no remainder.',
      { text: 'So five is not a factor of twenty-four. Four players were left over.', hold: 0.4 },
      'Mohamed tries the sizes that do work.',
      'Two teams of twelve. Two times twelve is twenty-four.',
      'Three teams of eight. Three times eight is twenty-four.',
      { text: 'Four teams of six. Four times six is twenty-four.', hold: 0.4 },
      { text: 'One team of twenty-four. Allowed by maths. Not by the referee.', hold: 0.6 },
      'Each time, two numbers multiply to give twenty-four.',
      'They are a factor pair.',
      'Six teams of four, or eight teams of three, are the same pairs, swapped round.',
      {
        text: 'Written in order, the factors of twenty-four are one, two, three, four, six, eight, twelve and twenty-four.',
        hold: 0.6,
      },
      { text: 'Eight factors, in four pairs.', hold: 0.8 },
    ],
    draw(t, S) {
      const tFive = S.said('So five'),
        tTries = S.said('Mohamed tries'),
        tT = [S.said('Two teams'), S.said('Three teams'), S.said('Four teams'), S.said('One team')],
        tRef = S.said('Not by the referee'),
        tPair = S.said('Each time'),
        tSwap = S.said('Six teams'),
        tOrder = S.said('Written in order'),
        tEight = S.said('Eight factors');
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-1.4, 1.7, -7.8], [-1.0, 1.7, -7.3], k1),
        tgt: [-1.1, 1.15, 2],
        fov: 40,
        cx: 540,
        cy: 430,
      });
      const P = Pl.pitch(C, t, { benchZ: 1.8, ballX: -0.2, ballZ: -0.3 });
      const clip = Kids.holding('clipboard');
      const mPose =
        t < tTries
          ? { ...clip, face: 'listening', turn: 20 }
          : t < tPair
            ? { ...Cast.pose('point'), face: 'explaining', turn: 40 }
            : { ...clip, face: 'determined', turn: 10 };
      const hPose =
        t < tRef
          ? { ...Cast.pose('armsFolded'), face: 'thinking', turn: 30 }
          : t < tRef + 3
            ? { ...Cast.pose('stand'), face: 'happy', turn: 30 }
            : { ...Cast.pose('think'), face: 'listening', turn: 25 };
      const nPose =
        t > tRef - 0.4 && t < tPair
          ? { ...Cast.pose('handsOnHips'), face: 'smug', turn: -30 }
          : { ...Cast.pose('armsFolded'), face: 'listening', turn: -30 };
      let s =
        P.bg +
        W3.paint([
          ...P.items,
          Kids.at(C, 'hana', -2.8, 0.6, t, hPose),
          Kids.at(C, 'mohamed', -1.0, 0.0, t, mPose),
          Kids.at(C, 'nadeen', 0.7, 0.5, t, nPose),
        ]);
      // the sheet: definition, then the teams
      s += W.sheet(1100, 40, 760, 600, 1);
      s += `<g>${HUD.T(1140, 96, 'A factor of a number divides into it', { anchor: 'start', fam: 'Inter', weight: 600, size: 32, fill: W.INK })}${HUD.T(1140, 138, 'exactly, with no remainder.', { anchor: 'start', fam: 'Inter', weight: 600, size: 32, fill: W.INK })}</g>`;
      s += `<path d="M 1140 162 H ${1140 + 600 * W.fadeIn(t, 0.6, 1)}" stroke="${W.BRASS}" stroke-width="3" stroke-linecap="round"/>`;
      // which layout: morph from one to the next at each "N teams" line
      let pos = LAYOUTS[0];
      for (let j = 0; j < 4; j++)
        if (t > tT[j]) pos = W.morph(t, LAYOUTS[j], LAYOUTS[j + 1], tT[j], 1.1);
      if (t > tPair) pos = W.morph(t, LAYOUTS[4], LAYOUTS[3], tPair, 1.1);
      pos.forEach(([x, y, r, op, rad]) => {
        const grey = r === 9;
        s += W.token(x, y, rad || 22, grey ? '#9AA6B5' : W.TEAM[r % W.TEAM.length], {
          op: op ?? 1,
        });
      });
      if (t > tFive && t < tTries)
        s += `<g opacity="${W.fadeIn(t, tFive).toFixed(3)}">${HUD.T(1480, 600, '5 is not a factor of 24:\u2002 24 ÷ 5 = 4 r 4', { size: 32, fill: W.RED_D })}</g>`;
      // the current product under the teams
      const prods = [
        [2, 12],
        [3, 8],
        [4, 6],
        [1, 24],
      ];
      for (let j = 0; j < 4; j++) {
        const end = j < 3 ? tT[j + 1] : tPair;
        if (t > tT[j] + 0.8 && t < end)
          s += `<g opacity="${W.fadeIn(t, tT[j] + 0.8).toFixed(3)}">${HUD.T(1480, 600, `${prods[j][0]} teams of ${prods[j][1]}:\u2003${prods[j][0]} × ${prods[j][1]} = 24`, { size: 38, fill: W.INK })}</g>`;
      }
      if (t > tPair) {
        const k = W.fadeIn(t, tPair);
        const txt = ['1 × 24', '2 × 12', '3 × 8', '4 × 6'].join('\u2003\u2003');
        s += `<g opacity="${k.toFixed(3)}">${HUD.T(1480, 600, txt, { size: 38, fill: W.SKY_D })}</g>`;
        s += `<g opacity="${k.toFixed(3)}">${HUD.T(1140, 540, 'factor pairs of 24', { anchor: 'start', fam: 'Inter', weight: 500, size: 26, fill: W.INK2 })}</g>`;
      }
      if (t > tSwap && t < tOrder)
        s += HUD.timedPill(t, 1480, 470, '6 × 4 and 8 × 3: the same pairs', tSwap + 0.3, {
          tone: 'brass',
          size: 34,
        });
      // the strip: the factors in order with their pair arcs
      const words = [
        'one,',
        'two,',
        'three,',
        'four, six',
        'six,',
        'eight,',
        'twelve',
        'and twenty-four',
      ];
      s += W.strip(t, {
        a: tOrder - 0.2,
        factors: F.factors,
        y: 905,
        bandH: 170,
        x0: 300,
        x1: 1620,
        label: 'factors of 24, in order',
        show: (i) => S.said(words[i], 10),
        arcs: (j) => tEight + 0.2 + j * 0.35,
      });
      return s;
    },
  });
})();
