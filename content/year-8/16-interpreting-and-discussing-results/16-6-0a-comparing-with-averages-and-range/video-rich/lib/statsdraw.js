// Drawings for averages and range: a row of value chips that slide into order, and a dot plot on
// a number line (one dot per value, stacked when equal) with the range shown as a bracket. Every
// part is timed by the caller. o.z scales a drawing's text, dots and gaps (1: as first drawn;
// about 2 on the full-frame board, docs/RICH_VIDEO_LAYOUT.md).
window.SD = (() => {
  const { ease, prog, clamp } = K;
  const W = Work;
  const f = (n) => n.toFixed(1);
  // Chips for `values` from x at y, each w wide; they move into order from `orderAt`.
  // hl(i, sortedIndex) -> colour for a chip's border (or null); show(i) -> time chip i appears.
  function chips(t, values, x, y, o = {}) {
    const w = o.w || 72,
      gap = o.gap || 12;
    const order = values.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const rank = [];
    order.forEach(([, i], r) => (rank[i] = r));
    const u = o.orderAt == null ? 0 : ease.io(prog(t, o.orderAt, 1.2));
    let s = '';
    values.forEach((v, i) => {
      const a = o.show ? o.show(i) : 0;
      if (t < a) return;
      const k = W.fadeIn(t, a, 0.35);
      const xx = x + (i + (rank[i] - i) * u) * (w + gap);
      const yy = y - Math.sin(Math.PI * u) * (i % 2 ? 26 : -26) * (o.orderAt == null ? 0 : 1);
      const hl = o.hl ? o.hl(i, rank[i]) : null;
      const ch = o.h || 60,
        sz = o.size || 34;
      s += `<g opacity="${k.toFixed(3)}"><rect x="${f(xx)}" y="${f(yy - sz * 0.35 - ch / 2)}" width="${w}" height="${ch}" rx="14" fill="${hl ? '#FBF4E6' : '#FFFFFF'}" stroke="${hl || W.LINE}" stroke-width="${hl ? 4 : 2}"/>`;
      s += HUD.T(xx + w / 2, yy - 2, String(v), { size: sz, fill: o.fill || W.INK }) + '</g>';
    });
    return s;
  }
  // A dot plot from lo to hi (step `tick` labels) at baseline y, width w; dots appear by show(i).
  function dotplot(t, values, x, y, w, lo, hi, o = {}) {
    const X = (v) => x + ((v - lo) / (hi - lo)) * w;
    const k0 = W.fadeIn(t, o.a ?? 0, 0.5),
      z = o.z || 1;
    if (k0 <= 0) return { svg: '', X };
    let s = `<g opacity="${k0.toFixed(3)}"><path d="M ${x} ${y} H ${x + w}" stroke="${W.INK}" stroke-width="${2.5 * z}"/>`;
    for (let v = lo; v <= hi; v += o.tick || 5) {
      s += `<path d="M ${f(X(v))} ${y} V ${y + 10 * z}" stroke="${W.INK}" stroke-width="${2 * z}"/>`;
      s += HUD.T(X(v), y + 36 * z, String(v), {
        fam: 'Inter',
        weight: 500,
        size: 20 * z,
        fill: W.INK2,
      });
    }
    if (o.label)
      s += HUD.T(x - 16 * z, y - 10 * z, o.label, {
        anchor: 'end',
        fam: 'Inter',
        weight: 600,
        size: 24 * z,
        fill: o.col || W.INK,
      });
    s += '</g>';
    const seen = {};
    values.forEach((v, i) => {
      const a = o.show ? o.show(i) : (o.a ?? 0);
      const k = W.fadeIn(t, a, 0.3);
      const n = (seen[v] = (seen[v] || 0) + 1);
      if (k <= 0) return;
      s += `<circle cx="${f(X(v))}" cy="${f(y - (14 + (n - 1) * 22) * z)}" r="${f(9 * z * k)}" fill="${o.col || Ch.COL[0]}" stroke="#FFFFFF" stroke-width="${2 * z}"/>`;
    });
    // the range bracket under the line
    if (o.rangeAt != null && t >= o.rangeAt) {
      const kk = ease.io(prog(t, o.rangeAt, 0.7)),
        a = Math.min(...values),
        b = Math.max(...values);
      const xa = X(a),
        xb = xa + (X(b) - xa) * kk,
        yy = y + 54 * z;
      s += `<path d="M ${f(xa)} ${yy - 8 * z} V ${yy} H ${f(xb)} V ${yy - 8 * z}" fill="none" stroke="${W.BRASS}" stroke-width="${3 * z}"/>`;
      if (kk > 0.95)
        s += HUD.T((xa + xb) / 2, yy + 30 * z, o.rangeText || `range ${b - a}`, {
          fam: 'Inter',
          weight: 600,
          size: 22 * z,
          fill: W.BRASS_D,
        });
    }
    // markers (mean, median) as small labelled ticks above
    (o.marks || []).forEach(([v, at, txt, col, dy = 0]) => {
      if (t < at) return;
      const kk = W.fadeIn(t, at, 0.4);
      s += `<g opacity="${kk.toFixed(3)}"><path d="M ${f(X(v))} ${y - (80 + dy) * z} V ${y + 4}" stroke="${col}" stroke-width="${3 * z}" stroke-dasharray="${6 * z} ${5 * z}"/>${HUD.T(X(v), y - (90 + dy) * z, txt, { fam: 'Inter', weight: 600, size: 22 * z, fill: col })}</g>`;
    });
    return { svg: s, X };
  }
  return { chips, dotplot, clamp };
})();
