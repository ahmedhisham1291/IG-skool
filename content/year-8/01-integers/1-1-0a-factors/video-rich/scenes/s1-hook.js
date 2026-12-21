// Scene 1, the hook: the Year 8 five-a-side tournament. 24 players, equal teams, nobody sits
// out. Hana's teams of five: 24 ÷ 5 = 4 r 4, four on the bench. Which sizes work? The factors.
(() => {
  const { ease, prog, mix } = K;
  const W = Work,
    h = D.hook;
  // the board's own layout: a loose sign-up cluster, then 4 teams of 5 and a bench of 4
  const BX = 1480,
    BY = 400;
  const loose = Array.from({ length: 24 }, (_, i) => {
    const r = (i * 7919) % 97;
    return [
      BX - 250 + (i % 8) * 70 + (r % 20) - 10,
      BY - 120 + Math.floor(i / 8) * 90 + (r % 26) - 13,
      0,
    ];
  });
  const teams = Array.from({ length: 24 }, (_, i) => {
    if (i < 20) {
      const r = Math.floor(i / 5),
        c = i % 5;
      return [BX - 250 + c * 72, BY - 150 + r * 72, r, 1];
    }
    return [BX - 250 + (i - 20) * 72, BY + 170, 9, 0.45];
  });

  Lesson.add({
    id: 's1',
    lines: [
      'Break time. The Year 8 five-a-side tournament starts on Thursday.',
      'Mohamed is running it, so Mohamed has a clipboard.',
      { text: 'Twenty-four players have signed up.', hold: 0.3 },
      { text: 'His one rule: equal teams, and nobody sits out.', hold: 0.4 },
      'Hana has the obvious plan. It is five-a-side, so teams of five.',
      'Twenty-four divided by five is four, remainder four.',
      {
        text: 'Four full teams, and four players on the bench before a ball is kicked.',
        hold: 0.6,
      },
      'Nadeen does not even look up. Five does not go into twenty-four.',
      { text: 'So which team sizes do work?', hold: 0.4 },
      { text: 'Those sizes have a name. They are the factors of twenty-four.', hold: 0.8 },
    ],
    draw(t, S) {
      const tClip = S.said('Mohamed is running'),
        t24 = S.said('Twenty-four players'),
        tRule = S.said('His one rule'),
        tHana = S.said('Hana has'),
        tDiv = S.said('Twenty-four divided'),
        tBench = S.said('Four full teams'),
        tNad = S.said('Nadeen does not'),
        tWhich = S.said('So which'),
        tName = S.said('Those sizes');
      const k1 = ease.io(prog(t, 0, 5));
      const C = W3.cam({
        pos: mix([-0.6, 1.8, -8.6], [-0.9, 1.6, -7.6], k1),
        tgt: [-0.9, 1.15, 2],
        fov: 40,
        cx: 540,
        cy: 520,
      });
      const P = Pl.pitch(C, t, { benchZ: 1.8, ballX: -0.45, ballZ: -0.35 });
      // Mohamed walks in to the centre with the clipboard
      const mw = Kids.walk('mohamed', t, 0.3, 1.6, -1.0, 0.85);
      const clip = Kids.holding('clipboard');
      let mPose;
      if (mw.pose) mPose = { ...mw.pose, face: 'determined' };
      else if (t < tRule) mPose = { ...clip, face: 'determined', turn: 15 };
      else if (t < tHana) mPose = { ...Cast.pose('count'), face: 'explaining', turn: 15 };
      else if (t < tNad) mPose = { ...clip, face: 'listening', turn: -25 };
      else if (t < tName) mPose = { ...clip, face: 'thinking', turn: 0 };
      else mPose = { ...clip, face: 'determined', turn: 10 };
      const hPose =
        t < tHana
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 30 }
          : t < tBench
            ? { ...Cast.pose('present'), face: 'explaining', turn: 30 }
            : t < tNad
              ? { ...Cast.pose('oops'), face: 'oops', turn: 20 }
              : { ...Cast.pose('handsOnHips'), face: 'deadpan', turn: 25 };
      const nPose =
        t < tNad + 2.6
          ? {
              ...Kids.holding('phone'),
              face: t < tNad ? 'listening' : 'deadpan',
              turn: -30,
              headTilt: 6,
            }
          : { ...Cast.pose('armsFolded'), face: 'smug', turn: -35 };
      const items = [
        ...P.items,
        Kids.at(C, 'hana', -2.7, 0.3, t, hPose),
        Kids.at(C, 'mohamed', mw.x, -0.2, t, mPose),
        Kids.at(C, 'nadeen', 0.7, 0.7, t, nPose),
      ];
      let s = P.bg + W3.paint(items);
      // the team board
      const kb = W.fadeIn(t, t24 - 0.4, 0.6);
      s += W.sheet(1100, 60, 760, 680, kb);
      s += W.head(1140, 116, 'Tournament sign-ups', `${h.players} players`, kb);
      if (kb > 0) {
        const pos = W.morph(t, loose, teams, tDiv + 0.3, 1.4);
        pos.forEach(([x, y, r, op], i) => {
          const a = t24 + 0.3 + i * 0.05;
          if (t < a) return;
          const bench = i >= 20 && t > tDiv + 0.9;
          s += `<g opacity="${W.fadeIn(t, a, 0.3).toFixed(3)}">${W.token(x, y, 24, bench ? '#9AA6B5' : r === 9 ? '#9AA6B5' : W.TEAM[0], { op: op ?? 1 })}</g>`;
        });
        if (t > tDiv) {
          const k = W.fadeIn(t, tDiv);
          s += `<g opacity="${k.toFixed(3)}">${HUD.T(1820, 116 + 48, `${h.players} ÷ ${h.tryTeam} = ${h.q} r ${h.r}`, { anchor: 'end', size: 40, fill: W.RED_D })}</g>`;
        }
        if (t > tBench + 0.6) {
          const k = W.fadeIn(t, tBench + 0.6);
          s += `<g opacity="${k.toFixed(3)}">${HUD.T(BX + 70, BY + 182, `on the bench: ${h.r}`, { anchor: 'start', fam: 'Inter', weight: 600, size: 30, fill: W.RED_D })}</g>`;
          for (let r = 0; r < 4; r++)
            s += `<g opacity="${k.toFixed(3)}">${HUD.T(BX + 140, BY - 140 + r * 72, `team ${r + 1}`, { anchor: 'start', fam: 'Inter', weight: 500, size: 26, fill: W.INK2 })}</g>`;
        }
        if (t > tWhich) {
          const k = W.fadeIn(t, tWhich);
          s += `<g opacity="${k.toFixed(3)}">${HUD.T(1480, 700, 'Which team sizes leave nobody out?', { size: 34, fill: W.INK })}</g>`;
        }
      }
      s += HUD.banner(t, tName + 1.2, 'Factors', { size: 76, y: 120, x: 560 });
      return s;
    },
  });
})();
