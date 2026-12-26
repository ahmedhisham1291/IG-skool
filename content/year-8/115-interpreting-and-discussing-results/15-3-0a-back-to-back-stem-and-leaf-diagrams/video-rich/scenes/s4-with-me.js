// Scene 4, comparing with two sentences. The Sharks' median is higher (55 against 47), but these
// are times: higher is slower, so on average the Falcons were faster. The Sharks' range is smaller
// (11 against 20), so they were more consistent.
(() => {
  const W = Work;
  const { P, by, ink, g, table } = St;
  const F = D.falcons,
    Q = D.sharks;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tTwo = S.said('You need two'),
        tAvg = S.said('One about an average'),
        tHi = S.said('The Sharks have the higher'),
        tAgree = S.said('The means agree'),
        tStop = S.said('But stop'),
        tSlow = S.said('A higher time'),
        tSo = S.said('So, on average'),
        tRan = S.said('One about the range'),
        tSm = S.said('The Sharks have the smaller'),
        tCon = S.said('So the Sharks were'),
        tClose = S.said('Their lap times'),
        tAlways = S.said('Always finish'),
        tF = S.said('faster', tAlways),
        tC = S.said('more consistent', tAlways);
      let s = Board.board(t, { label: 'Compare the two teams' });
      s += table(t, {
        x: 90,
        y: 120,
        rh: 96,
        hh: 72,
        size: 64,
        hs: 38,
        cols: [
          { w: 270, head: 'Team', at: 0 },
          { w: 190, head: 'Median', at: 0 },
          { w: 190, head: 'Mean', at: 0 },
          { w: 190, head: 'Range', at: 0 },
        ],
        rows: [F, Q].map((d) => [d.name, `${d.median} s`, `${d.mean} s`, `${d.range} s`]),
        at: () => 0,
        col: (r) => (r ? W.BRASS_D : W.SKY_D),
        hl: (r, c) =>
          (c === 1 && t > tHi && t < tRan) ||
          (c === 2 && t > tAgree && t < tRan) ||
          (c === 3 && t > tRan && t < tAlways)
            ? W.BRASS_L
            : null,
      });
      // one lap each, at the team's median time: the higher time is still on the track
      const kT = W.fadeIn(t, tStop);
      if (kT > 0) {
        const go = K.clamp((t - tSlow) / 3.4);
        const X0 = 1090,
          L = 590;
        const fx = X0 + L * go,
          qx = X0 + (L * go * F.median) / Q.median;
        let a = Draw.track(980, 1840, 258, 330);
        a += `<rect x="1786" y="93" width="20" height="330" fill="#FFFFFF" stroke="#0A1A30" stroke-width="3"/>`;
        a +=
          Draw.kart(fx, 238, 0.58, '#3498DB', fx * 2) + Draw.kart(qx, 406, 0.58, '#C9A35B', qx * 2);
        a += HUD.timedPill(t, 1150, 135, `${F.median} s: faster`, tSlow + 1.6, {
          tone: 'sky',
          size: 42,
        });
        a += HUD.timedPill(t, 1150, 302, `${Q.median} s: slower`, tSlow + 1.6, {
          tone: 'brass',
          size: 42,
        });
        s += g(kT, a);
      }
      const box = (at, y, col, pale) =>
        g(
          W.fadeIn(t, at),
          `<rect x="300" y="${y}" width="1530" height="186" rx="22" fill="${pale}" stroke="${col}" stroke-width="4"/>`,
        );
      s += ink(t, tTwo, 1010, 200, 'Two sentences.', { j: 1, size: 72, out: tStop });
      s += ink(t, tAvg, 1010, 300, 'One about an average:', {
        j: 1,
        size: 60,
        fill: W.SKY_D,
        out: tStop,
      });
      s += ink(t, tHi, 1010, 385, `medians ${F.median} s and ${Q.median} s`, {
        j: 1,
        size: 56,
        out: tStop,
      });
      s += ink(t, tAgree, 1010, 465, `means ${F.mean} s and ${Q.mean} s: the same story`, {
        j: 1,
        size: 48,
        out: tStop,
      });
      s += box(tAvg, 520, W.SKY_D, W.SKY_L);
      s += ink(t, tAvg, 340, 592, 'Average', { size: 40, fill: W.INK2 });
      s += ink(
        t,
        tHi,
        560,
        594,
        `The Sharks’ median is higher: ${Q.median} s against ${F.median} s.`,
        {
          j: 1,
          size: 52,
        },
      );
      s += ink(t, tSo, 560, 670, 'So, on average, the Falcons were faster.', {
        j: 1,
        size: 56,
        fill: W.SKY_D,
      });
      s += box(tRan, 730, W.BRASS_D, W.BRASS_L);
      s += ink(t, tRan, 340, 802, 'Range', { size: 40, fill: W.INK2 });
      s += ink(
        t,
        tSm,
        560,
        804,
        `The Sharks’ range is smaller: ${Q.range} s against ${F.range} s.`,
        {
          j: 1,
          size: 52,
        },
      );
      s += ink(t, tCon, 560, 880, 'So the Sharks were more consistent.', {
        j: 1,
        size: 56,
        fill: W.BRASS_D,
      });
      const J = (txt) => HUD.tw(txt, 56);
      const under = (at, before, word, y) =>
        g(
          W.fadeIn(t, at),
          `<path d="M ${(560 + J(before)).toFixed(0)} ${y} h ${J(word).toFixed(0)}" stroke="${W.GREEN_D}" stroke-width="8" stroke-linecap="round"/>`,
        );
      s +=
        under(tF, 'So, on average, the Falcons were ', 'faster', 690) +
        under(tC, 'So the Sharks were ', 'more consistent', 900);
      s += Board.kid(
        t,
        'ahmed',
        by(t, [
          [0, P('celebrate', 'excited', 25)],
          [tStop, P('think', 'puzzled', 25)],
          [tSo, P('stand', 'oops', 25)],
          [tCon, P('thumbsUp', 'happy', 25)],
          [tClose, P('handsOnHips', 'proud', 25)],
        ]),
        { x: 170, a: tHi },
      );
      return s;
    },
  });
})();
