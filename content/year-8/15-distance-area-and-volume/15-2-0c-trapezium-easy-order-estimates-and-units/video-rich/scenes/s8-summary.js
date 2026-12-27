// Scene 8, summary: once, the easy half, estimate, same units. Then the painted boat on the stage, and
// Mahmoud, a tree last time, is the sea: this time he may move.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Hall;
  const { boat: Bt } = D;
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const t1 = S.said('Take the half'),
        t2 = S.said('Halve the number'),
        t3 = S.said('Estimate first'),
        t4 = S.said('And check that'),
        tR = S.said('Remember'),
        tBoat = S.said('The boat is ready'),
        tTree = S.said('Mahmoud was a'),
        tPart = S.said('Now he has'),
        tSea = S.said('He is the sea'),
        tMove = S.said('This time'),
        tNext = S.said('Next time');
      const SW = tBoat - 0.3;
      let s = '';
      if (t < SW + 0.6) {
        s = Board.board(t, { label: 'Summary' });
        s += ink(t, 0.4, 960, 190, 'A = ½ × (a + b) × h', { anchor: 'middle', ...J(104, W.RED_D) });
        const tile = (x, y, at, end, l1, l2, col) => {
          const k = W.fadeIn(t, at, 0.4),
            on = t < end;
          return k <= 0
            ? ''
            : `<rect x="${x}" y="${y}" width="860" height="230" rx="26" fill="${on ? '#FBF4E6' : '#F5F7FA'}" stroke="${on ? W.BRASS : W.LINE}" stroke-width="3" opacity="${k.toFixed(3)}"/>` +
                ink(t, at, x + 40, y + 98, l1, J(70, col)) +
                ink(t, at + 0.3, x + 40, y + 178, l2, J(52, W.INK2));
        };
        s +=
          tile(80, 250, t1, t2, 'the half: once', 'at any step', W.INK) +
          tile(980, 250, t2, t3, 'halve the easy number', 'an even one', W.SKY_D);
        s +=
          tile(80, 510, t3, t4, 'estimate first', 'so you can see a mistake', W.BRASS_D) +
          tile(980, 510, t4, tR, 'the same units', 'before you start', W.GREEN_D);
        s += ink(t, tR, 960, 860, 'same units, easy half, then multiply', {
          anchor: 'middle',
          ...J(80, W.RED_D),
        });
      }
      const k = Board.fi(t, SW, 0.6);
      if (k <= 0) return s;
      let g = Hall.floor(400) + Hall.curtains(402, 1);
      const sway = t > tMove ? Math.sin((t - tMove) * 2.2) : 0;
      const F = Hall.frame(1010, 700 + 10 * sway, 105);
      g += `<g transform="rotate(${(2 * sway).toFixed(2)} 1270 700)"><rect x="1262" y="${330 + 10 * sway}" width="18" height="170" fill="#9A6A3E" stroke="${Hall.OUT}" stroke-width="5"/><path d="M 1286 ${345 + 10 * sway} L 1430 ${465 + 10 * sway} H 1286 Z" fill="#FFF7E3" stroke="${Hall.OUT}" stroke-width="6" stroke-linejoin="round"/>${Hall.boat(F, Bt, { fill: '#C94F5D' })}</g>`;
      // the sea: paper waves, two rows; Mahmoud's face looks out between them
      const wave = (y, col, dx) => {
        let d = `M -200 1000 V ${y}`;
        for (let x = -200; x < 2100; x += 160) d += ` q 40 -54 80 0 t 80 0`;
        return `<g transform="translate(${dx.toFixed(1)},0)"><path d="${d} V 1000 Z" fill="${col}" stroke="${Hall.OUT}" stroke-width="6"/></g>`;
      };
      const ks = W.fadeIn(t, tSea, 0.5),
        roll = t > tMove ? 60 * Math.sin((t - tMove) * 2.2) : 0;
      const kid = (id, x, list, y = 835) =>
        Board.kid(t, id, by(t, list), { x, y, h: 230, a: tBoat + 0.4 });
      g += `<g opacity="${ks.toFixed(3)}">${wave(720, '#2C86B8', -roll)}</g>`;
      g += kid('mahmoud', 480 + roll * 0.7, [
        [0, P('stand', 'happy', 15)],
        [tTree, P('stand', 'deadpan', 0)],
        [tPart, P('stand', 'proud', 10)],
        [tMove, P('celebrate', 'excited', 10)],
      ]);
      g += `<g opacity="${ks.toFixed(3)}">${wave(800, '#3498DB', roll)}</g>`;
      const top = (at, text, tone, out) =>
        HUD.timedPill(t, 960, 130, text, at, { size: 64, tone, out });
      g +=
        top(tBoat, 'The boat is ready!', 'green', tTree - 0.1) +
        top(tTree, 'Last time: a tree', 'dark', tPart - 0.1);
      g +=
        top(tSea, 'Mahmoud: the sea', 'sky', tMove - 0.1) +
        top(tMove, 'He is allowed to move!', 'green', tNext - 0.1);
      g += top(tNext, 'Next time: the space inside a tent', 'dark');
      return s + `<g opacity="${k.toFixed(3)}">${g}</g>`;
    },
  });
})();
