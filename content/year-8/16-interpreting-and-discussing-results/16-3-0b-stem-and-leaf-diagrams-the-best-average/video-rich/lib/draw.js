// The lesson's small pictures, in the shared flat style: packets of crisps, single crisps, crumbs and
// the school table.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (x, y, z, s, r = 0) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${z.toFixed(3)})">${s}</g>`;
  // A packet of crisps 400 wide and 600 high at z 1, its middle at (x, y); n is what is written on it.
  // o: fill, open (the top is torn), small (one big number, no label), flat (an empty packet).
  const zig = (y, d) => {
    let p = '';
    for (let i = 1; i <= 13; i++)
      p += ` L ${(d * (i * 30.8 - 200)).toFixed(0)} ${y + (i % 2 ? -20 : 0)}`;
    return p;
  };
  const bag = (x, y, z, n, o = {}) =>
    at(
      x,
      y,
      z,
      `<g transform="scale(1 ${o.flat ? 0.62 : 1})">` +
        (o.open
          ? `<path d="M -186 -262 Q 0 -330 186 -262 L 176 -210 H -176 Z" fill="#8A5A1F" ${st}/>`
          : '') +
        `<path d="M -200 -290${zig(-290, 1)} V 290${zig(290, -1)} Z" fill="${o.fill || '#E8B33F'}" stroke="${OUT}" stroke-width="${o.small ? 14 : 7}" stroke-linejoin="round"/>` +
        (o.small
          ? n == null
            ? ''
            : `<ellipse rx="168" ry="140" fill="#FFFDF5" stroke="${OUT}" stroke-width="10"/>${HUD.T(0, 72, String(n), { size: 200 })}`
          : `<ellipse rx="160" ry="110" fill="#FFFDF5" ${st}/>${HUD.T(0, -20, 'Crisps', { size: 76 })}${HUD.T(0, 45, n || 'about 30', { size: 50, fill: Work.RED_D })}`) +
        '</g>',
      o.r || 0,
    );
  // One crisp, its middle at (x, y).
  const crisp = (x, y, z, r = 0) =>
    at(
      x,
      y,
      z,
      `<path d="M -40 4 Q -34 -26 0 -24 Q 36 -28 40 0 Q 38 24 6 22 Q -30 30 -40 4 Z" fill="#F5CF6B" ${st}/><path d="M -18 -4 q 10 -8 20 0 M 6 8 q 8 -6 16 0" fill="none" stroke="#C9912B" stroke-width="4" stroke-linecap="round"/>`,
      r,
    );
  // A long school table, its top at y.
  const table = (y) =>
    `<path d="M 200 ${y + 30} V 942 M 1720 ${y + 30} V 942" stroke="${OUT}" stroke-width="40"/><path d="M 200 ${y + 30} V 942 M 1720 ${y + 30} V 942" stroke="#8A5A2B" stroke-width="30"/><rect x="110" y="${y}" width="1700" height="44" rx="14" fill="#B9814B" ${st}/>`;
  return { bag, crisp, table, at };
})();
