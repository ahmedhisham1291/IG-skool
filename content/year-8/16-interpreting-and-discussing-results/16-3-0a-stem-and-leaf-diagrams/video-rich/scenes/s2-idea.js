// Scene 2, the idea: stem = tens digit, leaf = units digit. The stems 1 to 5 in a column with a
// line; each score in its row in the order of play (unordered); then every row in order,
// smallest leaf first, leaves lined up in columns; the key: 2 | 3 means 23 keepy-ups.
(() => {
  const { ease, prog, mix } = K;
  const T1 = D.trial;
  // where each raw value lands in the unordered diagram
  const slot = [];
  {
    const used = {};
    for (const v of T1.raw) {
      const r = Math.floor(v / 10) - T1.un[0].stem;
      used[r] = (used[r] || 0) + 1;
      slot.push([r, used[r] - 1]);
    }
  }
  Lesson.add({
    id: 's2',
    lines: [
      'In a stem-and-leaf diagram, each value is split in two.',
      'For these scores, the stem is the tens digit, and the leaf is the units digit.',
      'Write the stems in a column, from one to five, with a line after them.',
      'Then each score goes in its row. Twenty-three: stem two, leaf three.',
      'Forty-one: stem four, leaf one. Seventeen: stem one, leaf seven.',
      { text: 'And so on, until all twelve scores are in.', hold: 0.6 },
      'That is an unordered diagram. Now write it again, with every row in order, smallest leaf first.',
      { text: 'Keep the leaves lined up in columns, so the rows can be compared.', hold: 0.4 },
      'Last, the key: stem two, leaf three means twenty-three keepy-ups.',
      { text: 'Without a key, it could be twenty-three, or two point three.', hold: 0.4 },
      { text: 'Now every score is in order, and the shape of the data is easy to see.', hold: 0.8 },
    ],
    draw(t, S) {
      const tStems = S.said('Write the stems'),
        tSo = S.said('And so on'),
        tAgain = S.said('Now write it again'),
        tCols = S.said('Keep the leaves'),
        tKey = S.said('Last, the key'),
        tWithout = S.said('Without a key'),
        tShape = S.said('Now every score');
      const first = [S.said('Twenty-three:'), S.said('Forty-one:'), S.said('Seventeen:')].map(
        (x) => x + 1.2,
      );
      const place = T1.raw.map((_, i) => (i < 3 ? first[i] : tSo + (i - 3) * 0.25));
      const UN = { x: 200, y: 340, rh: 104, size: 80, sw: 100, cw: 84, w: 640 };
      const OR = { ...UN, x: 1000 };
      let s = Board.board(t, { label: 'Keepy-ups, in order of play' });
      s += SL.list(t, {
        vals: T1.raw,
        at: () => 0,
        done: (i) => place[i],
        x: 120,
        y: 150,
        per: 12,
        gap: 146,
        size: 58,
      });
      s += SL.rule(80, 1840, 196);
      s += SL.label(t, tStems, 160, 250, 'Unordered');
      s += SL.diagram(t, {
        ...UN,
        rows: T1.un,
        at: { frame: tStems + 0.6 },
        leafAt: (r, i) => place[slot.findIndex(([rr, ii]) => rr === r && ii === i)] + 0.1,
      });
      s += SL.label(t, tAgain, 960, 250, 'Ordered');
      s += SL.diagram(t, {
        ...OR,
        rows: T1.or,
        at: { frame: tAgain + 0.4 },
        leafAt: (r, i) => tAgain + 1.4 + r * 0.6 + i * 0.12,
        key: { a: tKey, x: 990, size: 40, dy: -40, text: 'Key: 2 | 3 means 23 keepy-ups' },
      });
      if (t > tCols && t < tKey + 0.5) {
        const k = Work.fadeIn(t, tCols) * (1 - Work.fadeIn(t, tKey));
        let cols = '';
        for (let i = 0; i < 4; i++) {
          const p = SL.pos(OR, 0, i);
          cols += `<rect x="${p.x - 30}" y="${p.y - 74}" width="60" height="${5 * OR.rh - 12}" rx="14" fill="none" stroke="${Work.BRASS}" stroke-width="4" stroke-dasharray="8 8"/>`;
        }
        s += `<g opacity="${k.toFixed(3)}">${cols}</g>`;
      }
      s += HUD.timedPill(
        t,
        960,
        900,
        'stem = tens   leaf = units',
        S.said('the stem is the tens'),
        { tone: 'brass', size: 36, out: tKey - 0.3 },
      );
      s += HUD.timedPill(t, 960, 900, 'No key? 2 | 3 could be 23 or 2.3', tWithout + 0.3, {
        tone: 'red',
        size: 36,
        out: tShape,
      });
      s += Board.kid(
        t,
        'talia',
        { ...Kids.holding('marker'), face: 'explaining', turn: -25 },
        { x: 1790, a: tStems, out: tWithout - 0.3 },
      );
      s += Board.kid(
        t,
        'ahmed',
        { ...Cast.pose('think'), face: 'thinking', turn: -20 },
        { x: 1790, a: tWithout, out: tShape - 0.2 },
      );
      s += Board.kid(
        t,
        'yassir',
        { ...Cast.pose('thumbsUp'), face: 'happy', turn: -20 },
        { x: 1790, a: tShape },
      );
      return s;
    },
  });
})();
