// The charts of the lesson, drawn from their numbers on white exam-style paper: axes with an
// even scale, bar charts (gaps), dual and compound bar charts, a pie chart (angle = share of 360),
// a time series graph (points in time order joined by straight lines), a scatter graph (one point
// each, never joined), a frequency diagram (touching bars) and a stem-and-leaf diagram with a key.
// Every part takes a growth value k (0 to 1) so the caller can build it step by step.
window.Ch = (() => {
  const { clamp } = K;
  const { T } = HUD;
  const INK = '#0F2542',
    INK2 = '#4A5D78',
    LINE = '#DCE2EA';
  const COL = ['#1C6FB7', '#C9A35B', '#0E7A5B', '#5B6F8C', '#7A4E9C'];
  const f = (n) => n.toFixed(1);
  const op = (k) => clamp(k).toFixed(3);

  // Axes: a box (x, y = bottom left, w, h), the value scale min..max (min 0 unless given) in steps
  // of tick, or at the given marks (o.marks, drawn with equal gaps, as an uneven scale is drawn).
  function axes(o, k = 1) {
    if (k <= 0) return '';
    const lo = o.min || 0;
    const yOf = (v) => o.y - (o.h * (v - lo)) / (o.max - lo);
    let s = `<g opacity="${op(k)}">`;
    if (o.marks)
      o.marks.forEach((v, i) => {
        const yy = o.y - (o.h * i) / (o.marks.length - 1);
        if (i > 0)
          s += `<path d="M ${f(o.x)} ${f(yy)} H ${f(o.x + o.w)}" stroke="${LINE}" stroke-width="1.5"/>`;
        s += T(o.x - 12, yy + 8, String(v), {
          anchor: 'end',
          fam: 'Inter',
          weight: 500,
          size: o.ts || 22,
          fill: o.markFill ? o.markFill(i) : INK2,
        });
      });
    else if (o.tick)
      for (let v = lo; v <= o.max + 1e-9; v += o.tick) {
        if (v > lo)
          s += `<path d="M ${f(o.x)} ${f(yOf(v))} H ${f(o.x + o.w)}" stroke="${LINE}" stroke-width="1.5"/>`;
        if (!o.noNumbers)
          s += T(o.x - 12, yOf(v) + 8, String(+v.toFixed(2)), {
            anchor: 'end',
            fam: 'Inter',
            weight: 500,
            size: o.ts || 22,
            fill: INK2,
          });
      }
    s += `<path d="M ${f(o.x)} ${f(o.y - o.h - 10)} V ${f(o.y)} H ${f(o.x + o.w + 10)}" fill="none" stroke="${INK}" stroke-width="${o.sw || 3}"/>`;
    if (o.yTitle)
      s += `<g transform="translate(${f(o.x - (o.yt || 64))} ${f(o.y - o.h / 2)}) rotate(-90)">${T(0, 0, o.yTitle, { fam: 'Inter', weight: 500, size: o.tts || 22, fill: INK2 })}</g>`;
    if (o.xTitle)
      s += T(o.x + o.w / 2, o.y + (o.xt || 70), o.xTitle, {
        fam: 'Inter',
        weight: 500,
        size: o.tts || 22,
        fill: INK2,
      });
    return s + '</g>';
  }
  const yOf = (o, v) => o.y - (o.h * (v - (o.min || 0))) / (o.max - (o.min || 0));

  // Bar chart: equal bars with equal gaps. grow(i) 0..1 per bar.
  function bars(o, vals, grow = () => 1, fill = () => COL[0]) {
    const slot = o.w / vals.length,
      bw = slot * (o.ratio || 0.6);
    let s = '';
    vals.forEach((v, i) => {
      const g = clamp(grow(i));
      const x = o.x + slot * i + (slot - bw) / 2;
      if (o.labels)
        s += T(x + bw / 2, o.y + (o.lb || 34), o.labels[i], {
          fam: 'Inter',
          weight: 500,
          size: o.ls || 22,
          fill: INK,
          extra: g > 0 ? '' : ' opacity="0.35"',
        });
      if (g <= 0) return;
      const h = (o.y - yOf(o, v)) * g;
      s += `<rect x="${f(x)}" y="${f(o.y - h)}" width="${f(bw)}" height="${f(h)}" fill="${fill(i)}" stroke="${INK}" stroke-width="2"/>`;
    });
    return s;
  }
  // Dual bar chart: two bars side by side per category; ga, gb are growth functions.
  function dual(o, A, B, ga, gb) {
    const slot = o.w / A.length,
      bw = slot * 0.32;
    let s = '';
    A.forEach((a, i) => {
      const x0 = o.x + slot * i + slot / 2 - bw;
      [
        [a, clamp(ga(i)), COL[0], x0],
        [B[i], clamp(gb(i)), COL[1], x0 + bw],
      ].forEach(([v, g, c, x]) => {
        if (g <= 0) return;
        const h = (o.h * v * g) / o.max;
        s += `<rect x="${f(x)}" y="${f(o.y - h)}" width="${f(bw)}" height="${f(h)}" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
      });
      s += T(o.x + slot * i + slot / 2, o.y + 34, o.labels[i], {
        fam: 'Inter',
        weight: 500,
        size: o.ls || 22,
      });
    });
    return s;
  }
  // Compound bar chart: one bar per group, cut into stacked parts; g(i, j) growth of part j.
  function compound(o, rows, g) {
    const slot = o.w / rows.length,
      bw = slot * 0.5;
    let s = '';
    rows.forEach((parts, i) => {
      const x = o.x + slot * i + (slot - bw) / 2;
      let base = 0;
      parts.forEach((v, j) => {
        const k = clamp(g(i, j));
        if (k <= 0) return;
        const y0 = yOf(o, base),
          y1 = yOf(o, base + v * k);
        s += `<rect x="${f(x)}" y="${f(y1)}" width="${f(bw)}" height="${f(y0 - y1)}" fill="${COL[j]}" stroke="${INK}" stroke-width="2"/>`;
        base += v * k;
      });
      s += T(x + bw / 2, o.y + (o.lb || 34), o.labels[i], {
        fam: 'Inter',
        weight: 500,
        size: o.ls || 22,
      });
    });
    return s;
  }
  // Pie chart: sectors in order from 12 o'clock, clockwise; sweep 0..1 of the whole circle.
  function pie(cx, cy, r, freq, sweep = 1, o = {}) {
    const total = freq.reduce((a, b) => a + b, 0);
    let a0 = -Math.PI / 2,
      s = '';
    const end = -Math.PI / 2 + 2 * Math.PI * clamp(sweep);
    freq.forEach((v, i) => {
      const a1 = a0 + (2 * Math.PI * v) / total;
      const b = Math.min(a1, end);
      if (b > a0 + 1e-6) {
        const big = b - a0 > Math.PI ? 1 : 0;
        const p = (a) => `${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`;
        const hl = o.hl === i ? 1 : 0;
        const dx = hl ? Math.cos((a0 + a1) / 2) * (o.pull || 0) : 0,
          dy = hl ? Math.sin((a0 + a1) / 2) * (o.pull || 0) : 0;
        s += `<path d="M ${f(cx + dx)} ${f(cy + dy)} L ${p(a0)
          .split(' ')
          .map((v, j) => f(+v + (j ? dy : dx)))
          .join(' ')} A ${r} ${r} 0 ${big} 1 ${p(b)
          .split(' ')
          .map((v, j) => f(+v + (j ? dy : dx)))
          .join(' ')} Z" fill="${(o.cols || COL)[i % 5]}" stroke="#FFFFFF" stroke-width="3"/>`;
      }
      a0 = a1;
    });
    if (sweep > 0)
      s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="2" opacity="${op(sweep)}"/>`;
    return s;
  }
  // The mid angle (radians) of sector i, to place a label.
  function pieMid(freq, i) {
    const total = freq.reduce((a, b) => a + b, 0);
    const before = freq.slice(0, i).reduce((a, b) => a + b, 0);
    return -Math.PI / 2 + (2 * Math.PI * (before + freq[i] / 2)) / total;
  }
  // Time series (or any line through points in order): drawn to fraction u of its length.
  function line(o, vals, u = 1, o2 = {}) {
    const n = vals.length,
      dx = o.w / (n - 1 + (o2.pad ? 1 : 0)),
      x0 = o.x + (o2.pad ? dx / 2 : 0);
    const P = vals.map((v, i) => [x0 + dx * i, yOf(o, v)]);
    const m = (n - 1) * clamp(u);
    const pts = [];
    for (let i = 0; i <= Math.floor(m); i++) pts.push(P[i]);
    const fr = m - Math.floor(m);
    if (fr > 0 && Math.floor(m) < n - 1) {
      const a = P[Math.floor(m)],
        b = P[Math.floor(m) + 1];
      pts.push([a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr]);
    }
    let s = '';
    if (pts.length > 1)
      s += `<polyline points="${pts.map((p) => p.map(f).join(',')).join(' ')}" fill="none" stroke="${o2.col || COL[0]}" stroke-width="${o2.sw || 4}" stroke-linejoin="round"/>`;
    P.forEach((p, i) => {
      if (i <= m + 1e-6)
        s += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${o2.r || 6}" fill="${o2.col || COL[0]}" stroke="#FFFFFF" stroke-width="2"/>`;
    });
    return { svg: s, P };
  }
  // Scatter graph: o.xmin..o.xmax across, o.ymin..o.ymax up; point i appears when show(i) > 0.
  function scatter(o, pts, show = () => 1) {
    const X = (v) => o.x + (o.w * (v - o.xmin)) / (o.xmax - o.xmin),
      Y = (v) => o.y - (o.h * (v - o.ymin)) / (o.ymax - o.ymin);
    let s = '';
    pts.forEach(([a, b], i) => {
      const k = clamp(show(i));
      if (k > 0)
        s += `<circle cx="${f(X(a))}" cy="${f(Y(b))}" r="${f(8 * k)}" fill="${COL[0]}" stroke="#FFFFFF" stroke-width="2"/>`;
    });
    return { svg: s, X, Y };
  }
  // A scatter graph's own axes, with a zigzag to show each axis starts above zero.
  function scatterAxes(o, k = 1) {
    if (k <= 0) return '';
    const X = (v) => o.x + (o.w * (v - o.xmin)) / (o.xmax - o.xmin),
      Y = (v) => o.y - (o.h * (v - o.ymin)) / (o.ymax - o.ymin);
    let s = `<g opacity="${op(k)}">`;
    for (let v = o.xmin; v <= o.xmax + 1e-9; v += o.xtick) {
      s += `<path d="M ${f(X(v))} ${f(o.y)} V ${f(o.y - o.h)}" stroke="${LINE}" stroke-width="1.2"/>`;
      s += T(X(v), o.y + 30, String(v), { fam: 'Inter', weight: 500, size: 20, fill: INK2 });
    }
    for (let v = o.ymin; v <= o.ymax + 1e-9; v += o.ytick) {
      s += `<path d="M ${f(o.x)} ${f(Y(v))} H ${f(o.x + o.w)}" stroke="${LINE}" stroke-width="1.2"/>`;
      s += T(o.x - 12, Y(v) + 7, String(v), {
        anchor: 'end',
        fam: 'Inter',
        weight: 500,
        size: 20,
        fill: INK2,
      });
    }
    s += `<path d="M ${f(o.x)} ${f(o.y - o.h - 10)} V ${f(o.y)} H ${f(o.x + o.w + 10)}" fill="none" stroke="${INK}" stroke-width="3"/>`;
    if (o.zig) {
      s += `<path d="M ${f(o.x - 8)} ${f(o.y - 14)} l 16 -6 l -16 -6 l 16 -6" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
      s += `<path d="M ${f(o.x + 26)} ${f(o.y + 8)} l 6 -16 l 6 16 l 6 -16" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
    }
    s += T(o.x + o.w / 2, o.y + 66, o.xTitle, { fam: 'Inter', weight: 500, size: 22, fill: INK2 });
    s += `<g transform="translate(${f(o.x - 62)} ${f(o.y - o.h / 2)}) rotate(-90)">${T(0, 0, o.yTitle, { fam: 'Inter', weight: 500, size: o.tts || 22, fill: INK2 })}</g>`;
    return s + '</g>';
  }
  // Frequency diagram: touching bars (continuous groups meet).
  function touching(o, vals, grow = () => 1) {
    const bw = o.w / vals.length;
    let s = '';
    vals.forEach((v, i) => {
      const g = clamp(grow(i));
      if (g <= 0) return;
      const h = (o.h * v * g) / o.max;
      s += `<rect x="${f(o.x + bw * i)}" y="${f(o.y - h)}" width="${f(bw)}" height="${f(h)}" fill="${COL[0]}" stroke="${INK}" stroke-width="2"/>`;
    });
    return s;
  }
  // Stem-and-leaf rows [[stem, [leaves]]], with its key, at (x, y); k shows rows in turn.
  function stemLeaf(x, y, rows, key, k = 1, size = 30) {
    let s = '';
    rows.forEach(([st, leaves], i) => {
      const kk = clamp(k * rows.length - i);
      if (kk <= 0) return;
      const yy = y + i * size * 1.35;
      s += `<g opacity="${op(kk)}">${T(x, yy, String(st), { anchor: 'end', size, fill: INK })}${T(x + size * 1.1, yy, leaves.join('  '), { anchor: 'start', size, fill: '#1C6FB7', weight: 500 })}</g>`;
    });
    const h = rows.length * size * 1.35;
    s += `<path d="M ${f(x + size * 0.5)} ${f(y - size)} V ${f(y + h - size * 0.9)}" stroke="${INK}" stroke-width="2.5" opacity="${op(k)}"/>`;
    if (key)
      s += `<g opacity="${op(k * rows.length - rows.length + 1)}">${T(x - size * 0.6, y + h + 6, key, { anchor: 'start', fam: 'Inter', weight: 500, size: size * 0.72, fill: INK2 })}</g>`;
    return s;
  }
  // A key of coloured squares with names, in a row from (x, y).
  function legend(x, y, names, k = 1, cols = COL, size = 22) {
    if (k <= 0) return '';
    let s = `<g opacity="${op(k)}">`,
      cx = x;
    names.forEach((n, i) => {
      s += `<rect x="${f(cx)}" y="${f(y - size * 0.8)}" width="${size}" height="${size}" fill="${cols[i]}" stroke="${INK}" stroke-width="1.5"/>`;
      s += T(cx + size * 1.4, y, n, {
        anchor: 'start',
        fam: 'Inter',
        weight: 500,
        size,
        fill: INK,
      });
      cx += size * 2 + HUD.tw(n, size, 500, 'Inter') + 26;
    });
    return s + '</g>';
  }
  // A cup of juice with its bottom centre at (x, y), w wide and h tall (the picture of scene 5).
  function cup(x, y, w, h, k = 1) {
    if (k <= 0) return '';
    const b = w * 0.78;
    const body = `M ${f(x - w / 2)} ${f(y - h)} L ${f(x + w / 2)} ${f(y - h)} L ${f(x + b / 2)} ${f(y)} L ${f(x - b / 2)} ${f(y)} Z`;
    let s = `<g opacity="${op(k)}">`;
    s += `<path d="M ${f(x + w * 0.18)} ${f(y - h * 0.95)} L ${f(x + w * 0.42)} ${f(y - h * 1.12)}" stroke="${INK}" stroke-width="${f(Math.max(4, w * 0.06))}" stroke-linecap="round"/>`;
    s += `<path d="${body}" fill="#FFFFFF" stroke="${INK}" stroke-width="4"/>`;
    s += `<path d="M ${f(x - w * 0.46)} ${f(y - h * 0.78)} L ${f(x + w * 0.46)} ${f(y - h * 0.78)} L ${f(x + b / 2 - 2)} ${f(y - 2)} L ${f(x - b / 2 + 2)} ${f(y - 2)} Z" fill="#E8A33D"/>`;
    s += `<path d="${body}" fill="none" stroke="${INK}" stroke-width="4"/>`;
    return s + '</g>';
  }
  // Text sizes for a chart that fills the board and reads at phone size (docs/RICH_VIDEO_LAYOUT.md).
  const BIG = { ts: 32, ls: 40, lb: 50, sw: 4, tts: 32, yt: 110 };
  return {
    cup,
    BIG,
    axes,
    yOf,
    bars,
    dual,
    compound,
    pie,
    pieMid,
    line,
    scatter,
    scatterAxes,
    touching,
    stemLeaf,
    legend,
    COL,
    INK,
    INK2,
    LINE,
  };
})();
