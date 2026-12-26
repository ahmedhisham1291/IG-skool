// Scene 3, worked example: mode, median, range and mean of each side, read from the stem outwards.
// Falcons 43, 47 (the 6th of 11), 58 - 38 = 20, 528 / 11 = 48. Sharks 56, 55 (halfway between the
// 6th and 7th of 12), 59 - 48 = 11, 648 / 12 = 54.
(() => {
  const W = Work;
  const { P, by, ink, g, table } = St;
  const F = D.falcons,
    Q = D.sharks;
  const X = Stem({
    cx: 850,
    y: 270,
    rh: 104,
    size: 78,
    step: 86,
    stems: [3, 4, 5],
    left: F,
    right: Q,
  });
  Lesson.add({
    id: 's3',
    draw(t, S) {
      const tEach = S.said('For each team'),
        tCols = ['the mode', 'the median', 'the range', 'and the mean'].map((p) =>
          S.said(p, tEach),
        ),
        tRead = S.said('Read each side'),
        t1 = S.said('The mode is'),
        t1f = S.said('Falcons: forty-three'),
        t1s = S.said('Sharks: fifty-six'),
        t2 = S.said('The median is the middle'),
        t2n = S.said('so it is the sixth'),
        t2c = S.said('Count from'),
        t2f = S.said('The median is forty-seven'),
        t2s = S.said('The Sharks have twelve'),
        t2h = S.said('so it is halfway'),
        t2t = S.said('Those are'),
        t2r = S.said('The median is fifty-five'),
        t3 = S.said('The range is'),
        t3f = S.said('Falcons: fifty-eight'),
        t3s = S.said('Sharks: fifty-nine'),
        t4 = S.said('The mean is'),
        t4f = S.said('Falcons: five hundred'),
        t4s = S.said('Sharks: six hundred');
      const tC = [];
      [
        'thirty-eight',
        'forty-one',
        'forty-three',
        'forty-three',
        'forty-six',
        'forty-seven',
      ].forEach((w, i) => tC.push(S.said(w, i ? tC[i - 1] + 0.02 : t2c)));
      let s = Board.board(t, { label: 'Lap times, in seconds' });
      s += X.frame(t, 0);
      const ends = (r, d) => (r === 0 || r === d.n - 1 ? W.GREEN_D : null);
      s += X.leaves(t, 'left', {
        at: () => -1,
        hl: (r, v) => {
          if (t > t1f && t < t2) return v === F.modes[0] ? W.GREEN_D : null;
          if (t > t2c && t < t2s && t > (tC[r] ?? 1e9))
            return r === F.middle[0] - 1 ? W.GREEN_D : W.BRASS;
          return t > t3f && t < t4 ? ends(r, F) : null;
        },
      });
      s += X.leaves(t, 'right', {
        at: () => -1,
        hl: (r, v) => {
          if (t > t1s && t < t2) return v === Q.modes[0] ? W.GREEN_D : null;
          if (t > t2h && t < t3) {
            if (r + 1 > Q.middle[1] || t < t2h + r * 0.2) return null; // count along to the two middle leaves
            return r + 1 >= Q.middle[0] ? W.GREEN_D : W.SKY_D;
          }
          return t > t3s && t < t4 ? ends(r, Q) : null;
        },
      });
      s += g(
        W.fadeIn(t, tRead) * (1 - W.fadeIn(t, t1)),
        `<path d="M 760 560 H 480 m 26 -20 l -26 20 l 26 20 M 940 560 H 1220 m -26 -20 l 26 20 l -26 20" fill="none" stroke="${W.GREEN_D}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
      );
      // one line of working at a time
      const work = (at, out, txt, col = W.INK) =>
        ink(t, at, 1030, 600, txt, { anchor: 'middle', j: 1, size: 58, fill: col, out });
      // a working whose result waits until the voice says it
      const sum = (at, out, left, res, right, col) => {
        const x = 1030 - HUD.tw(left + right, 58) / 2;
        const o = { j: 1, size: 58, fill: col, out };
        return ink(t, at, x, 600, left, o) + ink(t, res, x + HUD.tw(left, 58), 600, right, o);
      };
      s += work(t1, t1f, 'Mode: the most common value');
      s +=
        work(t1f, t1s, `${F.modes[0]} seconds appears twice`, W.SKY_D) +
        work(t1s, t2, `${Q.modes[0]} seconds appears three times`, W.BRASS_D);
      s += work(t2, t2n, 'Median: the middle value');
      s += work(t2n, t2s, `${F.n} laps: the ${F.middle[0]}th value is the middle`, W.SKY_D);
      s += work(
        t2s,
        t2t,
        `${Q.n} laps: halfway between the ${Q.middle[0]}th and ${Q.middle[1]}th`,
        W.BRASS_D,
      );
      s += sum(
        t2t,
        t3,
        `halfway between ${Q.ordered[5]} and ${Q.ordered[6]} `,
        t2r,
        `is ${Q.median} seconds`,
        W.BRASS_D,
      );
      s += work(t3, t3f, 'Range: largest − smallest');
      s +=
        sum(
          t3f,
          t3s,
          `${F.max} − ${F.min} `,
          S.said('is twenty', t3f),
          `= ${F.range} seconds`,
          W.SKY_D,
        ) +
        sum(
          t3s,
          t4,
          `${Q.max} − ${Q.min} `,
          S.said('is eleven', t3s),
          `= ${Q.range} seconds`,
          W.BRASS_D,
        );
      s += work(t4, t4f, 'Mean: total ÷ how many');
      s +=
        sum(
          t4f,
          t4s,
          `${F.total} ÷ ${F.n} `,
          S.said('is forty-eight', t4f),
          `= ${F.mean} seconds`,
          W.SKY_D,
        ) +
        sum(
          t4s,
          null,
          `${Q.total} ÷ ${Q.n} `,
          S.said('is fifty-four', t4s),
          `= ${Q.mean} seconds`,
          W.BRASS_D,
        );
      // the answers, kept in a table
      const from = [0, t1, t2, t3, t4, 1e9];
      const when = [
        [tEach, t1f, t2f, S.said('is twenty', t3f), S.said('is forty-eight', t4f)],
        [tEach, t1s, t2r, S.said('is eleven', t3s), S.said('is fifty-four', t4s)],
      ];
      s += table(t, {
        x: 330,
        y: 650,
        rh: 100,
        hh: 72,
        size: 66,
        hs: 40,
        cols: [
          { w: 330, head: 'Team', at: tEach },
          { w: 270, head: 'Mode', at: tCols[0] },
          { w: 270, head: 'Median', at: tCols[1] },
          { w: 270, head: 'Range', at: tCols[2] },
          { w: 270, head: 'Mean', at: tCols[3] },
        ],
        rows: [F, Q].map((d) => [
          d.name,
          ...[d.modes[0], d.median, d.range, d.mean].map((v) => `${v} s`),
        ]),
        at: (r, c) => when[r][c],
        col: (r) => (r ? W.BRASS_D : W.SKY_D),
        hl: (r, c) => (c > 0 && t > from[c] && t < from[c + 1] ? W.BRASS_L : null),
      });
      s += Board.kid(
        t,
        'yassir',
        by(t, [
          [0, P('point', 'explaining', 25)],
          [t2, P('count', 'determined', 25)],
          [t3, P('point', 'happy', 25)],
        ]),
        { x: 170, a: 0.3 },
      );
      return s;
    },
  });
})();
