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
        tUn = S.said('That is an unordered'),
        tAgain = S.said('Now write it again'),
        tCols = S.said('Keep the leaves'),
        tKey = S.said('Last, the key'),
        tWithout = S.said('Without a key'),
        tShape = S.said('Now every score');
      const first = [S.said('Twenty-three:'), S.said('Forty-one:'), S.said('Seventeen:')].map(
        (x) => x + 1.2,
      );
      const place = T1.raw.map((_, i) => (i < 3 ? first[i] : tSo + (i - 3) * 0.25));
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.6, 1.7, -7.2], [-0.8, 1.65, -6.7], k1),
        tgt: [-0.8, 1.2, 3],
        fov: 42,
        cx: 480,
        cy: 430,
      });
      const R = Pl.classroom(C, t);
      const tPose =
        t < tAgain
          ? { ...Kids.holding('marker'), face: 'explaining', turn: 30 }
          : { ...Cast.pose('present'), face: 'explaining', turn: 30 };
      const yPose =
        t < tShape
          ? { ...Cast.pose('think'), face: 'thinking', turn: 25 }
          : { ...Cast.pose('thumbsUp'), face: 'happy', turn: 25 };
      const aPose = {
        ...Cast.pose('armsFolded'),
        face: t < tWithout ? 'listening' : 'thinking',
        turn: 20,
      };
      let s =
        R.bg +
        W3.paint([
          ...R.items,
          Kids.at(C, 'ahmed', -2.4, 0.9, t, aPose),
          Kids.at(C, 'yassir', -1.1, 0.5, t, yPose),
          Kids.at(C, 'talia', 0.3, 0.2, t, tPose),
        ]);
      s += Work.sheet(1040, 40, 840, 860, 1);
      s += SL.label(t, 0, 1080, 92, 'Keepy-ups, in order of play');
      s += SL.list(t, {
        vals: T1.raw,
        at: () => 0,
        done: (i) => place[i],
        x: 1110,
        y: 150,
        per: 6,
        gap: 130,
        lh: 60,
        size: 40,
      });
      s += SL.rule(1080, 1840, 250);
      s += SL.label(t, tStems, 1080, 300, 'Unordered');
      s += SL.diagram(t, {
        x: 1090,
        y: 380,
        rows: T1.un,
        at: { frame: tStems + 0.6 },
        leafAt: (r, i) => {
          const k = slot.findIndex(([rr, ii]) => rr === r && ii === i);
          return place[k] + 0.1;
        },
        w: 360,
      });
      s += SL.label(t, tAgain, 1480, 300, 'Ordered');
      s += SL.diagram(t, {
        x: 1480,
        y: 380,
        rows: T1.or,
        at: { frame: tAgain + 0.4 },
        leafAt: (r, i) => tAgain + 1.4 + r * 0.6 + i * 0.12,
        key: { a: tKey, x: 1300, text: 'Key: 2 | 3 means 23 keepy-ups' },
        w: 380,
      });
      if (t > tCols && t < tKey + 0.5) {
        const k = Work.fadeIn(t, tCols) * (1 - Work.fadeIn(t, tKey));
        let cols = '';
        for (let i = 0; i < 4; i++) {
          const p = SL.pos({ x: 1480, y: 380 }, 0, i);
          cols += `<rect x="${p.x - 20}" y="${p.y - 48}" width="40" height="${5 * 64 - 6}" rx="10" fill="none" stroke="${Work.BRASS}" stroke-width="3" stroke-dasharray="6 6"/>`;
        }
        s += `<g opacity="${k.toFixed(3)}">${cols}</g>`;
      }
      s += HUD.timedPill(
        t,
        1460,
        860,
        'stem = tens   leaf = units',
        S.said('the stem is the tens'),
        { tone: 'brass', size: 30, out: tKey - 0.3 },
      );
      s += HUD.timedPill(t, 1460, 860, 'No key? 2 | 3 could be 23 or 2.3', tWithout + 0.3, {
        tone: 'red',
        size: 28,
      });
      return s;
    },
  });
})();
