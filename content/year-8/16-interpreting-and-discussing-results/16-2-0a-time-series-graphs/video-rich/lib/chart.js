// The time series graph drawn step by step on a white sheet (axes, scale, points plotted one by
// one, straight lines joining them, title and axis labels), a change label on each line, the
// steepest line marked, and the read-up-and-across line of an estimate. Also the data table in
// exam style and the phone with its weekly report. All timed by the caller.
window.TS = (() => {
  const { ease, prog } = K;
  const { T } = HUD;
  const { INK, INK2, LINE, BRASS, BRASS_D, SKY_D, RED_D, GREEN_D } = Work;
  const f = (n) => n.toFixed(1);
  const fi = (t, a, d = 0.4) => (a == null ? 0 : ease.out(prog(t, a, d)));
  const g = (k, body) => (k <= 0.001 ? '' : `<g opacity="${k.toFixed(3)}">${body}</g>`);

  // Geometry of a graph: o.x, o.y (top left of the plot area), o.w, o.h, o.n points,
  // o.yMax, o.pad (space before the first and after the last point).
  function geo(o) {
    const pad = o.pad ?? 40;
    const X = (i) => o.x + pad + (i * (o.w - 2 * pad)) / (o.n - 1);
    const Y = (v) => o.y + o.h - (v / o.yMax) * o.h;
    return { X, Y };
  }

  // o: geometry, xs (labels), vals, yStep, yFmt, xLabel, yLabel, title, and times:
  // at.axes, at.scale, at.xLab, at.yLab, at.title, at.pts[i], at.join (lines drawn one by one
  // from it, 0.35 s each) or at.lines[i]; o.colour for points and lines.
  function graph(t, o) {
    const { X, Y } = geo(o);
    const at = o.at,
      col = o.colour || SKY_D;
    let s = '';
    const x0 = o.x,
      y0 = o.y + o.h,
      x1 = o.x + o.w;
    // grid and axes
    const ka = fi(t, at.axes, 0.6);
    if (ka > 0) {
      let gr = '';
      for (let v = o.yStep; v <= o.yMax + 1e-9; v += o.yStep)
        gr += `<path d="M ${x0} ${f(Y(v))} H ${x1}" stroke="${LINE}" stroke-width="2"/>`;
      s += g(fi(t, at.scale ?? at.axes, 0.6), gr);
      const u = ease.io(prog(t, at.axes, 0.8));
      s += `<path d="M ${x0} ${y0} H ${f(x0 + (x1 - x0) * u)}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
      s += `<path d="M ${x0} ${y0} V ${f(y0 - (o.h + 10) * fi(t, at.scale ?? at.axes, 0.8))}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
    }
    // x labels with the axis, y labels with the scale
    const kx = fi(t, at.axes + 0.3, 0.5);
    if (kx > 0)
      s += g(
        kx,
        o.xs
          .map(
            (lab, i) =>
              `<path d="M ${f(X(i))} ${y0} v 12" stroke="${INK}" stroke-width="3"/>` +
              T(X(i), y0 + 46, String(lab), { size: o.fs || 30, fill: INK, weight: 500 }),
          )
          .join(''),
      );
    const ky = fi(t, at.scale ?? at.axes, 0.6);
    if (ky > 0) {
      let lab = '';
      for (let v = 0; v <= o.yMax + 1e-9; v += o.yStep)
        lab += T(x0 - 16, Y(v) + 10, o.yFmt ? o.yFmt(v) : String(v), {
          anchor: 'end',
          size: o.fs || 28,
          fill: INK,
          weight: 500,
        });
      s += g(ky, lab);
    }
    if (at.xLab != null)
      s += g(
        fi(t, at.xLab),
        T((x0 + x1) / 2, y0 + 96, o.xLabel, { fam: 'Inter', weight: 500, size: 28, fill: INK2 }),
      );
    if (at.yLab != null) {
      const cx = x0 - (o.yLabGap || 110),
        cy = o.y + o.h / 2;
      s += g(
        fi(t, at.yLab),
        `<g transform="translate(${cx},${cy}) rotate(-90)">${T(0, 0, o.yLabel, { fam: 'Inter', weight: 500, size: 28, fill: INK2 })}</g>`,
      );
    }
    if (at.title != null)
      s += g(fi(t, at.title), T((x0 + x1) / 2, o.y - 30, o.title, { size: 34, fill: INK }));
    // straight lines, then points on top
    for (let i = 0; i + 1 < o.vals.length; i++) {
      const a = at.lines ? at.lines[i] : at.join != null ? at.join + i * 0.35 : null;
      if (a == null || t < a) continue;
      const u = ease.io(prog(t, a, 0.4));
      const xa = X(i),
        ya = Y(o.vals[i]),
        xb = X(i + 1),
        yb = Y(o.vals[i + 1]);
      const hl = o.hl && o.hl.seg === i && t >= o.hl.a;
      const w = hl ? 9 : 5;
      s += `<path d="M ${f(xa)} ${f(ya)} L ${f(xa + (xb - xa) * u)} ${f(ya + (yb - ya) * u)}" stroke="${hl ? o.hl.col : col}" stroke-width="${w}" stroke-linecap="round"/>`;
    }
    o.vals.forEach((v, i) => {
      const a = at.pts[i];
      if (a == null || t < a) return;
      const k = fi(t, a, 0.35);
      const ring = o.ring && o.ring.i === i && t >= o.ring.a;
      if (ring)
        s += `<circle cx="${f(X(i))}" cy="${f(Y(v))}" r="${f(22 * fi(t, o.ring.a, 0.4))}" fill="none" stroke="${o.ring.col}" stroke-width="5"/>`;
      s += `<circle cx="${f(X(i))}" cy="${f(Y(v))}" r="${f(10 * k)}" fill="${col}" stroke="#fff" stroke-width="3"/>`;
      // the guide lines of the point being plotted: across from the value, up from the time
      if (o.guides && t < a + 1.4) {
        const kg = fi(t, a - 0.5, 0.4) * (1 - fi(t, a + 1.0, 0.4));
        s += g(
          kg,
          `<path d="M ${f(X(i))} ${y0} V ${f(Y(v))} H ${x0}" fill="none" stroke="${BRASS}" stroke-width="3" stroke-dasharray="8 8"/>`,
        );
      }
    });
    // change labels on the lines: o.chg = { a: [times], text: (d) => string }
    if (o.chg)
      o.chg.a.forEach((a, i) => {
        if (a == null || t < a) return;
        const d = o.vals[i + 1] - o.vals[i];
        const xm = (X(i) + X(i + 1)) / 2,
          ym = (Y(o.vals[i]) + Y(o.vals[i + 1])) / 2;
        const up = d > 0;
        const big = o.hl && o.hl.seg === i && t >= o.hl.a;
        const colr = big ? o.hl.col : up ? GREEN_D : RED_D;
        const txt = o.chg.text(d);
        const wv = HUD.tw(txt, 28) + 22;
        // beside the middle of the line, on its upper side: right of a falling line, left of a
        // rising one, so the label never sits on the line (flip[i]: the other side, under it)
        const side = (up ? -1 : 1) * (o.chg.flip && o.chg.flip[i] ? -1 : 1);
        const xc = xm + side * (wv / 2 + 14);
        const yy =
          ym - 6 + (o.chg.flip && o.chg.flip[i] ? 34 : 0) + (o.chg.dy ? o.chg.dy[i] || 0 : 0);
        s += g(
          fi(t, a, 0.35),
          `<rect x="${f(xc - wv / 2)}" y="${f(yy - 30)}" width="${f(wv)}" height="42" rx="12" fill="#fff" stroke="${colr}" stroke-width="${big ? 4 : 2.5}"/>` +
            T(xc, yy, txt, { size: 28, fill: colr }),
        );
      });
    // an estimate: up from the time to the line, then across to the value axis
    if (o.est && t >= o.est.a) {
      const xe = X(o.est.i),
        ye = Y(o.est.v);
      const u1 = ease.io(prog(t, o.est.a, 0.8)),
        u2 = ease.io(prog(t, o.est.a + 0.9, 0.8));
      s += `<path d="M ${f(xe)} ${y0} V ${f(y0 + (ye - y0) * u1)}" stroke="${RED_D}" stroke-width="4" stroke-dasharray="10 8"/>`;
      if (u2 > 0)
        s += `<path d="M ${f(xe)} ${f(ye)} H ${f(xe + (x0 - xe) * u2)}" stroke="${RED_D}" stroke-width="4" stroke-dasharray="10 8"/><circle cx="${f(xe)}" cy="${f(ye)}" r="8" fill="${RED_D}"/>`;
      if (o.est.label && t >= o.est.labelAt)
        s += g(
          fi(t, o.est.labelAt),
          `<rect x="${x0 + 10}" y="${f(ye - 52)}" width="${HUD.tw(o.est.label, 30) + 24}" height="44" rx="12" fill="#FBEAEA" stroke="${RED_D}" stroke-width="2.5"/>` +
            T(x0 + 22, ye - 20, o.est.label, { anchor: 'start', size: 30, fill: RED_D }),
        );
    }
    return s;
  }

  // A data table in exam style: a header column (o.h1, o.h2), then one column per value.
  // o.at[i] is when column i is written; o.mark = { i, a, col } rings a column.
  function table(t, o) {
    const { x, y, cw, hw } = o;
    const rh = o.rh || 56,
      size = o.size || 30;
    const k0 = fi(t, o.a, 0.5);
    if (k0 <= 0) return '';
    const n = o.xs.length,
      W = hw + n * cw;
    let s = `<rect x="${x}" y="${y}" width="${W}" height="${rh * 2}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`;
    s += `<path d="M ${x} ${y + rh} H ${x + W} M ${x + hw} ${y} V ${y + 2 * rh}" stroke="${INK}" stroke-width="2.5"/>`;
    s += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${hw - 3}" height="${2 * rh - 3}" fill="#EEF2F7"/>`;
    s += T(x + 16, y + rh / 2 + 10, o.h1, {
      anchor: 'start',
      fam: 'Inter',
      weight: 600,
      size: size - 4,
      fill: INK,
    });
    s += T(x + 16, y + rh * 1.5 + 10, o.h2, {
      anchor: 'start',
      fam: 'Inter',
      weight: 600,
      size: size - 4,
      fill: INK,
    });
    for (let i = 0; i < n; i++) {
      const cx = x + hw + i * cw;
      if (i > 0) s += `<path d="M ${cx} ${y} V ${y + 2 * rh}" stroke="${INK}" stroke-width="1.5"/>`;
      const a = o.at ? o.at[i] : o.a;
      if (t < a) continue;
      s += g(
        fi(t, a, 0.35),
        T(cx + cw / 2, y + rh / 2 + 11, String(o.xs[i]), { size, fill: INK, weight: 500 }) +
          T(cx + cw / 2, y + rh * 1.5 + 11, o.fmt ? o.fmt(o.vals[i]) : String(o.vals[i]), {
            size,
            fill: SKY_D,
          }),
      );
      if (o.mark && o.mark.i === i && t >= o.mark.a)
        s += `<rect x="${cx + 4}" y="${y + 4}" width="${cw - 8}" height="${2 * rh - 8}" rx="10" fill="none" stroke="${o.mark.col}" stroke-width="5" opacity="${fi(t, o.mark.a).toFixed(3)}"/>`;
    }
    return g(k0, s);
  }

  // The phone with this week's screen-time report: o.x, o.y centre, o.k scale; rows of the
  // six weeks appear at o.rows[i]; o.list is the values.
  function phone(t, o) {
    const k = fi(t, o.a, 0.6);
    if (k <= 0) return '';
    const w = 400,
      h = 760;
    let s = `<rect x="${-w / 2 + 8}" y="${-h / 2 + 14}" width="${w}" height="${h}" rx="56" fill="#0A1A30" opacity="0.22"/>`;
    s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="56" fill="#1B2A3F"/>`;
    s += `<rect x="${-w / 2 + 16}" y="${-h / 2 + 16}" width="${w - 32}" height="${h - 32}" rx="42" fill="#F5F7FA"/>`;
    s += `<rect x="-50" y="${-h / 2 + 28}" width="100" height="22" rx="11" fill="#1B2A3F"/>`;
    s += T(-w / 2 + 44, -h / 2 + 110, 'Weekly report', {
      anchor: 'start',
      fam: 'Inter',
      weight: 600,
      size: 26,
      fill: INK2,
    });
    s += T(-w / 2 + 44, -h / 2 + 160, 'Screen time', { anchor: 'start', size: 40, fill: INK });
    const kb = fi(t, o.big, 0.5);
    s += g(
      kb,
      T(-w / 2 + 44, -h / 2 + 250, `${o.list.at(-1)} h`, {
        anchor: 'start',
        size: 84,
        fill: SKY_D,
      }) +
        T(-w / 2 + 44, -h / 2 + 292, 'last week', {
          anchor: 'start',
          fam: 'Inter',
          weight: 500,
          size: 24,
          fill: INK2,
        }),
    );
    o.list.forEach((v, i) => {
      const a = o.rows[i];
      if (a == null || t < a) return;
      const yy = -h / 2 + 360 + i * 56;
      s += g(
        fi(t, a, 0.35),
        `<path d="M ${-w / 2 + 40} ${yy + 16} H ${w / 2 - 40}" stroke="${LINE}" stroke-width="2"/>` +
          T(-w / 2 + 44, yy, `Week ${i + 1}`, {
            anchor: 'start',
            fam: 'Inter',
            weight: 500,
            size: 28,
            fill: INK,
          }) +
          T(w / 2 - 44, yy, `${v} h`, { anchor: 'end', size: 32, fill: INK }),
      );
    });
    return `<g opacity="${k.toFixed(3)}" transform="translate(${o.x},${o.y + (1 - k) * 20}) scale(${o.k || 1})">${s}</g>`;
  }
  return { graph, table, phone, geo, BRASS, BRASS_D };
})();
