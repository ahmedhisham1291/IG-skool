// The place-value board: an upright wooden board standing on the shop counter, with five
// columns (hundreds to hundredths), a brass decimal point fixed between ones and tenths, and
// wooden digit tiles with depth that slide from column to column.
window.Board = (() => {
  const OUT = '#0A1A30';
  const NAMES = ['hundreds', 'tens', 'ones', 'tenths', 'hundredths'];
  const B = { x0: -0.05, cw: 0.42, zb: 1.55, y0: 1.0, y1: 2.08, tile: 0.32, depth: 0.09 };
  const xCol = (c) => B.x0 + (c + 0.5) * B.cw;

  function frame(C, o = {}) {
    const x1 = B.x0 + B.cw * 5;
    let s = C.box(B.x0 - 0.08, B.zb, x1 + 0.08, B.zb + 0.1, B.y1 - B.y0 + 0.08, '#8A5A34', B.y0, {
      side: '#6B4A2B',
      top: '#A06C40',
    }).svg;
    s += C.poly(
      [
        [B.x0, B.y0 + 0.06, B.zb - 0.005],
        [x1, B.y0 + 0.06, B.zb - 0.005],
        [x1, B.y1, B.zb - 0.005],
        [B.x0, B.y1, B.zb - 0.005],
      ],
      'fill="#F3E2BD" stroke="#6B4A2B" stroke-width="3"',
    );
    // header strip and column lines
    s += C.poly(
      [
        [B.x0, B.y1 - 0.2, B.zb - 0.006],
        [x1, B.y1 - 0.2, B.zb - 0.006],
        [x1, B.y1, B.zb - 0.006],
        [B.x0, B.y1, B.zb - 0.006],
      ],
      'fill="#0F2542"',
    );
    for (let c = 0; c < 5; c++) {
      if (o.tint && o.tint[c])
        s += C.poly(
          [
            [B.x0 + c * B.cw, B.y0 + 0.06, B.zb - 0.007],
            [B.x0 + (c + 1) * B.cw, B.y0 + 0.06, B.zb - 0.007],
            [B.x0 + (c + 1) * B.cw, B.y1 - 0.2, B.zb - 0.007],
            [B.x0 + c * B.cw, B.y1 - 0.2, B.zb - 0.007],
          ],
          `fill="${o.tint[c]}"`,
        );
      if (c > 0)
        s += C.line(
          [
            [B.x0 + c * B.cw, B.y0 + 0.06, B.zb - 0.008],
            [B.x0 + c * B.cw, B.y1, B.zb - 0.008],
          ],
          `stroke="#B9814B" stroke-width="${c === 3 ? 0 : 3}"`,
        );
      s += Pl.text3d(
        C,
        [xCol(c), B.y1 - 0.125, B.zb - 0.008],
        [0.0017, 0, 0],
        [0, -0.0017, 0],
        NAMES[c],
        38,
        `fill="${c > 2 ? '#7FC8F8' : '#FFFFFF'}" font-family="Inter" font-weight="600"`,
      );
    }
    // the decimal point, a brass stud between ones and tenths
    const pp = C.P(B.x0 + 3 * B.cw, B.y0 + 0.36, B.zb - 0.02),
      pk = C.k(B.x0 + 3 * B.cw, B.y0 + 0.36, B.zb);
    const pg = o.pointGlow || 0;
    if (pg > 0)
      s += `<circle cx="${pp.x.toFixed(1)}" cy="${pp.y.toFixed(1)}" r="${(0.1 * pk * (1 + pg * 0.5)).toFixed(1)}" fill="#F7D774" opacity="${(0.6 * pg).toFixed(2)}" filter="url(#glow)"/>`;
    s += `<circle cx="${pp.x.toFixed(1)}" cy="${pp.y.toFixed(1)}" r="${(0.05 * pk).toFixed(1)}" fill="#C9A35B" stroke="${OUT}" stroke-width="3"/>`;
    return s;
  }
  // a digit tile; col may be fractional while it slides; k pops it in; hot colours it
  function tile(C, d, col, k = 1, o = {}) {
    if (k <= 0.001) return { z: 0, svg: '' };
    const h = B.tile * Math.min(1.15, k),
      cx = xCol(col),
      cy = B.y0 + 0.48 + (o.lift || 0);
    const z1 = B.zb - 0.01,
      z0 = z1 - B.depth;
    const face = o.ghost ? '#F3E2BD' : o.hot ? '#BFE3F7' : '#FFF8E7';
    const b = C.box(
      cx - h / 2,
      z0,
      cx + h / 2,
      z1,
      h,
      o.ghost ? '#E9D9B8' : '#C98F56',
      cy - h / 2,
      { side: '#A9713F', top: '#D8A46A' },
    );
    let s = b.svg;
    s += C.poly(
      [
        [cx - h / 2, cy - h / 2, z0 - 0.001],
        [cx + h / 2, cy - h / 2, z0 - 0.001],
        [cx + h / 2, cy + h / 2, z0 - 0.001],
        [cx - h / 2, cy + h / 2, z0 - 0.001],
      ],
      `fill="${face}" stroke="${OUT}" stroke-width="2.5"`,
    );
    s += Pl.text3d(
      C,
      [cx, cy - h * 0.33, z0 - 0.002],
      [(0.0026 * h) / B.tile, 0, 0],
      [0, (-0.0026 * h) / B.tile, 0],
      d,
      100,
      `fill="${o.ghost ? '#8A6A24' : o.hot ? '#1C6FB7' : '#0F2542'}" font-weight="700"`,
    );
    return { z: b.z, svg: s };
  }
  return { B, xCol, frame, tile, NAMES };
})();
