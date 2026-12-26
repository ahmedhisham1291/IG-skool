// Scene 1, hook: ten past seven and the school bus is late. Nadeen's log of twenty mornings only
// counts them in groups, so the single delays are gone: no exact mean, but a good estimate.
// Scene mode first (docs/RICH_VIDEO_LAYOUT.md): the bus stop, full screen, with an empty road;
// then Nadeen's log fills the board.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const { J } = Tb;
  const B = D.bus;
  const SPOT = { hana: [-1.75, 0.45], mohamed: [0, 0.1], nadeen: [1.75, 0.45] };
  // tally marks for n mornings, in fives, from x along the row
  function tally(x, y, n, k) {
    let s = '';
    const show = Math.ceil(n * k);
    for (let i = 0; i < show; i++) {
      const g = Math.floor(i / 5),
        j = i % 5,
        x0 = x + g * 190;
      s +=
        j < 4
          ? `<path d="M ${x0 + j * 32} ${y - 60} V ${y}" stroke="${W.INK}" stroke-width="8" stroke-linecap="round"/>`
          : `<path d="M ${x0 - 18} ${y - 8} L ${x0 + 114} ${y - 52}" stroke="${W.INK}" stroke-width="8" stroke-linecap="round"/>`;
    }
    return s;
  }
  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tLate = S.said('and the school bus'),
        tMo = S.said('Mohamed says'),
        tHa = S.said('Hana asks'),
        tHow = S.said('how late, on average'),
        tNa = S.said('Nadeen has kept'),
        tGroups = S.said('But she only counted'),
        tZero = S.said('zero to under four'),
        tFour = S.said('four to under eight'),
        tOn = S.said('and so on'),
        tGone = S.said('So the single values'),
        tNobody = S.said('Nobody can work out'),
        tGood = S.said('But we can work out');
      const SWITCH = tGroups - 0.3;
      let s = '';
      if (t < SWITCH + 0.6) {
        const k1 = K.ease.io(K.prog(t, 0, SWITCH));
        const C = W3.cam({
          pos: K.mix([0.2, 1.4, -4.5], [0, 1.35, -3.9], k1),
          tgt: [0, 1.62, 3],
          fov: 50,
          cx: 960,
          cy: 560,
        });
        const R = Pl.street(C, t);
        const poses = {
          hana: by(t, [
            [0, P('stand', 'listening', 20)],
            [tHa, P('think', 'thinking', 25)],
            [tNa, P('stand', 'listening', 35)],
          ]),
          mohamed: by(t, [
            [0, P('stand', 'tired', 0)],
            [tMo, P('shrug', 'tired', 0)],
            [tHa, P('armsFolded', 'deadpan', -20)],
          ]),
          nadeen: by(t, [
            [0, H('clipboard', 'listening', -25)],
            [tNa, H('clipboard', 'proud', -15)],
          ]),
        };
        const kids = Kids.ids.map((id) => Kids.at(C, id, SPOT[id][0], SPOT[id][1], t, poses[id]));
        s += R.bg + W3.paint([...R.items, ...kids]);
        s += HUD.banner(t, 0.2, 'Statistics for grouped data', {
          size: 64,
          y: 110,
          out: tMo - 0.2,
        });
        // A speech bubble above a kid's head, at full size from its first frame (it only fades).
        const say = (id, a, text, out, dx = 0) => {
          const k = Math.min(W.fadeIn(t, a, 0.25), 1 - W.fadeIn(t, out, 0.25));
          if (k <= 0) return '';
          const { x, y } = kids[Kids.ids.indexOf(id)].head;
          return `<g opacity="${k.toFixed(3)}">${HUD.bubble(9, 0, text, x + dx, y - 190, x, y - 50, { size: 72 })}</g>`;
        };
        s += say('nadeen', tLate, '7:10. The bus is late!', tMo - 0.3, -240);
        s += say('mohamed', tMo, 'Always late!', tHow - 0.3);
        s += HUD.timedPill(t, 960, 120, 'How late, on average?', tHow, { tone: 'brass', size: 60 });
        s += say('nadeen', tNa, `A log of ${B.n} mornings`, SWITCH, -240);
      }
      const kb = Board.fi(t, SWITCH, 0.6);
      if (kb <= 0) return s;
      let a = Board.board(t, { label: "Nadeen's log" });
      a += HUD.T(88, 165, `${B.n} mornings, counted in groups`, {
        anchor: 'start',
        ...J(60),
      });
      const at = [tZero, tFour, tOn, tOn + 0.35];
      B.label.forEach((_, i) => {
        const y = 300 + i * 118,
          k = K.prog(t, at[i] + 0.2, 0.6);
        if (t < at[i]) return;
        const [p, q] = B.classes[i];
        a += `<rect x="88" y="${y - 78}" width="1040" height="104" rx="16" fill="${i % 2 ? '#FFFFFF' : '#F5F7FA'}" stroke="${W.LINE}" stroke-width="2"/>`;
        a += ink(t, at[i], 120, y - 8, `${p} to under ${q}`, J(56, W.SKY_D));
        a += tally(600, y + 4, B.freq[i], k);
      });
      // the single values are not in the log
      a += ink(t, tGone, 1200, 270, 'The single delays', { size: 46, fill: W.INK2 });
      if (t > tGone)
        for (let i = 0; i < B.n; i++) {
          const k = W.fadeIn(t, tGone + 0.2 + i * 0.03, 0.3);
          const x = 1200 + (i % 5) * 124,
            y = 310 + Math.floor(i / 5) * 98;
          a += `<g opacity="${k.toFixed(3)}"><rect x="${x}" y="${y}" width="108" height="80" rx="14" fill="#FFFFFF" stroke="#B8C5D4" stroke-width="3" stroke-dasharray="10 8"/>${HUD.T(x + 54, y + 56, '?', { size: 48, fill: '#8A97A8' })}</g>`;
        }
      a += ink(t, tNobody, 88, 850, '✗  The exact mean', J(60, W.RED_D));
      a += ink(t, tGood, 960, 850, '✓  A good estimate of the mean', J(60, W.GREEN_D));
      a += Board.kid(t, 'nadeen', H('clipboard', 'proud', -25), {
        x: 1040,
        y: 860,
        a: SWITCH + 0.4,
        out: tZero - 0.2,
        h: 260,
      });
      return s + `<g opacity="${kb.toFixed(3)}">${a}</g>`;
    },
  });
})();
