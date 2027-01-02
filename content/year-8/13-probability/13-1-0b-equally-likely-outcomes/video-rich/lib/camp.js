// The camping trip: the pizza box with its last slice, and the tray of two dice that scenes 3, 4
// and 6 share (the first dice along the bottom, the second up the side).
window.Camp = (() => {
  const { group, die } = Kit;
  const O = Kit.OUT;
  // A slice of pizza, its tip down at (0, 0), h tall.
  const slice = (x, y, h, rot = 0) =>
    `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot}) scale(${(h / 200).toFixed(3)})"><path d="M 0 0 L -84 -168 Q 0 -206 84 -168 Z" fill="#F2C14E" stroke="${O}" stroke-width="6" stroke-linejoin="round"/><path d="M -84 -168 Q 0 -206 84 -168 L 92 -188 Q 0 -232 -92 -188 Z" fill="#C98F56" stroke="${O}" stroke-width="6" stroke-linejoin="round"/><circle cx="-22" cy="-132" r="20" fill="#C23B3B" stroke="${O}" stroke-width="4"/><circle cx="32" cy="-142" r="18" fill="#C23B3B" stroke="${O}" stroke-width="4"/><circle cx="4" cy="-76" r="17" fill="#C23B3B" stroke="${O}" stroke-width="4"/><path d="M -46 -160 l 12 8 M 4 -168 l 10 -8 M 26 -104 l 10 8 M -14 -104 l -10 6" stroke="#0E7A5B" stroke-width="7" stroke-linecap="round"/></g>`;
  // The open pizza box, its front edge centred at (x, y), w wide.
  const box = (x, y, w) =>
    `<g transform="translate(${x},${y}) scale(${(w / 400).toFixed(3)})"><path d="M -170 -150 L -200 -330 H 200 L 170 -150 Z" fill="#E8D3B0" stroke="${O}" stroke-width="6" stroke-linejoin="round"/><path d="M -150 -176 L -172 -308 H 172 L 150 -176 Z" fill="#F5E8D0"/><path d="M -170 -150 H 170 L 205 0 H -205 Z" fill="#F5E8D0" stroke="${O}" stroke-width="6" stroke-linejoin="round"/><path d="M -205 0 H 205 V 34 H -205 Z" fill="#C98F56" stroke="${O}" stroke-width="6" stroke-linejoin="round"/></g>`;
  const pizza = (x, y, w, full = 1) =>
    box(x, y, w) + group(full, slice(x - w * 0.02, y - w * 0.05, w * 0.34, 8));

  // The tray of two dice. o: { a, colsAt, rowsAt, cell(a, b, total), red, blue }
  function tray(t, o) {
    return Tray.draw(t, {
      x: 200,
      y: 150,
      cw: 130,
      ch: 108,
      cols: D.dice.cols,
      rows: D.dice.rows,
      a: o.a,
      colsAt: o.colsAt,
      rowsAt: o.rowsAt,
      colName: 'first dice',
      rowName: 'second dice',
      colHead: (n, x, y) => die(x, y, 78, n, o.paint ? { fill: '#C23B3B' } : {}),
      rowHead: (n, x, y) => die(x, y, 78, n, o.paint ? { fill: '#1C6FB7' } : {}),
      cell: o.cell,
    });
  }
  return { slice, box, pizza, tray };
})();
