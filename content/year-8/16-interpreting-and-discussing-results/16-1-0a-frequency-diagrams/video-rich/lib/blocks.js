// The picture of the whole lesson: one block for each student, with that student's number on it.
// A block stands on its number's place; pushed together, five neighbouring places make one box.
window.Blocks = (() => {
  const W = Work;
  const f = (n) => n.toFixed(1);
  const COL = '#BBD9F0',
    GOLD = '#F0D48F',
    RED = '#F3C1C1';
  // One block, its bottom middle at (x, y).
  function block(x, y, w, h, v, o = {}) {
    const size = Math.min(o.size || 44, h * 0.72);
    return St.g(
      o.k ?? 1,
      `<rect x="${f(x - w / 2 + 2)}" y="${f(y - h + 2)}" width="${f(w - 4)}" height="${f(h - 4)}" rx="8" fill="${o.col || COL}" stroke="${W.INK}" stroke-width="3.5"/>` +
        (v == null ? '' : HUD.T(x, y - h / 2 + size * 0.35, String(v), { size, fill: W.INK })),
    );
  }
  // A box on the floor from xa to xb, drawn from its top left corner down, across and up.
  const box = (xa, xb, y, h, k, col = W.BRASS_D, o = {}) =>
    St.g(
      k,
      `<path d="M ${f(xa)} ${f(y - h)} V ${f(y)} H ${f(xb)} V ${f(y - h)}" fill="${o.fill || 'none'}" stroke="${col}" stroke-width="${o.w || 9}" stroke-linejoin="round" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`,
    );
  // Where a block sits in its own place's pile and in its class's pile (0 is the lowest).
  const rank = (list, same) =>
    list.map((v, i) => list.slice(0, i).filter((q) => same(q, v)).length);
  const onPlace = rank(D.pencils, (a, b) => a === b);
  const inClass = D.pencils.map(
    (_, i) => D.classOf.slice(0, i).filter((c) => c === D.classOf[i]).length,
  );
  return { COL, GOLD, RED, block, box, onPlace, inClass };
})();
