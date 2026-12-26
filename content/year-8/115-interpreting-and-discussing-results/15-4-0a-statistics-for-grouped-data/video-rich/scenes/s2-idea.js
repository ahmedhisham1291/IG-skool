// Scene 2, the idea: Nadeen's grouped table, one statistic at a time. Modal class interval: the
// greatest frequency (8), so 4 to under 8. Median: 20 values, between the 10th and 11th; running
// totals 3, 11, so the same class. Range: highest possible 16 minus lowest possible 0.
// Board mode: the table on the left, the three answers on the right, the range line below.
(() => {
  const W = Work;
  const { P, H, by, ink } = St;
  const { J } = Tb;
  const B = D.bus;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tDelay = S.said('the delay in minutes'),
        tFreq = S.said('and the frequency'),
        rows = [
          S.said('Zero to under four'),
          S.said('Four to under eight: eight'),
          S.said('Eight to under twelve'),
          S.said('Twelve to under sixteen'),
        ],
        num = [
          S.said('three mornings'),
          S.said('eight.', rows[1] + 0.9),
          S.said('five.', rows[2]),
          S.said('four.', rows[3]),
        ],
        tMode = S.said('First, the mode'),
        tGreat = S.said('The greatest frequency is eight'),
        tSo = S.said('so the modal class'),
        tMed = S.said('Next, the median'),
        tHalf = S.said('so the median is halfway'),
        tRun = S.said('Keep a running total'),
        tR1 = S.said('After the first class'),
        tR2 = S.said('and after the second class'),
        tBoth = S.said('So the tenth'),
        tMedIn = S.said('The median is in the class'),
        tRange = S.said('Now the range'),
        tHigh = S.said('The highest possible'),
        tLow = S.said('The lowest possible'),
        tMinus = S.said('Sixteen minus zero'),
        tEst = S.said('That is an estimate');
      let s = Board.board(t, { label: 'School bus: 20 mornings' });
      s += Tb.table(t, {
        x: 88,
        y: 120,
        rows: 4,
        rh: 100,
        size: 60,
        headH: 120,
        cols: [
          {
            w: Tb.room(t, tRun - 0.7, 540, 400),
            head: ['Delay, d', '(minutes)'],
            a: tDelay,
            cells: B.label,
            at: (i) => rows[i],
          },
          {
            w: Tb.room(t, tRun - 0.7, 370, 250),
            head: ['Frequency'],
            a: tFreq,
            cells: B.freq,
            at: (i) => num[i],
          },
          {
            w: 260,
            head: ['Running', 'total'],
            a: tRun,
            col: W.BRASS_D,
            cells: B.running,
            at: (i) => [tR1 + 0.8, tR2 + 0.8, tBoth + 0.2, tBoth + 0.4][i],
          },
        ],
        lit: [
          { col: 1, from: tMode + 1.2, to: tGreat },
          { row: B.modal, from: tGreat, to: tMed },
          { row: 0, from: tR1, to: tR2 - 0.6 },
          { row: 1, from: tR2, to: tRange },
          { row: 3, col: 0, from: tHigh, to: tLow },
          { row: 0, col: 0, from: tLow, to: tMinus },
        ],
      });
      // the three answers
      const X = 1090;
      const block = (a, end, y, h) =>
        t > a
          ? `<rect x="${X - 40}" y="${y}" width="790" height="${h}" rx="22" fill="${t < end ? '#FBF4E6' : '#F5F7FA'}" stroke="${t < end ? W.BRASS : W.LINE}" stroke-width="3" opacity="${W.fadeIn(t, a).toFixed(3)}"/>`
          : '';
      s += block(tMode, tMed, 60, 220);
      s += ink(t, tMode + 0.3, X, 122, 'Modal class interval', J(50, W.SKY_D));
      s += ink(t, tMode + 2, X, 176, 'the class with the greatest frequency', { size: 38 });
      s += ink(t, tSo, X, 250, `${B.label[B.modal]} minutes`, J(62));
      s += block(tMed, tRange, 304, 272);
      s += ink(t, tMed + 0.3, X, 366, 'Median', J(50, W.SKY_D));
      s += ink(t, tHalf - 0.6, X, 420, `${B.n} values: halfway between the`, { size: 38 });
      s += ink(t, tHalf + 1, X, 468, `${B.places[0]}th and the ${B.places[1]}th`, { size: 38 });
      s += ink(t, tMedIn, X, 546, `in ${B.label[B.medianIn[0]]}`, J(62));
      s += block(tRange, S.dur, 600, 320);
      s += ink(t, tRange + 0.3, X, 662, 'Range', J(50, W.SKY_D));
      s += ink(t, tHigh, X, 720, `highest possible value: ${B.high}`, { size: 38 });
      s += ink(t, tLow, X, 768, `lowest possible value: ${B.low}`, { size: 38 });
      s += ink(t, tMinus, X, 846, `${B.high} − ${B.low} = ${B.range} minutes`, J(62));
      s += ink(t, tEst, X, 900, 'an estimate', J(42, W.BRASS_D));
      // the classes on a number line, for the range
      const x0 = 130,
        x1 = 950,
        y = 800;
      const XV = (v) => x0 + ((x1 - x0) * (v - B.low)) / B.range;
      const k = W.fadeIn(t, tRange, 0.5);
      if (k > 0) {
        let a = `<path d="M ${x0} ${y} H ${x1}" stroke="${W.INK}" stroke-width="6"/>`;
        [...B.starts, B.high].forEach((v) => {
          const end = (v === B.high && t > tHigh) || (v === B.low && t > tLow);
          a += `<path d="M ${XV(v)} ${y - 18} V ${y + 18}" stroke="${W.INK}" stroke-width="5"/>`;
          a += HUD.T(XV(v), y + 76, String(v), { size: 52, fill: end ? W.BRASS_D : W.INK });
          if (end)
            a += `<circle cx="${XV(v)}" cy="${y}" r="17" fill="${W.BRASS}" stroke="${W.INK}" stroke-width="4"/>`;
        });
        if (t > tMinus) {
          const u = K.ease.io(K.prog(t, tMinus, 0.8));
          a += `<path d="M ${x0} ${y - 50} H ${x0 + (x1 - x0) * u}" stroke="${W.BRASS}" stroke-width="8" stroke-linecap="round"/>`;
          if (u > 0.95)
            a += HUD.T((x0 + x1) / 2, y - 74, `${B.range} minutes`, { size: 46, fill: W.BRASS_D });
        }
        s += `<g opacity="${k.toFixed(3)}">${a}</g>`;
      }
      s += Board.kid(t, 'nadeen', H('clipboard', 'explaining', 25), {
        x: 1500,
        h: 300,
        y: 900,
        a: 0.2,
        out: tMode - 0.4,
      });
      s += Board.kid(t, 'hana', by(t, [[0, P('count', 'thinking', 20)]]), {
        x: 560,
        a: tHalf,
        out: tRange - 0.4,
      });
      return s;
    },
  });
})();
