// Scene 7, summary on the board: V = A x l and its two turns, keep the half, check; then the beach: team
// one's wall is 60 cm, team two's thinner wall 200 cm; and the sea comes in.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Beach;
  const { wall: Wl, team2: T2 } = D;
  Lesson.add({
    id: 's7',
    draw(t, S) {
      const tV = S.said('Volume is area'),
        tL = S.said('So length is'),
        tA = S.said('And area is'),
        tK = S.said('Keep the half'),
        tC = S.said('Then put'),
        tBack = S.said('Back on the beach'),
        t60 = S.said('team one builds'),
        tT2 = S.said('Team two has'),
        tM = S.said('Ten centimetres across'),
        t2m = S.said('Their wall is'),
        tWin = S.said('Team two wins'),
        tSea = S.said('Then the sea');
      const SW = tBack - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        const tile = (x, y, w, h, at, end) => {
          const k = W.fadeIn(t, at, 0.4),
            on = t < end;
          return k <= 0
            ? ''
            : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS : W.LINE}" stroke-width="3" opacity="${k.toFixed(3)}"/>`;
        };
        s += ink(t, tV, 960, 210, 'V = A × l', { anchor: 'middle', ...J(136, W.INK) });
        s += tile(80, 270, 870, 330, tL, tA) + tile(970, 270, 870, 330, tA, tK);
        s += ink(t, tL, 515, 430, 'l = V ÷ A', { anchor: 'middle', ...J(120, W.RED_D) });
        s += ink(t, tL, 515, 540, 'length = volume ÷ area', { anchor: 'middle', ...J(56, W.INK2) });
        s += ink(t, tA, 1405, 430, 'A = V ÷ l', { anchor: 'middle', ...J(120, W.SKY_D) });
        s += ink(t, tA, 1405, 540, 'area = volume ÷ length', {
          anchor: 'middle',
          ...J(56, W.INK2),
        });
        s += tile(80, 624, 870, 296, tK, tC) + tile(970, 624, 870, 296, tC, SW);
        s += ink(t, tK, 130, 740, 'Triangle: keep the ½', J(68, W.GREEN_D));
        s += ink(t, tK, 130, 850, '½ × b × h = A', J(72));
        s += ink(t, tC, 1020, 740, 'Check', J(68, W.GREEN_D));
        s += ink(t, tC, 1020, 850, 'put your answer back in', J(62));
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Beach.land(t, 330);
      const u = 8.6;
      const F1 = Beach.frame(50, 860, u),
        F2 = Beach.frame(700, 860, u);
      const g1 = K.ease.io(K.prog(t, t60, 1.2)),
        g2 = K.ease.io(K.prog(t, t2m, 1.4));
      g += Beach.wall(F1, Wl.b, Wl.h, Math.max(1, Wl.l * g1));
      if (t > tT2)
        g += Beach.wall(F2, T2.b, T2.h, Math.max(1, T2.l * g2), {
          front: '#FFE08A',
          side: '#D9A94A',
          op: W.fadeIn(t, tT2, 0.4),
        });
      g += Beach.label(t, t60 + 0.8, F1, [Wl.b, 0, Wl.l / 2], 100, 40, `${Wl.l} cm`, 'plain', 54);
      g += Beach.label(t, t60, F1, [Wl.b / 2, 0], 10, 46, 'team 1', 'sky', 46);
      g += Beach.label(t, tT2, F2, [T2.b / 2, 0], 10, 46, 'team 2', 'brass', 46);
      g += Beach.label(
        t,
        tM,
        F2,
        [T2.b / 2, T2.h],
        -10,
        -52,
        `${T2.b} cm by ${T2.h} cm`,
        'plain',
        46,
        t2m,
      );
      g += Beach.label(
        t,
        t2m + 1,
        F2,
        [T2.b, 0, T2.l * 0.45],
        -190,
        -110,
        `${T2.l} cm = 2 m`,
        'green',
        60,
      );
      const kv = K.ease.io(K.prog(t, tSea, 1.6));
      g += Beach.wave(t, 325, 470, kv);
      const kid = (id, x, list) => Board.kid(t, id, by(t, list), { x, y: 942, h: 230, a: SW });
      g += kid('hana', 1290, [
        [0, P('stand', 'happy', -20)],
        [tWin, P('celebrate', 'excited', 0)],
        [tSea, P('stand', 'surprised', -20)],
      ]);
      g += kid('mohamed', 1510, [
        [0, P('stand', 'listening', -25)],
        [tWin, P('celebrate', 'happy', 0)],
        [tSea, P('oops', 'oops', -10)],
      ]);
      g += kid('yassir', 1730, [
        [0, P('stand', 'listening', -25)],
        [t2m, P('stand', 'surprised', -25)],
        [tSea, P('shrug', 'laughing', -15)],
      ]);
      g += HUD.timedPill(t, 960, 105, 'Same sand, smaller triangle: longer wall', tT2, {
        size: 56,
        tone: 'plain',
        out: tWin - 0.2,
      });
      g += HUD.timedPill(t, 960, 105, 'Team 2 wins!', tWin, {
        size: 72,
        tone: 'green',
        out: tSea - 0.1,
      });
      g += HUD.timedPill(t, 960, 105, 'The sea wins.', tSea + 0.8, { size: 72, tone: 'dark' });
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
