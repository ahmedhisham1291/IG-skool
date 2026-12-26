// The lesson's small pictures, in the shared flat style: the school bus, the bus stop, a clock,
// Nadeen's notebook and a route between home and school.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round"`;
  const at = (x, y, z, s) => `<g transform="translate(${x.toFixed(1)} ${y}) scale(${z})">${s}</g>`;
  // A school bus, 420 long, its wheels standing on (x, y), driving right.
  function bus(x, y, z, turn = 0) {
    const wheel = (cx) =>
      `<circle cx="${cx}" cy="-34" r="34" fill="#1B2A3F" ${st}/><circle cx="${cx}" cy="-34" r="13" fill="#C6D0DC"/><path d="M ${cx} -34 l ${(20 * Math.cos(turn)).toFixed(1)} ${(20 * Math.sin(turn)).toFixed(1)}" stroke="#1B2A3F" stroke-width="5"/>`;
    let s = `<path d="M -210 -40 V -200 Q -210 -226 -184 -226 H 130 Q 156 -226 164 -200 L 178 -128 H 196 Q 212 -128 212 -108 V -40 Z" fill="#F2B93B" ${st}/>`;
    for (let i = 0; i < 4; i++)
      s += `<rect x="${-186 + i * 76}" y="-196" width="58" height="56" rx="8" fill="#CFE6F7" ${st}/>`;
    s += `<path d="M 122 -196 H 138 L 152 -140 H 122 Z" fill="#CFE6F7" ${st}/><path d="M -210 -104 H 206" stroke="${OUT}" stroke-width="8"/><circle cx="198" cy="-72" r="10" fill="#FFFFFF" ${st}/>`;
    return at(x, y, z, s + wheel(-124) + wheel(118));
  }
  // The bus stop sign, 300 tall, standing on (x, y).
  const stop = (x, y, z) =>
    at(
      x,
      y,
      z,
      `<rect x="-8" y="-300" width="16" height="300" fill="#8C96A3" ${st}/><rect x="-66" y="-330" width="132" height="110" rx="16" fill="#1C6FB7" ${st}/>${HUD.T(0, -258, 'BUS', { size: 52, fill: '#FFFFFF' })}`,
    );
  // A clock of radius 110 showing h hours and m minutes.
  function clock(x, y, z, h, m) {
    const hand = (turn, len, w) =>
      `<path d="M 0 0 L ${(len * Math.sin(turn)).toFixed(1)} ${(-len * Math.cos(turn)).toFixed(1)}" stroke="${OUT}" stroke-width="${w}" stroke-linecap="round"/>`;
    let s = `<circle r="110" fill="#FFFFFF" stroke="${OUT}" stroke-width="8"/>`;
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      s += `<path d="M ${(88 * Math.sin(a)).toFixed(1)} ${(-88 * Math.cos(a)).toFixed(1)} L ${(100 * Math.sin(a)).toFixed(1)} ${(-100 * Math.cos(a)).toFixed(1)}" stroke="${OUT}" stroke-width="6"/>`;
    }
    s += hand(((h + m / 60) * Math.PI) / 6, 52, 12) + hand((m * Math.PI) / 30, 80, 8);
    return at(x, y, z, s + `<circle r="9" fill="#C9A35B"/>`);
  }
  // An open notebook, 340 wide, centred at (x, y), with a title and one line of text.
  const notebook = (x, y, z, title, line, col) =>
    at(
      x,
      y,
      z,
      `<rect x="-180" y="-120" width="360" height="240" rx="16" fill="${col}" ${st}/><rect x="-160" y="-104" width="320" height="208" rx="8" fill="#FFFFFF"/><path d="M -136 -20 H 136 M -136 84 H 136" stroke="#DCE2EA" stroke-width="4"/>${HUD.T(0, -44, title, { size: 46, fill: '#0F2542' })}${HUD.T(0, 50, line, { size: 54, fill: col })}`,
    );
  // A road from a house to a school inside a box 700 wide: path is its line.
  const route = (x, y, path, col) =>
    at(
      x,
      y,
      1,
      `<path d="${path}" fill="none" stroke="#5B6F8C" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-dasharray="22 18"/>
      <path d="M -50 230 V 170 L 0 130 L 50 170 V 230 Z" fill="#F0D9B5" ${st}/><rect x="-14" y="190" width="28" height="40" fill="#8A5A2B" ${st}/>
      <rect x="610" y="-60" width="130" height="90" fill="#FFFFFF" ${st}/><path d="M 600 -60 H 750 L 675 -110 Z" fill="${col}" ${st}/><rect x="660" y="-16" width="30" height="46" fill="#8A5A2B" ${st}/>`,
    );
  return { bus, stop, clock, notebook, route };
})();
