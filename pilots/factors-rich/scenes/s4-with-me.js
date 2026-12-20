// Scene 4, with me: Nadeen's 100 season photos in a rectangle on her wall. Every row length is a
// factor of 100: 1 × 100, 2 × 50, 4 × 25, 5 × 20, 10 × 10 (3, 6, 7, 8, 9 leave remainders).
// 10 × 10: the same number, written once. Nine factors. The photos fill a 10 × 10 grid on the
// classroom board.
(() => {
  const { ease, prog, mix } = K;
  const W = Work,
    F = D.f100;
  const READ = [
    'one,',
    'two,',
    'four,',
    'five,',
    'ten,',
    'twenty,',
    'twenty-five,',
    'fifty and',
    'one hundred.',
  ];

  // the photo grid on the whiteboard (wall plane z = 4.19), filled row by row
  function photos(C, u) {
    const x0 = 0.9,
      y1 = 2.78,
      cell = 0.17;
    let s = '';
    const n = Math.round(100 * u);
    const cols = ['#9CC3E0', '#C9A35B', '#7FB79A', '#D9C7A6', '#8FA8C8'];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / 10),
        c = i % 10;
      const x = x0 + c * cell,
        y = y1 - r * cell;
      s += C.poly(
        [
          [x, y, 4.18],
          [x + cell * 0.86, y, 4.18],
          [x + cell * 0.86, y - cell * 0.86, 4.18],
          [x, y - cell * 0.86, 4.18],
        ],
        `fill="${cols[(r * 3 + c) % 5]}" stroke="#0A1A30" stroke-width="1"`,
      );
    }
    return s;
  }

  Lesson.add({
    id: 's4',
    lines: [
      'Your go, with me.',
      'Nadeen has a hundred photos from the season.',
      'She wants them on her wall in a rectangle, with equal rows.',
      {
        text: 'Every possible row length is a factor of one hundred. So find them all.',
        hold: 0.4,
      },
      'Start at one. What is its partner? One times one hundred.',
      'Two? Two times fifty.',
      'Three? A hundred divided by three leaves a remainder of one. No.',
      'Four times twenty-five.',
      'Five times twenty.',
      { text: 'Six, seven, eight and nine all leave a remainder.', hold: 0.3 },
      'Ten times ten.',
      { text: 'The left side has met the right side, at the same number. So stop.', hold: 0.3 },
      { text: 'Ten is one factor, so write it once, not twice.', hold: 0.4 },
      {
        text: 'The factors of one hundred are one, two, four, five, ten, twenty, twenty-five, fifty and one hundred.',
        hold: 0.5,
      },
      { text: 'Nine factors. Nadeen picks ten rows of ten. Very neat. Slightly smug.', hold: 0.8 },
    ],
    draw(t, S) {
      const tPhotos = S.said('Nadeen has'),
        tEvery = S.said('Every possible'),
        tSix = S.said('Six, seven'),
        tTen = S.said('Ten times ten'),
        tStop = S.said('The left side has met'),
        tOnce = S.said('Ten is one factor'),
        tList = S.said('The factors of one hundred'),
        tNine = S.said('Nine factors'),
        tPicks = S.said('Nadeen picks'),
        tSmug = S.said('Slightly smug');
      const stepT = {
        1: S.said('One times'),
        2: S.said('Two?'),
        3: S.said('Three?'),
        4: S.said('Four times'),
        5: S.said('Five times'),
        6: tSix,
        7: tSix + 0.5,
        8: tSix + 1.0,
        9: tSix + 1.5,
        10: tTen,
      };
      const readT = READ.map((w) => S.said(w, 13));
      const k1 = ease.io(prog(t, 0, S.dur));
      const C = W3.cam({
        pos: mix([-0.3, 1.7, -7.0], [-0.5, 1.65, -6.4], k1),
        tgt: [-0.5, 1.2, 3],
        fov: 42,
        cx: 540,
        cy: 420,
      });
      const R = Pl.classroom(C, t);
      const phone = Kids.holding('phone');
      const nPose =
        t < tEvery
          ? { ...phone, face: 'happy', turn: -20 }
          : t < tPicks
            ? { ...Cast.pose('armsFolded'), face: 'listening', turn: -20 }
            : t < tSmug
              ? { ...Cast.pose('point'), face: 'proud', turn: 40 }
              : { ...Cast.pose('handsOnHips'), face: 'smug', turn: -20 };
      const mPose =
        t > tSmug
          ? { ...Cast.pose('stand'), face: 'deadpan', turn: 25 }
          : { ...Cast.pose('armsFolded'), face: 'listening', turn: 25 };
      const hPose =
        t > tOnce && t < tList
          ? { ...Cast.pose('count'), face: 'thinking', turn: 25 }
          : { ...Cast.pose('stand'), face: 'listening', turn: 25 };
      const grid = ease.io(prog(t, tPicks + 0.2, 2.4));
      let s = R.bg + (grid > 0 ? photos(C, grid) : '');
      s += W3.paint([
        ...R.items,
        Kids.at(C, 'hana', -2.3, 0.7, t, hPose),
        Kids.at(C, 'mohamed', -1.3, 1.3, t, mPose),
        Kids.at(C, 'nadeen', -0.2, 0.2, t, nPose),
      ]);
      if (grid > 0.5) {
        const p = C.P(1.75, 2.95, 4.18);
        s += HUD.pill(p.x, p.y - 26, '10 × 10 = 100', W.fadeIn(t, tPicks + 1.4), {
          ...HUD.tones.brass,
          size: 30,
        });
      }
      s += W.sheet(1100, 40, 760, 680, 1);
      s += W.head(1140, 92, 'With me', 'Find all the factors of 100.', 1, { size: 38 });
      s += `<path d="M 1140 162 H 1820" stroke="${W.LINE}" stroke-width="2"/>`;
      s += W.ladder(t, {
        x: 1150,
        y: 214,
        rh: 46,
        size: 36,
        n: 100,
        steps: F.steps,
        times: F.steps.map((st) => stepT[st.k]),
        stop: tStop + 0.2,
        stopText: 'Stop: 10 has met itself.',
        highlight: (st, tt) => (st.square && tt > tOnce ? W.BRASS : null),
        hlW: 190,
      });
      s += W.strip(t, {
        a: tList - 0.2,
        factors: F.factors,
        y: 905,
        bandH: 170,
        x0: 220,
        x1: 1700,
        size: 40,
        label: 'factors of 100, in order',
        show: (i) => readT[i],
        arcs: (j) => tNine + j * 0.3,
      });
      return s;
    },
  });
})();
