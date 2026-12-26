// Scene 2, building it: the stem 3, 4, 5 in the middle; the Sharks on the right (48 first), put in
// order; the Falcons on the left (38 first), put in order with the smallest leaf nearest the stem;
// row 4 read outwards 1, 3, 3, 6, 7, 9; a key for each side.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const F = D.falcons,
    Q = D.sharks;
  const X = Stem({
    cx: 850,
    y: 330,
    rh: 128,
    size: 92,
    step: 92,
    stems: [3, 4, 5],
    left: F,
    right: Q,
    first: { left: 38 },
  });
  const tens = (v) => Math.floor(v / 10);
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tFrom = S.said('The lap times go'),
        tTo = S.said('fifty-nine'),
        tStem = S.said('So the stem'),
        tR = S.said('The Sharks go'),
        t48 = S.said('Forty-eight'),
        tS4 = S.said('stem four', t48),
        tL8 = S.said('leaf eight', t48),
        tAll12 = S.said('Put in all twelve'),
        tOrdR = S.said('Then write the leaves'),
        tNear = S.said('with the smallest'),
        tL = S.said('The Falcons go'),
        t38 = S.said('Thirty-eight', tL),
        tL38 = S.said('leaf eight', t38),
        tAll11 = S.said('Put in all eleven'),
        tOrdL = S.said('Now put these'),
        tStill = S.said('The smallest leaf still'),
        tSo = S.said('So on the left'),
        tRow = S.said('Look at stem four'),
        tOut = S.said('From the stem outwards'),
        tBack = S.said('It looks backwards'),
        tKey = S.said('Last, each side'),
        tKF = S.said('For the Falcons, one'),
        tKFm = S.said('means forty-one'),
        tKS = S.said('For the Sharks, four'),
        tKSm = S.said('means forty-eight');
      const tSay = [];
      ['one', 'three', 'three', 'six', 'seven', 'nine'].forEach((w, i) =>
        tSay.push(S.said(w, i ? tSay[i - 1] + 0.02 : tOut)),
      );
      const row4 = F.ordered.findIndex((v) => tens(v) === 4); // the rank of the row's first leaf
      let s = Board.board(t, { label: 'Lap times, in seconds' });
      // the lists the leaves come from, in the order they were driven; ringed: the smallest and
      // the largest of all, then the time the voice is on
      const list = (d, x, y, w, col, pale, a, out, ring) => {
        const per = w > 700 ? 6 : 4,
          rows = Math.ceil(d.n / per);
        let q = `<rect x="${x}" y="${y}" width="${w}" height="${90 + rows * 76}" rx="22" fill="${pale}" stroke="${col}" stroke-width="4"/>`;
        q += HUD.T(x + 32, y + 62, `${d.name}: ${d.n} laps`, {
          anchor: 'start',
          size: 46,
          fill: col,
        });
        d.values.forEach((v, i) => {
          const px = x + (w / per) * ((i % per) + 0.5),
            py = y + 134 + Math.floor(i / per) * 76;
          const k = v === ring[0] ? W.fadeIn(t, ring[1]) : 0;
          q += g(
            k,
            `<circle cx="${px}" cy="${py - 19}" r="42" fill="#FFFFFF" stroke="${W.GREEN_D}" stroke-width="5"/>`,
          );
          q += HUD.T(px, py, String(v), { size: 54 });
        });
        return g(W.fadeIn(t, a) * (1 - W.fadeIn(t, out)), q);
      };
      s += list(F, 60, 250, 670, W.SKY_D, W.SKY_L, 0.3, tR - 0.4, [
        F.min,
        S.said('thirty-eight', tFrom),
      ]);
      s += list(Q, 1070, 250, 670, W.BRASS_D, W.BRASS_L, 0.3, tR - 0.4, [Q.max, tTo]);
      s += list(Q, 90, 250, 560, W.BRASS_D, W.BRASS_L, tR, tL - 0.4, [48, t48]);
      s += list(F, 1010, 670, 820, W.SKY_D, W.SKY_L, tL, tOrdL, [38, t38]);
      s += X.rowBand(4, 'left', W.fadeIn(t, tRow) * (1 - W.fadeIn(t, tKey)));
      s += X.frame(t, tStem, { right: tR, left: tL });
      s += X.leaves(t, 'right', {
        at: (i) => (i === 0 ? tL8 : tAll12 + 0.2 + i * 0.13),
        orderAt: tOrdR + 0.4,
        hl: (r, v) => {
          if (t > tL8 && t < tAll12) return v === 48 ? W.GREEN_D : null;
          return t > tNear + 0.4 && t < tL && (v === 48 || v === 50) ? W.GREEN_D : null;
        },
      });
      s += X.leaves(t, 'left', {
        at: (i) => (i === 0 ? tL38 : tAll11 + 0.2 + i * 0.13),
        orderAt: tOrdL + 0.4,
        hl: (r, v) => {
          if (t > tL38 && t < tAll11) return v === 38 ? W.GREEN_D : null;
          if (t > tStill + 0.6 && t < tSo)
            return F.ordered.findIndex((x) => tens(x) === tens(v)) === r ? W.GREEN_D : null;
          const j = tens(v) === 4 ? r - row4 : -1;
          return j >= 0 && t > tSay[j] && t < tKey ? W.GREEN_D : null;
        },
      });
      // the arrow: leaves get bigger as you go left
      s += g(
        W.fadeIn(t, tSo) * (1 - W.fadeIn(t, tRow)),
        `<path d="M 740 690 H 300 m 30 -24 l -30 24 l 30 24" fill="none" stroke="${W.SKY_D}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` +
          HUD.T(520, 770, 'bigger this way', { size: 54, fill: W.SKY_D }),
      );
      s += HUD.timedPill(t, 850, 740, 'Smallest leaf nearest the stem', tNear + 0.4, {
        tone: 'green',
        size: 54,
        out: tL,
      });
      s += HUD.timedPill(t, 1310, 740, 'Smallest leaf nearest the stem', tStill + 0.8, {
        tone: 'green',
        size: 46,
        out: tKey,
      });
      s += HUD.timedPill(t, 580, 740, 'Backwards, and correct', tBack + 0.2, {
        tone: 'sky',
        size: 50,
        out: tKey,
      });
      // first: what the stem is; then each side's first value
      s += ink(t, tFrom, 850, 740, `from ${F.min}`, {
        anchor: 'end',
        j: 1,
        size: 76,
        fill: W.SKY_D,
        out: tR,
      });
      s += ink(t, tTo - 0.2, 880, 740, `to ${Q.max} seconds`, {
        j: 1,
        size: 76,
        fill: W.BRASS_D,
        out: tR,
      });
      s += ink(t, tStem + 0.8, 865, 850, 'The stem is the tens: 3, 4, 5', {
        anchor: 'middle',
        j: 1,
        size: 60,
        out: tR,
      });
      const split = (x, v, [a, b, c, out]) =>
        ink(t, a, x, 750, `${v}:`, { j: 1, size: 84, out }) +
        ink(t, b, x + 180, 750, `stem ${tens(v)},`, { j: 1, size: 72, out }) +
        ink(t, c, x + 440, 750, `leaf ${v % 10}`, { j: 1, size: 72, fill: W.GREEN_D, out });
      s +=
        split(900, 48, [t48, tS4, tL8, tOrdR]) +
        split(330, 38, [t38, S.said('stem three', t38), tL38, tOrdL]);
      // a key for each side
      const key = (x, at, m, col, pale, a, b, v, who) =>
        g(
          W.fadeIn(t, at),
          `<rect x="${x}" y="660" width="740" height="230" rx="24" fill="${pale}" stroke="${col}" stroke-width="4"/>` +
            HUD.T(x + 40, 726, `Key: ${who}`, { anchor: 'start', size: 48, fill: col }) +
            HUD.T(x + 40, 838, a, { anchor: 'start', size: 84 }) +
            `<path d="M ${x + 112} 762 V 856" stroke="${W.INK}" stroke-width="5"/>` +
            HUD.T(x + 136, 838, b, { anchor: 'start', size: 84 }) +
            g(
              W.fadeIn(t, m),
              HUD.T(x + 224, 836, `means ${v} seconds`, { anchor: 'start', size: 58, fill: col }),
            ),
        );
      s += key(290, tKF, tKFm, W.SKY_D, W.SKY_L, '1', '4', 41, F.name);
      s += key(1080, tKS, tKSm, W.BRASS_D, W.BRASS_L, '4', '8', 48, Q.name);
      s += Board.kid(t, 'ahmed', H('pencil', 'happy', 25), { x: 170, a: tR, out: tL - 0.1 });
      s += Board.kid(
        t,
        'talia',
        by(t, [
          [0, H('pencil', 'happy', 25)],
          [tRow, P('point', 'explaining', 25)],
        ]),
        { x: 170, a: tL },
      );
      return s;
    },
  });
})();
