// The charts of the lesson, drawn from their numbers: axes with an even scale, dual and compound
// bar charts and a pie chart. Every part takes a growth value k (0 to 1) so the caller can build
// it step by step.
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
      s += T(o.x + slot * i + slot / 2, o.y + (o.lb || 34), o.labels[i], {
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
        s += `<rect x="${f(x)}" y="${f(y1)}" width="${f(bw)}" height="${f(y0 - y1)}" fill="${(o.cols || COL)[j]}" stroke="${INK}" stroke-width="2"/>`;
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
  // Text sizes for a chart that fills the board and reads at phone size (docs/RICH_VIDEO_LAYOUT.md).
  const BIG = { ts: 32, ls: 40, lb: 50, sw: 4, tts: 32, yt: 110 };
  return {
    BIG,
    axes,
    yOf,
    dual,
    compound,
    pie,
    COL,
    INK,
    INK2,
    LINE,
  };
})();
