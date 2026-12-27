// The lesson's small pictures, in the shared flat style: Eslam's bed, the alarm clock ringing and a
// stopwatch.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round"`;
  const at = (x, y, z, s, r = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})">${s}</g>`;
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
  // A leg in pyjamas that comes out of the blanket over the side of the bed; u is how far (0 to 1).
  const leg = (x, y, z, u) =>
    u <= 0
      ? ''
      : at(
          x,
          y,
          z,
          `<clipPath id="legout"><rect x="-90" y="0" width="200" height="260"/></clipPath><g clip-path="url(#legout)"><g transform="translate(0 ${(-(1 - u) * 196).toFixed(1)})"><path d="M -26 0 V 150 H 26 V 0 Z" fill="#4F8FC4" ${st}/><path d="M -26 40 H 26 M -26 84 H 26" stroke="#FFFFFF" stroke-width="8"/><path d="M -20 150 V 184 H 58 C 66 158 36 160 20 150 Z" fill="#8D5524" ${st}/></g></g>`,
        );
  // A stopwatch, 200 wide, centred at (x, y); its hand goes once round in 6 seconds.
  const watch = (x, y, z, t, text) =>
    at(
      x,
      y,
      z,
      `<rect x="-16" y="-142" width="32" height="34" rx="6" fill="#8C96A3" ${st}/><circle r="106" fill="#C9A35B" ${st}/><circle r="86" fill="#FFFFFF" ${st}/><path d="M 0 0 L ${(62 * Math.sin(t * 1.05)).toFixed(1)} ${(-62 * Math.cos(t * 1.05)).toFixed(1)}" stroke="#B23434" stroke-width="8" stroke-linecap="round"/><circle r="10" fill="${OUT}"/>${text ? HUD.T(0, 168, text, { size: 52 }) : ''}`,
    );
  return { bed, alarm, leg, watch };
})();
