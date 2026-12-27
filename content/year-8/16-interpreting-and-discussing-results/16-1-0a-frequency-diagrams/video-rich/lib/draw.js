// The lesson's small pictures, in the shared flat style: a pencil, the empty pencil pot, and
// Eslam's bed with the alarm clock ringing.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round"`;
  const at = (x, y, z, s, r = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})">${s}</g>`;
  // A pencil, 260 long, centred at (x, y), its point to the right.
  const pencil = (x, y, z, r = 0, col = '#E8B33F') =>
    at(
      x,
      y,
      z,
      `<rect x="-130" y="-16" width="26" height="32" rx="8" fill="#E58F9C" ${st}/><rect x="-106" y="-16" width="20" height="32" fill="#C6D0DC" ${st}/><rect x="-86" y="-16" width="160" height="32" fill="${col}" ${st}/><path d="M -86 -5 H 74 M -86 6 H 74" stroke="${OUT}" stroke-width="2" opacity="0.35"/><path d="M 74 -16 L 130 0 L 74 16 Z" fill="#F0D9B5" ${st}/><path d="M 112 -5 L 130 0 L 112 5 Z" fill="${OUT}"/>`,
      r,
    );
  // The class's pencil pot, empty, 260 wide, standing on (x, y).
  const pot = (x, y, z) =>
    at(
      x,
      y,
      z,
      `<ellipse cx="0" cy="0" rx="150" ry="20" fill="${OUT}" opacity="0.14"/><path d="M -130 -300 L -108 -10 Q 0 24 108 -10 L 130 -300 Z" fill="#3E86BD" ${st}/><path d="M 60 -296 L 48 0 Q 92 -4 108 -10 L 130 -300 Z" fill="${OUT}" opacity="0.12"/><ellipse cx="0" cy="-300" rx="130" ry="36" fill="#1B2A3F" ${st}/><rect x="-86" y="-190" width="172" height="84" rx="10" fill="#FFFFFF" ${st}/>${HUD.T(0, -134, 'pencils', { size: 44 })}`,
    );
  // A bed seen from the side, 900 wide, standing on (x, y): someone is under the blanket.
  function bed(x, y, z, t) {
    const up = 5 * Math.sin(t * 1.7);
    return at(
      x,
      y,
      z,
      `<rect x="-450" y="-330" width="34" height="330" rx="10" fill="#8A5A2B" ${st}/><rect x="416" y="-210" width="34" height="210" rx="10" fill="#8A5A2B" ${st}/><rect x="-430" y="-110" width="860" height="56" fill="#A8713A" ${st}/><rect x="-416" y="-166" width="832" height="58" rx="18" fill="#F5F7FA" ${st}/><rect x="-404" y="-226" width="190" height="72" rx="30" fill="#FFFFFF" ${st}/><path d="M -236 -140 C -230 ${-276 - up} -90 ${-300 - up} 30 ${-262 - up} C 150 -236 330 -236 410 -190 V -110 H -236 Z" fill="#C8504F" ${st}/><path d="M -120 ${-262 - up} V -112 M 60 ${-240 - up} V -112 M 240 -222 V -112" stroke="${OUT}" stroke-width="3" opacity="0.3"/>`,
    );
  }
  // An alarm clock, 200 wide, centred at (x, y); it shakes while it rings.
  const alarm = (x, y, z, t, ring = 1) =>
    at(
      x,
      y,
      z,
      `<path d="M -62 78 L -84 112 M 62 78 L 84 112" stroke="${OUT}" stroke-width="14" stroke-linecap="round"/><circle cx="-58" cy="-86" r="34" fill="#E8B33F" ${st}/><circle cx="58" cy="-86" r="34" fill="#E8B33F" ${st}/><circle r="98" fill="#1C6FB7" ${st}/><circle r="76" fill="#FFFFFF" ${st}/><path d="M 0 0 V -52 M 0 0 L 34 20" stroke="${OUT}" stroke-width="9" stroke-linecap="round"/>`,
      ring * 7 * Math.sin(t * 34),
    );
  return { pencil, pot, bed, alarm };
})();
