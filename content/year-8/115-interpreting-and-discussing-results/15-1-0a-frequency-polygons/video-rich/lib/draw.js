// The lesson's small pictures, in the shared flat style: a television before the match, a
// takeaway bag, a burger and the vet's dog on its scales.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round"`;
  const at = (x, y, z, s) => `<g transform="translate(${x} ${y}) scale(${z})">${s}</g>`;
  // A television showing the pitch and the ball on the centre spot; (x, y) its top left.
  function tv(x, y, z) {
    let s = `<rect x="0" y="0" width="900" height="520" rx="26" fill="#1B2A3F" ${st}/><rect x="24" y="24" width="852" height="472" rx="8" fill="#3E9B5F"/>`;
    for (let i = 0; i < 6; i += 2)
      s += `<rect x="${24 + i * 142}" y="24" width="142" height="472" fill="#38905A"/>`;
    s += `<g fill="none" stroke="#FFFFFF" stroke-width="6"><path d="M 450 24 V 496"/><circle cx="450" cy="260" r="92"/><rect x="24" y="130" width="120" height="260"/><rect x="756" y="130" width="120" height="260"/></g>`;
    s += `<circle cx="450" cy="260" r="26" fill="#FFFFFF" ${st}/><path d="M 450 246 l 13 10 l -5 15 h -16 l -5 -15 z" fill="${OUT}"/>`;
    s += `<path d="M 330 520 L 300 566 H 600 L 570 520 Z" fill="#2B3E58" ${st}/>`;
    return at(x, y, z, s);
  }
  // A burger, 200 wide, centred at (x, y).
  function burger(x, y, z) {
    return at(
      x,
      y,
      z,
      `<path d="M -96 -14 C -96 -92 96 -92 96 -14 Z" fill="#E0A24F" ${st}/>
      <g fill="#FBF0D8"><ellipse cx="-40" cy="-50" rx="8" ry="5"/><ellipse cx="0" cy="-62" rx="8" ry="5"/><ellipse cx="42" cy="-48" rx="8" ry="5"/></g>
      <path d="M -102 -14 q 17 22 34 0 q 17 22 34 0 q 17 22 34 0 q 17 22 34 0 q 17 22 34 0 q 17 22 34 0 v 12 h -204 z" fill="#5DAE5B" ${st}/>
      <rect x="-98" y="4" width="196" height="28" rx="14" fill="#7A4526" ${st}/>
      <path d="M -94 34 H 94 V 48 C 94 68 -94 68 -94 48 Z" fill="#E0A24F" ${st}/>`,
    );
  }
  // A paper takeaway bag, 160 wide, standing on (x, y).
  function bag(x, y, z) {
    return at(
      x,
      y,
      z,
      `<path d="M -80 0 L -86 -190 L -60 -204 L -34 -190 L -8 -204 L 18 -190 L 44 -204 L 86 -190 L 80 0 Z" fill="#D9B27C" ${st}/><path d="M 52 0 L 58 -194" stroke="#B98F58" stroke-width="5"/>${burger(-12, -86, 0.5)}`,
    );
  }
  // A dog sitting on a flat scale, about 300 wide, the scale standing on (x, y).
  function dog(x, y, z) {
    return at(
      x,
      y,
      z,
      `<rect x="-150" y="-34" width="300" height="34" rx="10" fill="#C6D0DC" ${st}/><rect x="-46" y="-26" width="92" height="18" rx="5" fill="#1B2A3F"/>
      <path d="M 74 -70 q 62 -10 54 -72" fill="none" stroke="${OUT}" stroke-width="26" stroke-linecap="round"/><path d="M 74 -70 q 62 -10 54 -72" fill="none" stroke="#C58A4B" stroke-width="16" stroke-linecap="round"/>
      <path d="M -52 -36 C -62 -130 -40 -190 6 -190 C 60 -186 96 -110 92 -36 Z" fill="#C58A4B" ${st}/>
      <path d="M -52 -36 C -56 -90 -46 -126 -26 -150 C 4 -120 4 -76 -4 -36 Z" fill="#F0DDBF"/>
      <path d="M -62 -36 V -110 M -16 -36 V -100" stroke="${OUT}" stroke-width="5"/>
      <ellipse cx="-30" cy="-212" rx="62" ry="54" fill="#C58A4B" ${st}/>
      <ellipse cx="-66" cy="-194" rx="36" ry="26" fill="#F0DDBF" ${st}/><ellipse cx="-90" cy="-204" rx="13" ry="10" fill="${OUT}"/>
      <path d="M 0 -254 C 44 -260 52 -200 26 -168 C 6 -180 -2 -216 0 -254 Z" fill="#8A5A2B" ${st}/>
      <circle cx="-42" cy="-226" r="8" fill="${OUT}"/><path d="M -78 -180 q 14 10 28 0" fill="none" stroke="${OUT}" stroke-width="4"/>
      <path d="M -48 -160 Q -10 -140 32 -164" fill="none" stroke="#1C6FB7" stroke-width="14"/>`,
    );
  }
  // An old phone, 200 wide, centred at (x, y), its battery nearly empty.
  function phone(x, y, z) {
    return at(
      x,
      y,
      z,
      `<rect x="-100" y="-180" width="200" height="360" rx="28" fill="#5B6F8C" ${st}/><rect x="-82" y="-150" width="164" height="300" rx="8" fill="#F5F7FA"/><rect x="-52" y="-34" width="96" height="56" rx="10" fill="none" ${st}/><rect x="46" y="-18" width="12" height="24" rx="4" fill="${OUT}"/><rect x="-44" y="-26" width="16" height="40" rx="4" fill="#C23B3B"/>`,
    );
  }
  return { tv, burger, bag, dog, phone };
})();
