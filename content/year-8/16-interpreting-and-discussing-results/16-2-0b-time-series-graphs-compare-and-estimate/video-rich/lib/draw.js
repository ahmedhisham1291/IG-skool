// The lesson's small pictures, in the shared flat style: juice boxes, hot chocolate, a table, a chair, a
// bag, a glass of tea, a thermometer, the bean plants, a window and the school cat.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (x, y, z, s, r = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})">${s}</g>`;
  // A juice box, 80 wide and 120 high, standing on (x, y).
  const juice = (x, y, z, r = 0) =>
    at(
      x,
      y,
      z,
      `<path d="M 14 -120 L 24 -160 H 44" fill="none" stroke="${OUT}" stroke-width="11"/><path d="M 14 -120 L 24 -160 H 44" fill="none" stroke="#FFFFFF" stroke-width="5"/><rect x="-40" y="-120" width="80" height="120" rx="6" fill="#4A9BD8" ${st}/><circle cx="0" cy="-58" r="24" fill="#F29E4C" ${st} stroke-width="4"/><path d="M 4 -82 q 12 -16 22 -8" fill="none" stroke="#2E7D4F" stroke-width="7" stroke-linecap="round"/>`,
      r,
    );
  // A packet of hot chocolate, 80 wide and 100 high, standing on (x, y).
  const packet = (x, y, z) =>
    at(
      x,
      y,
      z,
      `<path d="M -40 0 V -92 L -30 -100 L -20 -92 L -10 -100 L 0 -92 L 10 -100 L 20 -92 L 30 -100 L 40 -92 V 0 Z" fill="#8B4A1F" ${st}/><rect x="-26" y="-66" width="52" height="40" rx="6" fill="#FBE3C4"/><path d="M -12 -40 v -14 h 20 v 14 a 10 10 0 0 1 -20 0" fill="#8B4A1F"/>`,
    );
  // A table 700 wide whose top is at y, a chair and a bag on the floor.
  const table = (x, y) =>
    `<rect x="${x + 40}" y="${y}" width="26" height="300" fill="#A8713A" ${st}/><rect x="${x + 634}" y="${y}" width="26" height="300" fill="#A8713A" ${st}/><rect x="${x}" y="${y - 30}" width="700" height="40" rx="10" fill="#C98F56" ${st}/>`;
  const chair = (x, y) =>
    `<path d="M ${x} ${y - 330} V ${y} M ${x + 190} ${y - 150} V ${y}" ${st} stroke-width="22"/><path d="M ${x} ${y - 330} V ${y} M ${x + 190} ${y - 150} V ${y}" stroke="#A8713A" stroke-width="12" stroke-linecap="round"/><rect x="${x - 12}" y="${y - 330}" width="24" height="130" rx="8" fill="#C98F56" ${st}/><rect x="${x - 12}" y="${y - 172}" width="220" height="30" rx="8" fill="#C98F56" ${st}/>`;
  const bag = (x, y, z) =>
    at(
      x,
      y,
      z,
      `<path d="M -50 -150 q 50 -90 100 0" fill="none" ${st} stroke-width="12"/><path d="M -110 -150 H 110 L 130 -20 Q 130 0 108 0 H -108 Q -130 0 -130 -20 Z" fill="#C8504F" ${st}/><rect x="-44" y="-96" width="88" height="54" rx="8" fill="#E9A5A4" ${st}/>`,
    );
  // A glass of tea, 180 wide, standing on (x, y); heat from 0 to 1 is how much steam it gives.
  const tea = (x, y, z, t, heat = 1) =>
    at(
      x,
      y,
      z,
      `<g opacity="${heat.toFixed(2)}">${[-46, 0, 46]
        .map(
          (d, i) =>
            `<path d="M ${d} ${-276 - 8 * Math.sin(t * 2.2 + i)} q 18 -26 0 -52 q -18 -26 0 -52" fill="none" stroke="#B9C6D8" stroke-width="9" stroke-linecap="round"/>`,
        )
        .join(
          '',
        )}</g><ellipse cx="0" cy="0" rx="150" ry="20" fill="#FFFFFF" ${st}/><path d="M -86 -250 Q -60 -130 -70 -12 H 70 Q 60 -130 86 -250 Z" fill="#E8F2FA" ${st}/><path d="M -78 -206 Q -58 -120 -64 -18 H 64 Q 58 -120 78 -206 Z" fill="#B5521B"/><ellipse cx="0" cy="-206" rx="78" ry="13" fill="#D9762E"/>`,
    );
  // A thermometer, 440 high, its bulb's middle at (x, y); u from 0 to 1 is how full it is.
  const thermo = (x, y, z, u) =>
    at(
      x,
      y,
      z,
      `<rect x="-30" y="-420" width="60" height="430" rx="30" fill="#FFFFFF" ${st}/><circle cx="0" cy="0" r="50" fill="#C8504F" ${st}/><rect x="-13" y="${(-40 - 340 * u).toFixed(1)}" width="26" height="${(50 + 340 * u).toFixed(1)}" rx="12" fill="#C8504F"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M 32 ${-80 - i * 60} h 26" ${st} stroke-width="4"/>`).join('')}`,
    );
  // A window 360 wide and 420 high, its top left at (x, y): the sun, or a dark corner.
  const win = (x, y, sunny) =>
    `<rect x="${x}" y="${y}" width="360" height="420" rx="12" fill="${sunny ? '#CDE6F7' : '#5D6B80'}" ${st} stroke-width="12"/>${
      sunny
        ? `<circle cx="${x + 240}" cy="${y + 110}" r="54" fill="#F2C94C" ${st}/>`
        : `<path d="M ${x + 6} ${y + 6} H ${x + 354} V ${y + 414} H ${x + 6} Z" fill="#33415A"/>`
    }${sunny ? `<path d="M ${x + 180} ${y} V ${y + 420} M ${x} ${y + 210} H ${x + 360}" stroke="${OUT}" stroke-width="10"/>` : ''}`;
  // The bean plant in its pot, standing on (x, y); its stem is len long, with a pair of leaves each 60.
  function plant(x, y, z, len) {
    let s = `<path d="M 0 -120 C 14 ${-120 - len * 0.4} -14 ${-120 - len * 0.7} 0 ${-120 - len}" fill="none" stroke="#3E8E41" stroke-width="12" stroke-linecap="round"/>`;
    for (let d = 40; d <= len; d += 60)
      s += `<path d="M 0 ${-120 - d} q 40 -44 84 -14 q -34 40 -84 14 Z" fill="#5DAE5B" ${st}/><path d="M 0 ${-134 - d} q -40 -44 -84 -14 q 34 40 84 14 Z" fill="#5DAE5B" ${st}/>`;
    return at(
      x,
      y,
      z,
      `<ellipse cx="0" cy="0" rx="96" ry="14" fill="${OUT}" opacity="0.14"/>${s}<path d="M -80 -110 L -58 0 H 58 L 80 -110 Z" fill="#C8703A" ${st}/><rect x="-92" y="-134" width="184" height="34" rx="8" fill="#D98A4E" ${st}/>`,
    );
  }
  // The school cat, sitting on (x, y), 300 high; its tail moves a little.
  const cat = (x, y, z, t) =>
    at(
      x,
      y,
      z,
      `<ellipse cx="0" cy="0" rx="120" ry="14" fill="${OUT}" opacity="0.14"/><path d="M 74 -20 C 150 -10 ${166 + 8 * Math.sin(t * 1.8)} -90 ${126 + 12 * Math.sin(t * 1.8)} -130" fill="none" stroke="${OUT}" stroke-width="34" stroke-linecap="round"/><path d="M 74 -20 C 150 -10 ${166 + 8 * Math.sin(t * 1.8)} -90 ${126 + 12 * Math.sin(t * 1.8)} -130" fill="none" stroke="#E58A3C" stroke-width="24" stroke-linecap="round"/><path d="M -84 -4 C -100 -110 -60 -170 0 -170 C 60 -170 100 -110 84 -4 Z" fill="#E58A3C" ${st}/><path d="M -36 -4 C -44 -70 -20 -110 0 -110 C 20 -110 44 -70 36 -4 Z" fill="#FBE3C4"/><path d="M -76 -236 L -72 -306 L -26 -276 Z M 76 -236 L 72 -306 L 26 -276 Z" fill="#E58A3C" ${st}/><ellipse cx="0" cy="-216" rx="86" ry="72" fill="#E58A3C" ${st}/><path d="M -44 -226 h 30 M 14 -226 h 30" ${st} stroke-width="7"/><path d="M -10 -200 h 20 l -10 12 Z" fill="#C8504F"/><path d="M -20 -178 q 10 10 20 0 q 10 10 20 0" fill="none" ${st} stroke-width="4"/><path d="M -62 -196 h -44 M -62 -184 l -40 12 M 62 -196 h 44 M 62 -184 l 40 12" ${st} stroke-width="3.5"/><path d="M -18 -286 v 24 M 0 -288 v 26 M 18 -286 v 24" ${st} stroke-width="6"/>`,
    );
  // A cup of hot chocolate, 200 wide, standing on (x, y), with steam.
  const cup = (x, y, z, t) =>
    at(
      x,
      y,
      z,
      [-34, 34]
        .map(
          (d, i) =>
            `<path d="M ${d} ${-190 - 7 * Math.sin(t * 2 + i)} q 16 -22 0 -44 q -16 -22 0 -44" fill="none" stroke="#B9C6D8" stroke-width="8" stroke-linecap="round"/>`,
        )
        .join('') +
        `<path d="M 80 -120 q 64 0 54 46 q -10 38 -66 36" fill="none" stroke="${OUT}" stroke-width="26"/><path d="M 80 -120 q 64 0 54 46 q -10 38 -66 36" fill="none" stroke="#3E86BD" stroke-width="16"/><path d="M -90 -150 L -70 -12 Q -68 0 -54 0 H 54 Q 68 0 70 -12 L 90 -150 Z" fill="#3E86BD" ${st}/><ellipse cx="0" cy="-150" rx="90" ry="22" fill="#6B3F22" ${st}/><rect x="-34" y="-164" width="30" height="20" rx="6" fill="#FFFFFF"/><rect x="8" y="-158" width="28" height="18" rx="6" fill="#FFFFFF"/>`,
    );
  return { juice, packet, table, chair, bag, tea, thermo, win, plant, cat, cup };
})();
