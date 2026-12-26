// The lesson's small pictures, in the shared flat style: a go-kart with its driver, a strip of
// track and a trophy.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round"`;
  const at = (x, y, z, s) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${z})">${s}</g>`;
  // A go-kart driving right, about 300 wide, its wheels on (x, y); `turn` turns the wheels.
  function kart(x, y, z, col, turn = 0) {
    const wheel = (cx) =>
      `<g transform="translate(${cx} -34) rotate(${turn.toFixed(0)})"><circle r="34" fill="#1B2A3F" ${st}/><circle r="14" fill="#C6D0DC"/><path d="M -12 0 H 12 M 0 -12 V 12" stroke="${OUT}" stroke-width="4"/></g>`;
    return at(
      x,
      y,
      z,
      `<path d="M -150 -60 L -140 -104 H -60 L -30 -72 H 80 L 150 -48 V -30 H -150 Z" fill="${col}" ${st}/>
      <path d="M -120 -104 L -132 -168 H -108 L -92 -104 Z" fill="#2B3E58" ${st}/>
      <path d="M -96 -92 C -100 -160 -40 -166 -28 -120 L 20 -112 L 18 -96 L -36 -92 Z" fill="#F5F7FA" ${st}/>
      <path d="M 26 -76 L 12 -124" stroke="${OUT}" stroke-width="9" stroke-linecap="round"/>
      <circle cx="-56" cy="-184" r="42" fill="${col}" ${st}/><path d="M -52 -200 H -15 C -12 -188 -14 -176 -20 -168 H -52 Z" fill="#BFE3F7" ${st}/>
      ${wheel(-98)}${wheel(98)}`,
    );
  }
  // A strip of track from x0 to x1, its middle at y; `move` slides the dashes.
  function track(x0, x1, y, h, move = 0) {
    let s = `<rect x="${x0}" y="${y - h / 2}" width="${x1 - x0}" height="${h}" fill="#5A6675"/>`;
    for (let x = x0, i = 0; x < x1; x += 60, i++) {
      const w = Math.min(60, x1 - x);
      for (const e of [y - h / 2 - 9, y + h / 2 - 9])
        s += `<rect x="${x}" y="${e}" width="${w}" height="18" fill="${i % 2 ? '#C23B3B' : '#FFFFFF'}"/>`;
    }
    for (let x = x0 + 120 - (move % 120); x < x1 - 60; x += 120)
      s += `<rect x="${x.toFixed(1)}" y="${y - 5}" width="60" height="10" fill="#FFFFFF" opacity="0.8"/>`;
    return s;
  }
  function trophy(x, y, z) {
    const ear = 'M -62 -190 C -120 -190 -116 -110 -44 -110 M 62 -190 C 120 -190 116 -110 44 -110';
    return at(
      x,
      y,
      z,
      `<path d="${ear}" fill="none" stroke="${OUT}" stroke-width="20"/><path d="${ear}" fill="none" stroke="#C9A35B" stroke-width="11"/>
      <path d="M -68 -216 H 68 C 68 -120 40 -84 0 -80 C -40 -84 -68 -120 -68 -216 Z" fill="#E3C27F" ${st}/><rect x="-12" y="-82" width="24" height="40" fill="#C9A35B" ${st}/><rect x="-60" y="-44" width="120" height="44" rx="6" fill="#2B3E58" ${st}/>`,
    );
  }
  return { kart, track, trophy };
})();
