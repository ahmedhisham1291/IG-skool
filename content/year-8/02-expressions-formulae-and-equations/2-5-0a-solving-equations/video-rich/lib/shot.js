// The stall shot that most scenes share: the market behind, the seller's table with the balance,
// crates on both sides, the cat on the crates at the left and Omar in front of them.
window.Shot = (() => {
  const { mix, ease, prog } = K;
  // The usual camera, eased between a framing `a` and a framing `b` by k.
  const views = {
    stall: { pos: [0.1, 2.2, -4.6], tgt: [0.1, 1.2, 0.3], fov: 36, cx: 760, cy: 500 },
    close: { pos: [0.1, 2.1, -3.9], tgt: [0.1, 1.25, 0.3], fov: 36, cx: 760, cy: 500 },
    wide: { pos: [0.6, 2.9, -9.5], tgt: [0.2, 1.7, 2.5], fov: 44, cx: 960, cy: 540 },
  };
  const cam = (a, b, k = 0, o = {}) => {
    const A = typeof a === 'string' ? views[a] : a,
      B = typeof b === 'string' ? views[b] : b || A;
    return W3.cam({
      pos: mix(A.pos, B.pos, k),
      tgt: mix(A.tgt, B.tgt, k),
      fov: A.fov + (B.fov - A.fov) * k,
      cx: A.cx + (B.cx - A.cx) * k + (o.dx || 0),
      cy: A.cy + (B.cy - A.cy) * k,
    });
  };

  // o: { balance cfg (left, right, unit, ...), omar: pose, omarAt: [x, z], cat: cat options,
  //   catAt: [x, y, z], gold, lit, extraItems }
  function stall(C, t, o) {
    let s = Market.base(C, t, { gold: o.gold, lit: o.lit });
    const bal = Balance.draw(C, o.balance);
    const items = [
      Market.crate(C, -2.75, 1.5, 'dates', 0, 3),
      Market.crate(C, -2.75, 1.5, 'oranges', 0.32, 4),
      Market.crate(C, 1.55, 0.9, 'dates', 0, 9),
      Market.crate(C, -2.6, 1.3, 'lemons', 0, 5),
      Market.crate(C, 2.35, 1.4, 'oranges', 0, 6),
      Market.crate(C, 3.0, 0.9, 'dates', 0, 8),
      Market.table(C),
      { z: bal.z - 0.02, svg: bal.svg },
      ...(o.extraItems || []),
    ];
    let om = null,
      cat = null;
    if (o.omar) {
      const [x, z] = o.omarAt || [-1.5, 0.2];
      om = Critters.omar(C, x, z, o.omar, o.omarH || 1.35);
      items.push(om);
    }
    if (o.cat) {
      const [x, y, z] = o.catAt || [1.55, 0.32, 0.9];
      cat = Critters.cat(C, x, y, z, 0.42, t, o.cat);
      items.push({ ...cat, z: cat.z - 0.3 });
    }
    s += W3.paint(items);
    return { svg: s, bal, om, cat };
  }
  // A side's load as balance items: n bags of a kind and a list of weights.
  const bags = (n, kind, from = 0) =>
    Array.from({ length: n }, (_, i) => ({ kind, g: i, p: 1, id: `b${from + i}` }));
  const weights = (list) => list.map((m, i) => ({ kind: 'w', m, p: 1, id: `w${i}` }));
  // presence of an item that leaves at time a (lifts off over d seconds)
  const leave = (t, a, d = 0.9) => 1 - ease.io(prog(t, a, d));
  const arrive = (t, a, d = 0.7) => ease.out(prog(t, a, d));
  return { views, cam, stall, bags, weights, leave, arrive };
})();
