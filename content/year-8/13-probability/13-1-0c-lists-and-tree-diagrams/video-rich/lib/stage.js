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
    return `<g opacity="${k.toFixed(3)}">${HUD.T(x, y, s, { anchor: o.anchor || 'start', fam: o.fam || 'Inter', weight: o.weight || 500, size: o.size || 28, fill: o.fill || W.INK })}</g>`;
  }
  return { P, H, by, ink };
})();
