// The garden tiles (a blue circle in a gold square), the gate (a triangle in a semicircle) and the
// school garden (scene mode, docs/RICH_VIDEO_LAYOUT.md). Every shape is drawn from its radius.
window.Tile = (() => {
  const OUT = '#0A1A30';
  const GOLD = '#F0C24B',
    BLUE = '#3F8FCB',
    CLAY = '#EFE6D6';
  const f = (n) => n.toFixed(1);
  // A tile with its middle at (x, y), the circle's radius r in pixels. Each part has its own colour
  // and opacity, so that the square and the circle can light up on their own.
  function tile(x, y, r, o = {}) {
    let s = `<g opacity="${(o.op ?? 1).toFixed(3)}">`;
    s += `<rect x="${f(x - r)}" y="${f(y - r)}" width="${f(2 * r)}" height="${f(2 * r)}" fill="${o.gold ?? GOLD}" stroke="${OUT}" stroke-width="${o.sw ?? 5}"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${o.blue ?? BLUE}" stroke="${OUT}" stroke-width="${o.sw ?? 5}"/>`;
    return s + '</g>';
  }
  // The gate's picture: a triangle in a semicircle, the middle of the straight side at (x, y).
  function gate(x, y, r, o = {}) {
    return `<g opacity="${(o.op ?? 1).toFixed(3)}"><path d="M ${f(x - r)} ${f(y)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z" fill="${o.gold ?? GOLD}" stroke="${OUT}" stroke-width="${o.sw ?? 5}"/><path d="M ${f(x - r)} ${f(y)} L ${f(x)} ${f(y - r)} L ${f(x + r)} ${f(y)} Z" fill="${o.blue ?? BLUE}" stroke="${OUT}" stroke-width="${o.sw ?? 5}" stroke-linejoin="round" opacity="${(o.tri ?? 1).toFixed(3)}"/></g>`;
  }
  // The garden: a sky, a wall of clay bricks, grass from y down.
  function garden(y) {
    let s = `<rect width="1920" height="1080" fill="#BFE3F7"/><circle cx="1720" cy="130" r="70" fill="#FCE7B0"/>`;
    s += `<rect y="220" width="1920" height="${y - 220}" fill="${CLAY}" stroke="${OUT}" stroke-width="4"/>`;
    let d = '';
    for (let j = 1; 220 + j * 70 < y; j++) d += `M 0 ${220 + j * 70} H 1920 `;
    for (let j = 0; 220 + j * 70 < y; j++)
      for (let i = 0; i < 14; i++) {
        const x = i * 150 + (j % 2 ? 75 : 0);
        d += `M ${x} ${220 + j * 70} V ${Math.min(y, 290 + j * 70)} `;
      }
    s += `<path d="${d}" stroke="#D9CBB2" stroke-width="3"/>`;
    s += `<rect y="${y}" width="1920" height="${1080 - y}" fill="#6FB36B"/><path d="M 0 ${y} H 1920" stroke="${OUT}" stroke-width="4"/>`;
    for (let i = 0; i < 26; i++)
      s += `<path d="M ${30 + i * 76} ${y + 26 + (i % 3) * 18} l 8 -20 l 8 20" fill="none" stroke="#4E9450" stroke-width="4" stroke-linecap="round"/>`;
    return s;
  }
  return { OUT, GOLD, BLUE, CLAY, tile, gate, garden };
})();
