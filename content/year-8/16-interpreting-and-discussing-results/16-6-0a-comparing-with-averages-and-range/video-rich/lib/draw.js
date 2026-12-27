// The lesson's small pictures, in the shared flat style: towers of coins, the team shirt on its hook, the
// basketball court and a bus.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const place = (x, y, z, s, r = 0) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${z.toFixed(3)})">${s}</g>`;
  // One coin seen from the side, w wide and h high, its bottom middle at (x, y).
  const coin = (x, y, w, h, fill = '#E8B33F') =>
    `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - h).toFixed(1)}" width="${w}" height="${h}" rx="${(h * 0.42).toFixed(1)}" fill="${fill}" stroke="${OUT}" stroke-width="3"/>`;
  // A tower of n coins on y; fill(i) colours the coin i, from 0 at the bottom.
  const tower = (x, y, n, w, h, fill) => {
    let s = '';
    for (let i = 0; i < n; i++) s += coin(x, y - i * h, w, h, fill ? fill(i) : undefined);
    return s;
  };
  // A pile of coins on y, its middle at x: rows of touching coins, the longest at the bottom.
  const pile = (x, y, rows, w = 84, h = 30) =>
    rows
      .map((n, r) =>
        Array.from({ length: n }, (_, i) =>
          coin(x + (i - (n - 1) / 2) * (w + 2), y - r * h, w, h),
        ).join(''),
      )
      .join('');
  // A double arrow from y0 up to y1 at x: how far apart two heights are.
  const gap = (x, y0, y1, col) =>
    `<path d="M ${x} ${y0} V ${y1} M ${x - 18} ${y1 + 24} L ${x} ${y1} L ${x + 18} ${y1 + 24} M ${x - 18} ${y0 - 24} L ${x} ${y0} L ${x + 18} ${y0 - 24}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shirt = (x, y, z, n = '?') =>
    place(
      x,
      y,
      z,
      `<path d="M 0 -150 q 0 -34 26 -30" fill="none" ${st} stroke-width="9"/><path d="M -120 -130 L 120 -130 L 0 -168 Z" fill="none" ${st}/>` +
        `<path d="M -58 -128 Q 0 -92 58 -128 L 128 -100 L 108 -20 L 84 -30 V 130 H -84 V -30 L -108 -20 L -128 -100 Z" fill="#E0633F" ${st}/><path d="M -58 -128 Q 0 -92 58 -128" fill="none" stroke="#FFFDF5" stroke-width="10"/>` +
        HUD.T(0, 66, n, { size: 120, fill: '#FFFDF5' }),
    );
  // The court: a wall, a wooden floor and a hoop with its board.
  const court = () => {
    let s = `<rect x="42" y="26" width="1836" height="690" fill="#E8EEF5"/><rect x="42" y="716" width="1836" height="226" fill="#D9A766"/>`;
    for (let i = 1; i < 4; i++)
      s += `<path d="M 42 ${716 + i * 56} H 1878" stroke="#C48F4E" stroke-width="4"/>`;
    s += `<path d="M 42 830 Q 480 740 900 942" fill="none" stroke="#FFFDF5" stroke-width="9"/>`;
    s += `<rect x="70" y="150" width="28" height="600" fill="#8C96A3" ${st}/><rect x="98" y="110" width="40" height="230" rx="6" fill="#FFFFFF" ${st}/><path d="M 138 300 H 268" stroke="#E0633F" stroke-width="16" stroke-linecap="round"/><path d="M 150 308 L 172 410 M 184 308 L 192 410 M 222 308 L 214 410 M 256 308 L 234 410 M 160 345 H 246 M 168 382 H 238" stroke="#9AA6B5" stroke-width="5"/>`;
    return s;
  };
  const ball = (x, y, z, r = 0) =>
    place(
      x,
      y,
      z,
      `<circle r="54" fill="#E58A3B" ${st}/><path d="M -54 0 H 54 M 0 -54 V 54 M -38 -38 Q 0 0 -38 38 M 38 -38 Q 0 0 38 38" fill="none" ${st}/>`,
      r,
    );
  const bus = (x, y, z, name, col) =>
    place(
      x,
      y,
      z,
      `<rect x="-210" y="-230" width="420" height="190" rx="30" fill="${col}" ${st}/>` +
        [0, 1, 2, 3]
          .map(
            (i) =>
              `<rect x="${-186 + i * 92}" y="-206" width="74" height="70" rx="10" fill="#CFE6F6" ${st}/>`,
          )
          .join('') +
        HUD.T(-20, -62, name, { size: 62 }) +
        [-120, 120]
          .map(
            (cx) =>
              `<circle cx="${cx}" cy="-36" r="38" fill="#2B3A4F" ${st}/><circle cx="${cx}" cy="-36" r="15" fill="#C6D0DC"/>`,
          )
          .join(''),
    );
  return { coin, tower, pile, gap, shirt, court, ball, bus, place };
})();
