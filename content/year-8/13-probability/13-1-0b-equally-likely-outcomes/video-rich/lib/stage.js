// Small helpers for every scene: poses for the kids (P: a named pose, H: holding a prop, by: the
// pose for the time) and timed ink text.
window.St = (() => {
  const W = Work;
  const P = (name, face, turn, extra = {}) => ({ ...Cast.pose(name), face, turn, ...extra });
  const H = (item, face, turn, extra = {}) => ({ ...Kids.holding(item), face, turn, ...extra });
  // Pick the pose for time t from [[from, pose], ...] in order.
  const by = (t, list) => {
    let p = list[0][1];
    for (const [a, q] of list) if (t >= a) p = q;
    return p;
  };
  // Ink text that fades in at a (and out at b, when given).
  function ink(t, a, x, y, s, o = {}) {
    let k = W.fadeIn(t, a, o.d || 0.4);
    if (o.out != null) k *= 1 - W.fadeIn(t, o.out, 0.35);
    if (k <= 0) return '';
    // `ans`: when the voice says the result. All from the last =, ≈ or : on stays hidden until then.
    const cut = o.ans == null ? -1 : Math.max(...['=', '≈', ':'].map((c) => s.lastIndexOf(c)));
    const shown = cut < 0 ? s : `${s.slice(0, cut)}\u0001${s.slice(cut)}`;
    const svg = HUD.T(x, y, shown, {
      anchor: o.anchor || 'start',
      fam: o.fam || 'Inter',
      weight: o.weight || 500,
      size: o.size || 28,
      fill: o.fill || W.INK,
    });
    const late = cut < 0 ? '' : `<tspan fill-opacity="${W.fadeIn(t, o.ans, 0.3).toFixed(3)}">`;
    return `<g opacity="${k.toFixed(3)}">${cut < 0 ? svg : svg.replace('\u0001', late).replace('</text>', '</tspan></text>')}</g>`;
  }
  return { P, H, by, ink };
})();
