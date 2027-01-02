// The tray (a grid of outcomes): one box for every outcome. Columns run along the bottom; rows run
// up the side, or down it with `down`. The caller says when each box shows, its text and colour.
window.Tray = (() => {
  const { group, vis, n1 } = Kit;
  // o: { x, y, cw, ch, cols, rows, down, a (the empty tray), colHead(i, x, y), rowHead(j, x, y),
  //      colsAt, rowsAt (when the headings show), colName (nameDy below the tray), rowName,
  //      cell(c, r) -> { text, a, fill, ring, size, ink, k } or null }
  function draw(t, o) {
    const nc = o.cols.length,
      nr = o.rows.length;
    const at = (i, j) => [o.x + i * o.cw, o.y + (o.down ? j : nr - 1 - j) * o.ch];
    let s = '';
    const k = vis(t, o.a);
    let body = `<rect x="${o.x - 8}" y="${o.y - 8}" width="${nc * o.cw + 16}" height="${nr * o.ch + 16}" rx="18" fill="#C9A35B" stroke="#0F2542" stroke-width="4"/>`;
    const rings = [];
    o.cols.forEach((c, i) =>
      o.rows.forEach((r, j) => {
        const [x, y] = at(i, j);
        const v = (o.cell && o.cell(c, r, i, j)) || {};
        body += `<rect x="${n1(x + 3)}" y="${n1(y + 3)}" width="${o.cw - 6}" height="${o.ch - 6}" rx="10" fill="${v.fill || '#F8FAFC'}"/>`;
        if (v.text != null && v.text !== '')
          body += group(
            v.a == null ? 1 : vis(t, v.a, null, 0.25),
            HUD.T(x + o.cw / 2, y + o.ch / 2 + (v.size || 58) * 0.35, v.text, {
              size: v.size || 58,
              fill: v.ink || Work.INK,
            }),
          );
        if (v.ring)
          rings.push(
            `<rect x="${n1(x + 3)}" y="${n1(y + 3)}" width="${o.cw - 6}" height="${o.ch - 6}" rx="10" fill="none" stroke="${v.ring}" stroke-width="8"/>`,
          );
      }),
    );
    s += group(k, body + rings.join(''));
    const low = o.y + nr * o.ch;
    o.cols.forEach((c, i) => {
      s += group(
        vis(t, (o.colsAt ?? o.a) + i * 0.12),
        o.colHead(c, o.x + (i + 0.5) * o.cw, low + 54),
      );
    });
    o.rows.forEach((r, j) => {
      s += group(
        vis(t, (o.rowsAt ?? o.a) + j * 0.12),
        o.rowHead(r, o.x - 62, at(0, j)[1] + o.ch / 2),
      );
    });
    const name = (x, y, txt, anchor) =>
      HUD.T(x, y, txt, { anchor, fam: 'Inter', weight: 500, size: 32, fill: Work.INK2 });
    if (o.colName)
      s += group(
        vis(t, o.colsAt ?? o.a),
        name(o.x + nc * o.cw, low + (o.nameDy ?? 129), o.colName, 'end'),
      );
    if (o.rowName)
      s += group(vis(t, o.rowsAt ?? o.a), name(o.x - 102, o.y - 26, o.rowName, 'start'));
    return s;
  }
  return { draw };
})();
