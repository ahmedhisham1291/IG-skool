// Scene 5, Hussein's three charts and what is wrong with each: numbers for groups of different
// sizes (South looks bigger every time), one pie chart of both campuses mixed (44 walkers, from
// where?), and two pie charts to compare totals (50 or 80, the circle looks the same).
// Three columns, one at a time; the data table stands where the later columns will come.
(() => {
  const W = Work;
  const { P, ink } = St;
  const { J } = Cp;
  const { north: N, south: Z, ways, mixed } = D;
  const mid = { anchor: 'middle' };
  const X = [88, 684, 1280],
    CW = 560;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tDown = S.said('Rehab takes them'),
        m1 = S.said('Mistake one'),
        tBig = S.said('South is the bigger'),
        tLooks = S.said('so it looks bigger'),
        tFor = S.said('For groups of different'),
        tPct = S.said('Use percentage bars'),
        m2 = S.said('Mistake two'),
        t44 = S.said('Forty-four walkers'),
        tWhich = S.said('But from which'),
        tDual = S.said('Use a dual bar'),
        tOr = S.said('or two pie charts'),
        m3 = S.said('Mistake three'),
        tOnly = S.said('A pie chart only'),
        tSame = S.said('Fifty students or eighty'),
        tCircle = S.said('the circle looks'),
        tTot = S.said('For totals, use');
      let s = Board.board(t, { label: "Hussein's three charts" });
      const at = [m1, m2, m3],
        end = [m2, m3, S.dur];
      ['1  Numbers only', '2  One pie for both', '3  Two pies for totals'].forEach((h, i) => {
        const k = W.fadeIn(t, at[i], 0.4);
        if (k <= 0) return;
        s += Cp.panel(X[i], 110, CW, 810, k, t < end[i]);
        s += ink(t, at[i], X[i] + 28, 178, h, J(46));
      });
      const bad = (a, i, y, l) => ink(t, a, X[i] + 28, y, l, J(38, W.RED_D));
      const good = (a, i, y, l, size = 50) => ink(t, a, X[i] + 28, y, l, J(size, W.GREEN_D));
      // 1: numbers side by side
      const k1 = W.fadeIn(t, m1 + 0.3, 0.4);
      if (k1 > 0) {
        const o = {
          ...Ch.BIG,
          x: X[0] + 90,
          y: 500,
          w: 440,
          h: 260,
          max: 40,
          tick: 20,
          labels: ways,
        };
        const g = () => K.ease.io(K.prog(t, m1 + 0.6, 0.8));
        s += Ch.axes(o, k1);
        s += `<g opacity="${k1.toFixed(3)}">${Ch.dual(o, N.freq, Z.freq, g, g)}</g>`;
        Z.freq.forEach((v, i) => {
          const cx = o.x + (o.w / 3) * (i + 0.66);
          s += ink(t, tLooks + i * 0.2, cx, Ch.yOf(o, v) - 12, '▲', {
            ...mid,
            size: 34,
            fill: W.RED_D,
          });
        });
      }
      s += bad(tBig, 0, 630, '✗  South is the bigger group,');
      s += bad(tLooks, 0, 678, 'so it looks bigger every time.');
      s += good(tFor, 0, 780, 'Compare proportions:', 42);
      s += good(tPct, 0, 856, '✓  Percentage bars');
      // 2: one pie of everybody
      const k2 = W.fadeIn(t, m2 + 0.3, 0.4);
      if (k2 > 0) {
        const sweep = K.ease.io(K.prog(t, m2 + 0.4, 1));
        s += `<g opacity="${k2.toFixed(3)}">${Ch.pie(X[1] + 200, 384, 160, mixed, sweep, { cols: Cp.WAY })}</g>`;
        ways.forEach((w, j) => {
          s += Cp.key(X[1] + 400, 320 + j * 70, [[w, Cp.WAY[j]]], k2, 38);
        });
        s += ink(t, t44, X[1] + 276, 366, String(mixed[0]), { ...mid, ...J(60, '#FFFFFF') });
      }
      s += bad(t44, 1, 630, `✗  ${mixed[0]} walkers.`);
      s += bad(tWhich, 1, 678, 'From North or from South?');
      s += good(tDual, 1, 780, '✓  Dual bar chart');
      s += good(tOr, 1, 850, 'or two pie charts');
      // 3: two pies of the same size
      const k3 = W.fadeIn(t, m3 + 0.4, 0.4);
      if (k3 > 0)
        [N, Z].forEach((c, i) => {
          const cx = X[2] + 150 + i * 262;
          s += `<g opacity="${k3.toFixed(3)}">${Ch.pie(cx, 350, 118, c.freq, 1, { cols: Cp.WAY })}</g>`;
          s += ink(t, m3 + 0.4, cx, 520, c.name, { ...mid, ...J(42, i ? Cp.ST : Cp.NC) });
          s += ink(t, tSame + i * 0.9, cx, 566, `${c.n} students`, { ...mid, size: 36 });
        });
      s += bad(tOnly, 2, 640, '✗  A pie shows proportions,');
      s += bad(tCircle, 2, 688, 'not the total.');
      s += good(tTot, 2, 780, '✓  Compound');
      s += good(tTot, 2, 850, 'bar chart');
      // the data, where the later columns will come
      const kt = 1 - W.fadeIn(t, m2 - 0.4, 0.4);
      if (kt > 0 && t > m1 - 0.4)
        s += `<g opacity="${kt.toFixed(3)}">${Cp.table(t, {
          x: 700,
          y: 150,
          w0: 240,
          w: 222,
          rh: 120,
          size: 58,
          total: true,
          a: m1 - 0.4,
          nameAt: [m1 - 0.4, m1 - 0.4],
          cell: (r, c) => [String((r ? [...Z.freq, Z.n] : [...N.freq, N.n])[c]), m1 - 0.4],
          lit: [[1, null, tBig, tFor]],
        })}</g>`;
      // before the first mistake: the three charts on the wall, crossed out as they come down
      const kw = 1 - W.fadeIn(t, m1 - 0.5, 0.4);
      if (kw > 0) {
        let a = '';
        [0, 1, 2].forEach((i) => {
          const x = 170 + i * 560;
          a += `<rect x="${x}" y="150" width="460" height="400" rx="12" fill="#F5F7FA" stroke="#8A5A2B" stroke-width="10"/>`;
          if (i === 0)
            a += [90, 120, 100, 200, 50, 120]
              .map(
                (h, j) =>
                  `<rect x="${x + 50 + j * 56 + Math.floor(j / 2) * 20}" y="${500 - h}" width="54" height="${h}" fill="${j % 2 ? Cp.SC : Cp.NC}" stroke="${W.INK}" stroke-width="3"/>`,
              )
              .join('');
          if (i === 1) a += Ch.pie(x + 230, 350, 150, mixed, 1, { cols: Cp.WAY });
          if (i === 2)
            a +=
              Ch.pie(x + 130, 350, 90, N.freq, 1, { cols: Cp.WAY }) +
              Ch.pie(x + 330, 350, 90, Z.freq, 1, { cols: Cp.WAY });
          const u = K.prog(t, tDown + 0.3 + i * 0.5, 0.3);
          if (u > 0)
            a += `<path d="M ${x + 40} 190 L ${x + 40 + 380 * u} ${190 + 320 * u}" stroke="${W.RED_D}" stroke-width="18" stroke-linecap="round"/>`;
        });
        s += `<g opacity="${kw.toFixed(3)}">${a}</g>`;
      }
      s += Board.kid(t, 'hussein', P('present', 'proud', -25), {
        x: 700,
        h: 260,
        a: 0.2,
        out: tDown - 0.1,
      });
      s += Board.kid(t, 'rehab', P('handsOnHips', 'deadpan', -25), {
        x: 1260,
        h: 260,
        a: tDown + 0.2,
        out: m2 - 0.4,
      });
      s += Board.kid(t, 'hussein', P('puzzled', 'puzzled', -25), {
        x: 1560,
        h: 260,
        a: t44,
        out: m3 - 0.4,
      });
      return s;
    },
  });
})();
