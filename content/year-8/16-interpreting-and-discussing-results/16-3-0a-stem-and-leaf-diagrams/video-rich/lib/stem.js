// A stem-and-leaf diagram on the board. o: x, y (the first row's baseline), rh, stems, rows; stem(r)
// and leaf(r, c) give 0 to 1; hot(r, c) a colour or nothing; mark(r, c) a fill behind the leaf; at(r, c)
// moves a leaf to another column (it may be a fraction while the row is put in order).
window.StemLeaf = (o) => {
  const W = Work;
  const { x, y, rh } = o;
  const size = rh * 0.62,
    dx = o.dx || rh * 0.86;
  const LX = (c) => x + rh * 1.0 + c * dx;
  const yy = (r) => y + r * rh;
  let s = '';
  o.stems.forEach((st, r) => {
    const hs = o.hotStem && o.hotStem(r);
    if (hs)
      s += `<rect x="${x - rh * 0.4}" y="${yy(r) - rh * 0.7}" width="${rh * 0.8}" height="${rh * 0.92}" rx="12" fill="${hs}"/>`;
    s += St.g(o.stem ? o.stem(r) : 1, HUD.T(x, yy(r), String(st), { size }));
    o.rows[r].forEach((v, c) => {
      const k = o.leaf ? o.leaf(r, c) : 1;
      const px = LX(o.at ? o.at(r, c) : c);
      const m = o.mark && o.mark(r, c);
      s += St.g(
        k,
        (m
          ? `<rect x="${(px - dx * 0.44).toFixed(1)}" y="${yy(r) - rh * 0.7}" width="${(dx * 0.88).toFixed(1)}" height="${rh * 0.92}" rx="12" fill="${m}"/>`
          : '') + HUD.T(px, yy(r), String(v), { size, fill: (o.hot && o.hot(r, c)) || W.SKY_D }),
      );
    });
  });
  const u = o.line ?? 1;
  if (u > 0)
    s += `<path d="M ${x + rh * 0.5} ${y - rh * 0.8} V ${(y - rh * 0.8 + (o.stems.length * rh + rh * 0.1) * u).toFixed(1)}" stroke="${W.INK}" stroke-width="6"/>`;
  return s;
};
window.StemLeaf.key = (t, a, x, y, text, size = 50) =>
  St.g(
    Work.fadeIn(t, a),
    `<rect x="${x}" y="${y}" width="${HUD.tw(text, size) + 70}" height="${size * 1.7}" rx="18" fill="#FBF4E6" stroke="${Work.BRASS_D}" stroke-width="5"/>${HUD.T(x + 35, y + size * 1.18, text, { size, anchor: 'start' })}`,
  );
