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
  const op = (t, a, out, d) => W.fadeIn(t, a, d) * (out == null ? 1 : 1 - W.fadeIn(t, out, 0.35));
  const g = (k, body) => (k <= 0.001 ? '' : `<g opacity="${k.toFixed(3)}">${body}</g>`);
  // Ink text that fades in at a (and out at o.out, when given). o.j: Jost, for numbers and titles.
  function ink(t, a, x, y, s, o = {}) {
    return g(
      op(t, a, o.out, o.d || 0.4),
      HUD.T(x, y, s, {
        anchor: o.anchor || 'start',
        fam: o.j ? 'Jost' : 'Inter',
        weight: o.j ? 600 : 500,
        size: o.size || 40,
        fill: o.fill || W.INK,
      }),
    );
  }
  return { P, H, by, ink, g };
})();
