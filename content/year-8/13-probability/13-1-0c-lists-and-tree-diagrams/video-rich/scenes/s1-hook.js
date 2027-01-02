// Scene 1, hook, at the sports club: Noha has forgotten the code of her bike lock. She tries any
// code, and tries one of them twice. How many codes are there?
(() => {
  const { P, by } = St;
  const { group, vis, tile } = Kit;
  Lesson.add({
    id: 's1',
    place: () => true,
    draw(t, S) {
      const tNow = S.said('Now training'),
        tBut = S.said('But she has'),
        tDig = S.said('She remembers'),
        d = [S.said('One,', tDig), S.said('seven', tDig), S.said('eight', tDig)],
        tOnce = S.said('Each digit'),
        tOrd = S.said('But in which'),
        tAh = S.said('Ahmed says'),
        tT1 = S.said('Noha tries one'),
        tT2 = S.said('Then another'),
        tT3 = S.said('Then she tries'),
        tStop = S.said('Stop,'),
        tHow = S.said('How many codes'),
        tAll = S.said('And how do we');
      let s = '';
      if (t < tBut + 0.5) s += Club.bike(1390, 930, 1.05, { lock: true });
      s += HUD.banner(t, 0.2, 'Lists and tree diagrams', { y: 150, out: tBut - 0.2 });
      const shown =
        t < tT1
          ? ['?', '?', '?']
          : t < tT2
            ? ['8', '1', '7']
            : t < tT3
              ? ['1', '7', '8']
              : ['8', '1', '7'];
      const bad = t > tT1 + 0.6 && !(t > tT2 && t < tT2 + 0.6) && !(t > tT3 && t < tT3 + 0.6);
      s += group(
        vis(t, tBut),
        `<rect x="560" y="60" width="1310" height="860" rx="32" fill="#FFFFFF"/>` +
          Club.lock(960, 690, 1, shown, { ring: bad ? '#C23B3B' : null }),
      );
      ['1', '7', '8'].forEach((n, i) => {
        s += group(
          vis(t, d[i]),
          tile(1420 + i * 150, 210, 128, 160, n, { size: 110, fill: '#FBF1D9' }),
        );
      });
      s += HUD.timedPill(t, 1570, 370, 'each digit once', tOnce, { tone: 'sky', size: 50 });
      s += HUD.timedPill(t, 1570, 490, 'in which order?', tOrd, {
        tone: 'brass',
        size: 50,
        out: tT1,
      });
      [
        [tT1, '8 1 7', '✗'],
        [tT2, '1 7 8', '✗'],
        [tT3, '8 1 7', '✗  again!'],
      ].forEach(([a, c, m], i) => {
        const again = i === 2 || (i === 0 && t > tT3);
        s += group(
          vis(t, a),
          HUD.T(1390, 530 + i * 95, c, {
            anchor: 'start',
            size: 76,
            fill: again ? '#B23434' : '#0F2542',
          }) + HUD.T(1590, 530 + i * 95, m, { anchor: 'start', size: 56, fill: '#B23434' }),
        );
      });
      s += HUD.timedPill(t, 960, 190, 'How many codes are there?', tHow, {
        tone: 'dark',
        size: 50,
        out: tAll,
      });
      s += HUD.timedPill(t, 960, 190, 'Do we have them all?', tAll, { tone: 'dark', size: 56 });
      s += Board.kid(
        t,
        'noha',
        by(t, [
          [0, P('wave', 'happy', 25)],
          [tNow, P('stand', 'happy', 25)],
          [tBut, P('puzzled', 'worried', 25)],
        ]),
        { x: 300, y: 930, h: 510, a: -1, out: tAh - 0.1 },
      );
      s += Board.kid(t, 'ahmed', P('point', 'excited', 25), {
        x: 300,
        y: 930,
        h: 500,
        a: tAh,
        out: tT1 - 0.1,
      });
      s += HUD.bubble(t, tAh + 0.4, 'Just try anything!', 330, 220, 320, 400, {
        size: 46,
        out: tT1 - 0.1,
      });
      s += Board.kid(t, 'noha', P('think', t > tT3 ? 'puzzled' : 'determined', 25), {
        x: 300,
        y: 930,
        h: 500,
        a: tT1,
        out: tStop - 0.1,
      });
      s += Board.kid(t, 'mahmoud', P(t > tHow ? 'think' : 'present', 'explaining', 25), {
        x: 300,
        y: 930,
        h: 560,
        a: tStop,
      });
      s += HUD.bubble(t, tStop, 'Stop!', 320, 200, 310, 330, { size: 62, out: tHow });
      return s;
    },
  });
})();
