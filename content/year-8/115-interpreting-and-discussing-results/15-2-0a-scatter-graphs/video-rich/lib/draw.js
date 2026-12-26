// The lesson's small pictures, in the shared flat style: a phone, a sun, an ice cream and a
// sunburnt face.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round"`;
  const at = (x, y, z, s) => `<g transform="translate(${x} ${y}) scale(${z})">${s}</g>`;
  // A phone, 300 x 600, centred at (x, y); its screen shows a battery with `level` (0 to 1) and
  // the text under it.
  function phone(x, y, z, o = {}) {
    const low = o.level < 0.2;
    let s = `<rect x="-150" y="-300" width="300" height="600" rx="40" fill="${o.body || '#1B2A3F'}" ${st}/><rect x="-128" y="-262" width="256" height="524" rx="16" fill="#F5F7FA"/><rect x="-34" y="-286" width="68" height="10" rx="5" fill="#5B6F8C"/>`;
    s += `<rect x="-84" y="-96" width="160" height="84" rx="14" fill="#FFFFFF" ${st}/><rect x="80" y="-72" width="14" height="36" rx="5" fill="${OUT}"/>`;
    s += `<rect x="-74" y="-86" width="${(140 * o.level).toFixed(1)}" height="64" rx="7" fill="${low ? '#C23B3B' : '#0E7A5B'}"/>`;
    s += HUD.T(0, 86, o.text, { size: o.size || 84, fill: low ? '#B23434' : Work.INK });
    if (o.sub) s += HUD.T(0, 140, o.sub, { size: 44, fill: Work.INK2 });
    return at(x, y, z, s);
  }
  function sun(x, y, z) {
    let s = '';
    for (let i = 0; i < 12; i++)
      s += `<path d="M 0 -92 V -124" stroke="#E0A230" stroke-width="12" stroke-linecap="round" transform="rotate(${i * 30})"/>`;
    return at(x, y, z, s + `<circle r="72" fill="#F6C546" ${st}/>`);
  }
  function iceCream(x, y, z) {
    return at(
      x,
      y,
      z,
      `<path d="M -52 0 L 0 140 L 52 0 Z" fill="#E0A24F" ${st}/><path d="M -30 14 L 14 100 M 30 14 L -14 100" stroke="#B9814B" stroke-width="5"/>
      <circle cx="0" cy="-86" r="50" fill="#F7E3C0" ${st}/><circle cx="-34" cy="-24" r="46" fill="#F2B6C6" ${st}/><circle cx="36" cy="-24" r="46" fill="#8A5A3B" ${st}/>`,
    );
  }
  function burnt(x, y, z) {
    return at(
      x,
      y,
      z,
      `<circle r="86" fill="#E98A72" ${st}/><ellipse cx="-46" cy="14" rx="22" ry="15" fill="#D2553F"/><ellipse cx="46" cy="14" rx="22" ry="15" fill="#D2553F"/><ellipse cx="0" cy="-4" rx="13" ry="10" fill="#D2553F"/>
      <circle cx="-30" cy="-22" r="8" fill="${OUT}"/><circle cx="30" cy="-22" r="8" fill="${OUT}"/><path d="M -50 -46 l 30 8 M 50 -46 l -30 8 M -28 46 q 28 -22 56 0" fill="none" stroke="${OUT}" stroke-width="6" stroke-linecap="round"/>`,
    );
  }
  return { phone, sun, iceCream, burnt };
})();
