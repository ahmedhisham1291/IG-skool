// The lesson's small pictures, in the shared flat style: a football, score cards, a card torn in two,
// hooks on a wall and the pitch.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (x, y, z, s, r = 0) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${z.toFixed(3)})">${s}</g>`;
  // A football of radius 46, its middle at (x, y).
  const ball = (x, y, z, r = 0) => {
    let p = '';
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 * Math.PI) / 180;
      p += `<path d="M ${(18 * Math.sin(a)).toFixed(1)} ${(-18 * Math.cos(a)).toFixed(1)} L ${(44 * Math.sin(a)).toFixed(1)} ${(-44 * Math.cos(a)).toFixed(1)}" stroke="${OUT}" stroke-width="4"/>`;
    }
    const c = (k) => {
      const a = (k * 72 * Math.PI) / 180;
      return `${(18 * Math.sin(a)).toFixed(1)} ${(-18 * Math.cos(a)).toFixed(1)}`;
    };
    return at(
      x,
      y,
      z,
      `<circle r="46" fill="#FFFFFF" ${st}/>${p}<path d="M ${[0, 1, 2, 3, 4].map(c).join(' L ')} Z" fill="${OUT}"/>`,
      r,
    );
  };
  // A score card, 150 wide and 120 high, its middle at (x, y).
  const card = (x, y, z, n, r = 0) =>
    at(
      x,
      y,
      z,
      `<rect x="-71" y="-54" width="150" height="120" rx="12" fill="${OUT}" opacity="0.15"/><rect x="-75" y="-60" width="150" height="120" rx="12" fill="#FFFDF5" ${st}/>${HUD.T(0, 26, String(n), { size: 76 })}`,
      r,
    );
  // The torn edge down the middle of a card.
  const EDGE = 'L 6 -40 L -6 -20 L 7 0 L -6 20 L 6 40 L 0 60';
  // The two halves of a card; gap is how far they are apart.
  const torn = (x, y, z, a, b, gap) =>
    at(
      x,
      y,
      z,
      `<g transform="translate(${-gap / 2} 0) rotate(${-gap / 14})"><path d="M 0 -60 ${EDGE} H -63 Q -75 60 -75 48 V -48 Q -75 -60 -63 -60 Z" fill="#CDE0F2" ${st}/>${HUD.T(-37, 26, String(a), { size: 76 })}</g><g transform="translate(${gap / 2} 0) rotate(${gap / 14})"><path d="M 0 -60 ${EDGE} H 63 Q 75 60 75 48 V -48 Q 75 -60 63 -60 Z" fill="#FFFDF5" ${st}/>${HUD.T(37, 26, String(b), { size: 76, fill: Work.SKY_D })}</g>`,
    );
  // A hook on the wall with the stem on it, its tile's middle at (x, y), and a rod len long on which the
  // leaves hang.
  const hook = (x, y, z, n, len = 60) => {
    const rod = `M 60 -8 H ${(70 + len).toFixed(0)} q 26 0 26 -24`;
    return at(
      x,
      y,
      z,
      `<path d="${rod}" fill="none" stroke="${OUT}" stroke-width="17" stroke-linecap="round"/><path d="${rod}" fill="none" stroke="#C6D0DC" stroke-width="8" stroke-linecap="round"/><rect x="-62" y="-50" width="124" height="100" rx="16" fill="#CDE0F2" ${st}/>${HUD.T(0, 26, String(n), { size: 76 })}`,
    );
  };
  // A leaf card that hangs, 92 wide; sway turns it a little.
  const leaf = (x, y, z, n, sway = 0, hot = false) =>
    at(
      x,
      y - 44,
      z,
      `<g transform="rotate(${sway.toFixed(2)})"><path d="M 0 -6 V 6" ${st} stroke-width="7"/><rect x="-42" y="4" width="84" height="88" rx="10" fill="${hot ? '#F0C96A' : '#FFFDF5'}" ${st}/>${HUD.T(0, 74, String(n), { size: 70, fill: Work.SKY_D })}</g>`,
    );
  const wall = (x, y, w, h) => {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#F6E9D6" stroke="#D9C3A0" stroke-width="5"/>`;
    for (let r = 1; r * 90 < h; r++)
      s += `<path d="M ${x + 6} ${y + r * 90} H ${x + w - 6}" stroke="#EAD7BA" stroke-width="4"/>`;
    return s;
  };
  // The pitch: grass with stripes and a goal.
  const pitch = (y) => {
    let s = `<rect x="42" y="${y}" width="1836" height="${942 - y}" fill="#5DAE5B"/>`;
    for (let i = 0; i < 6; i += 2)
      s += `<path d="M ${42 + i * 306} 942 L ${200 + i * 260} ${y} H ${460 + i * 260} L ${348 + i * 306} 942 Z" fill="#6BBB69"/>`;
    s += `<path d="M 1350 ${y + 20} V ${y - 230} H 1810 V ${y + 20}" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linejoin="round"/>`;
    for (let i = 1; i < 9; i++)
      s += `<path d="M ${1350 + i * 51} ${y - 220} V ${y + 10} M 1360 ${y - 220 + i * 26} H 1800" stroke="#B9C6D8" stroke-width="2.5"/>`;
    return s;
  };
  return { ball, card, torn, hook, leaf, wall, pitch, at };
})();
