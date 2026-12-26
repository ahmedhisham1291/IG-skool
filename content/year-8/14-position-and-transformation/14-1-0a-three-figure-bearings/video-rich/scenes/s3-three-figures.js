// Scene 3, three figures: 70° is 070°, 8° is 008°, 140° stays 140°.
(() => {
  const W = Work;
  const { P, ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tRule = S.said('We always write'),
        t70 = S.said('Seventy has'),
        z70 = S.said('So we put a zero'),
        t8 = S.said('only eight degrees'),
        z8 = S.said('So we put two zeros'),
        t140 = S.said('And one hundred and forty'),
        s140 = S.said('It has three figures already'),
        tAny = S.said('A bearing can be anything'),
        tFull = S.said('That is one full turn');
      let s = Board.board(t, { label: 'How to write a bearing' });
      s += ink(t, tRule, 960, 170, 'Always three figures', { anchor: 'middle', ...J(76) });
      const dial = (x, y, b, at, r = 95) => {
        const c = [x, y];
        return `<g opacity="${W.fadeIn(t, at).toFixed(3)}">${Mp.turn(c, Mp.sweep(t, at, at + 1.2, b), { r: r * 0.6, hand: r })}${Mp.north(c, 1, { h: r + 15 })}</g>`;
      };
      const row = (y, b, at, za) => {
        if (t < at) return '';
        const figs = String(b),
          full = D.three(b).slice(0, 3);
        let r = dial(250, y + 25, b, at);
        r += ink(t, at, 560, y + 28, `${b}°`, { anchor: 'middle', ...J(84) });
        r += ink(t, za, 760, y + 24, '→', { anchor: 'middle', ...J(70, W.INK2) });
        for (let i = 0; i < 3; i++) {
          const x = 900 + i * 130,
            zero = i < 3 - figs.length;
          r += `<rect x="${x}" y="${y - 62}" width="112" height="128" rx="16" fill="${zero && t > za ? '#FBF3DD' : '#F5F7FA'}" stroke="${W.LINE}" stroke-width="4" opacity="${W.fadeIn(t, at + 0.3).toFixed(3)}"/>`;
          r += ink(t, zero ? za + (i ? 0.5 : 0.2) : at + 0.5, x + 56, y + 32, full[i], { anchor: 'middle', ...J(96, zero ? W.BRASS_D : W.INK) });
        }
        r += ink(t, za + 0.6, 1330, y + 28, `${full}°`, { ...J(96, W.GREEN_D) });
        return r;
      };
      s += row(330, 70, t70, z70) + row(540, 8, t8, z8) + row(750, 140, t140, s140);
      s += HUD.timedPill(t, 960, 890, 'from 0° to 360°', tAny, { size: 46, tone: 'sky' });
      if (t > tFull) s += Mp.turn([1640, 250], Mp.sweep(t, tFull, tFull + 1.6, 359.5), { r: 62, hand: 95 });
      s += Board.kid(t, 'youssef', P('count', 'explaining', -25), { x: 1760, a: tRule, out: t8 });
      s += Board.kid(t, 'hana', P('thumbsUp', 'happy', -25), { x: 1760, a: s140 });
      return s;
    },
  });
})();
