// Scene 5, three common mistakes on the first table: the start of each class (mean 6, too small),
// dividing by the 4 classes (40 minutes, though no bus was 16 minutes late), and the last class
// taken as the modal class. Three columns, one at a time; each wrong line gets its correction.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const { J } = Tb;
  const B = D.bus;
  const X = [88, 684, 1280],
    CW = 560;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const m1 = S.said('Mistake one'),
        tStarts = S.said('Zero, four, eight, twelve'),
        tSix = S.said('His mean comes out'),
        tSmall = S.said('The start is the smallest'),
        tUse = S.said('Use the midpoints'),
        m2 = S.said('Mistake two'),
        tFour = S.said('because there are four'),
        tForty = S.said('One hundred and sixty divided'),
        tNever = S.said('But the bus was never'),
        tBelongs = S.said('The total belongs'),
        tBy20 = S.said('so divide by twenty'),
        m3 = S.said('Mistake three'),
        tLast = S.said('because it has the largest'),
        tMeans = S.said('Mode means most common'),
        tLook = S.said('Look for the greatest');
      let s = Board.board(t, { label: 'Three common mistakes' });
      const at = [m1, m2, m3],
        end = [m2, m3, S.dur];
      ['Using the starts', 'Dividing by 4', 'The largest values'].forEach((h, i) => {
        const k = W.fadeIn(t, at[i], 0.4);
        if (k <= 0) return;
        const on = t < end[i];
        s += `<g opacity="${k.toFixed(3)}"><rect x="${X[i]}" y="110" width="${CW}" height="810" rx="24" fill="${on ? '#FFFDF8' : '#F5F7FA'}" stroke="${on ? W.BRASS : W.LINE}" stroke-width="${on ? 4 : 2}"/>${HUD.T(X[i] + 28, 180, `${i + 1}  ${h}`, { anchor: 'start', size: 46, fill: W.INK })}</g>`;
      });
      // 1: the starts and the midpoints of the four classes on a number line
      const x0 = X[0] + 40,
        XV = (v) => x0 + (480 * v) / B.high,
        yl = 330;
      if (t > m1) {
        let a = `<path d="M ${x0} ${yl} H ${x0 + 480}" stroke="${W.INK}" stroke-width="6"/>`;
        [...B.starts, B.high].forEach(
          (v) =>
            (a += `<path d="M ${XV(v)} ${yl - 16} V ${yl + 16}" stroke="${W.INK}" stroke-width="4"/>${HUD.T(XV(v), yl + 66, String(v), { size: 42, fill: W.INK })}`),
        );
        s += `<g opacity="${W.fadeIn(t, m1).toFixed(3)}">${a}</g>`;
        B.starts.forEach((v, i) => {
          const k = W.fadeIn(t, tStarts + i * 0.4, 0.3) * (1 - 0.6 * W.fadeIn(t, tUse, 0.4));
          s += `<circle cx="${XV(v)}" cy="${yl}" r="15" fill="${W.RED_D}" opacity="${k.toFixed(3)}"/>`;
        });
        B.mid.forEach((v, i) => {
          const k = W.fadeIn(t, tUse + i * 0.12, 0.3);
          s += `<circle cx="${XV(v)}" cy="${yl}" r="${(16 * k).toFixed(1)}" fill="${W.GREEN_D}"/>`;
          s += ink(t, tUse + i * 0.12, XV(v), yl - 32, String(v), {
            anchor: 'middle',
            ...J(40, W.GREEN_D),
          });
        });
      }
      s += ink(
        t,
        tSix,
        X[0] + 28,
        500,
        `✗  ${B.startTotal} ÷ ${B.n} = ${B.startTotal / B.n}`,
        J(56, W.RED_D),
      );
      s += ink(t, tSmall, X[0] + 28, 580, 'The start is the smallest', { size: 38 });
      s += ink(t, tSmall, X[0] + 28, 628, 'possible value in its class.', { size: 38 });
      s += ink(t, tSmall + 2, X[0] + 28, 690, 'So 6 is too small.', J(42, W.RED_D));
      s += ink(t, tUse, X[0] + 28, 800, 'Use the midpoints:', J(42, W.GREEN_D));
      s += ink(
        t,
        tUse + 0.5,
        X[0] + 28,
        880,
        `✓  ${B.total} ÷ ${B.n} = ${B.mean}`,
        J(60, W.GREEN_D),
      );
      // 2: four classes against twenty mornings
      if (t > tFour)
        B.label.forEach((_, i) => {
          const k = W.fadeIn(t, tFour + i * 0.15, 0.3) * (1 - 0.65 * W.fadeIn(t, tBelongs, 0.4));
          s += `<rect x="${X[1] + 40 + i * 122}" y="240" width="108" height="64" rx="12" fill="#FBEAEA" stroke="${W.RED_D}" stroke-width="4" opacity="${k.toFixed(3)}"/>`;
        });
      if (t > tBelongs)
        for (let i = 0; i < B.n; i++)
          s += `<circle cx="${X[1] + 62 + (i % 10) * 48}" cy="${346 + Math.floor(i / 10) * 48}" r="${(18 * W.fadeIn(t, tBelongs + i * 0.05, 0.25)).toFixed(1)}" fill="${W.GREEN_D}"/>`;
      s += ink(
        t,
        tForty,
        X[1] + 28,
        500,
        `✗  ${B.total} ÷ ${B.classes.length} = ${B.byClasses} min`,
        J(56, W.RED_D),
      );
      s += ink(t, tNever, X[1] + 28, 580, 'But every morning was', { size: 38 });
      s += ink(t, tNever, X[1] + 28, 628, `less than ${B.high} minutes late.`, { size: 38 });
      s += ink(t, tBelongs, X[1] + 28, 752, 'The total belongs to all', J(42, W.GREEN_D));
      s += ink(t, tBelongs, X[1] + 28, 802, `${B.n} mornings:`, J(42, W.GREEN_D));
      s += ink(t, tBy20, X[1] + 28, 880, `✓  ${B.total} ÷ ${B.n} = ${B.mean}`, J(60, W.GREEN_D));
      // 3: the frequencies, the last class against the greatest one
      if (t > m3) {
        const bx = X[2] + 40,
          by0 = 550,
          u = 34,
          bw = 118;
        let a = `<path d="M ${bx - 6} ${by0} H ${bx + bw * 4 + 6}" stroke="${W.INK}" stroke-width="5"/>`;
        B.freq.forEach((v, i) => {
          const bad = i === 3 && t > m3 + 0.6,
            good = i === B.modal && t > tLook;
          a += `<rect x="${bx + i * bw}" y="${by0 - v * u}" width="${bw}" height="${v * u}" fill="${good ? '#BFE5D8' : bad ? '#F6CFCF' : '#D5E4F2'}" stroke="${good ? W.GREEN_D : bad ? W.RED_D : W.INK}" stroke-width="4"/>`;
          a += HUD.T(bx + i * bw + bw / 2, by0 - v * u - 14, String(v), {
            size: 44,
            fill: good ? W.GREEN_D : bad ? W.RED_D : W.INK,
          });
        });
        [...B.starts, B.high].forEach(
          (v, i) => (a += HUD.T(bx + i * bw, by0 + 48, String(v), { size: 38, fill: W.INK2 })),
        );
        s += `<g opacity="${W.fadeIn(t, m3 + 0.2).toFixed(3)}">${a}</g>`;
      }
      s += ink(t, tLast, X[2] + 28, 680, `✗  ${B.label[3]}`, J(52, W.RED_D));
      s += ink(t, tMeans, X[2] + 28, 752, 'Mode means most common:', J(38, W.GREEN_D));
      s += ink(
        t,
        tLook,
        X[2] + 28,
        802,
        `greatest frequency, ${B.freq[B.modal]}`,
        J(38, W.GREEN_D),
      );
      s += ink(t, tLook + 0.5, X[2] + 28, 880, `✓  ${B.label[B.modal]}`, J(60, W.GREEN_D));
      // the first table, where the later columns will come
      const kt = 1 - W.fadeIn(t, m2 - 0.4, 0.4);
      if (kt > 0)
        s += `<g opacity="${kt.toFixed(3)}">${Tb.table(t, {
          x: X[1],
          y: 110,
          rows: 4,
          rh: 100,
          size: 58,
          headH: 110,
          cols: [
            { w: 440, head: ['Delay, d', '(minutes)'], a: 0.2, cells: B.label },
            { w: 330, head: ['Frequency'], a: 0.2, cells: B.freq },
            {
              w: 386,
              head: ['Start of', 'the class'],
              a: m1,
              col: W.RED_D,
              cells: B.starts,
              at: (i) => tStarts + i * 0.4,
            },
          ],
        })}</g>`;
      // Mohamed, under the table, then in the empty column
      s += Board.kid(
        t,
        'mohamed',
        by(t, [
          [0, P('armsFolded', 'smug', -25)],
          [tSmall, P('puzzled', 'puzzled', -25)],
        ]),
        { x: 1262, h: 260, y: 930, a: 0.2, out: m2 - 0.2 },
      );
      s += Board.kid(
        t,
        'mohamed',
        by(t, [
          [0, P('count', 'smug', -25)],
          [tNever, P('oops', 'oops', -25)],
        ]),
        { x: 1560, h: 260, y: 900, a: m2 + 0.3, out: m3 - 0.3 },
      );
      return s;
    },
  });
})();
