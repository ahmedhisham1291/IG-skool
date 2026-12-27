// The lesson's small pictures, in the shared flat style: a fork, a spoon, a bowl of soup, a
// lunch box and the bean plant in its pot.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (x, y, z, s, r = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})">${s}</g>`;
  // A fork, 300 long, its middle at (x, y), the prongs up.
  const fork = (x, y, z, r = 0) =>
    at(
      x,
      y,
      z,
      `<path d="M -34 -150 V -84 Q -34 -44 -11 -38 L -13 140 Q 0 158 13 140 L 11 -38 Q 34 -44 34 -84 V -150 H 22 V -86 H 7 V -150 H -7 V -86 H -22 V -150 Z" fill="#C6D0DC" ${st}/>`,
      r,
    );
  // A spoon, 300 long, its middle at (x, y), the bowl of the spoon up.
  const spoon = (x, y, z, r = 0) =>
    at(
      x,
      y,
      z,
      `<path d="M -11 -52 L -13 140 Q 0 158 13 140 L 11 -52 Z" fill="#C6D0DC" ${st}/><ellipse cx="0" cy="-98" rx="38" ry="54" fill="#C6D0DC" ${st}/><ellipse cx="-6" cy="-102" rx="22" ry="36" fill="#E9EEF4"/>`,
      r,
    );
  // A bowl of soup, 360 wide, standing on (x, y), with steam.
  const soup = (x, y, z, t) =>
    at(
      x,
      y,
      z,
      [-70, 0, 70]
        .map(
          (d, i) =>
            `<path d="M ${d} ${-205 - 8 * Math.sin(t * 2 + i)} q 18 -26 0 -52 q -18 -26 0 -52" fill="none" stroke="#B9C6D8" stroke-width="9" stroke-linecap="round"/>`,
        )
        .join('') +
        `<ellipse cx="0" cy="0" rx="130" ry="16" fill="${OUT}" opacity="0.14"/><path d="M -180 -150 Q -160 -10 -60 -6 H 60 Q 160 -10 180 -150 Z" fill="#3E86BD" ${st}/><ellipse cx="0" cy="-150" rx="180" ry="38" fill="#FFFFFF" ${st}/><ellipse cx="0" cy="-147" rx="156" ry="27" fill="#E58A3C" ${st}/><circle cx="-50" cy="-150" r="10" fill="#5DAE5B"/><circle cx="36" cy="-144" r="10" fill="#5DAE5B"/><circle cx="80" cy="-154" r="8" fill="#5DAE5B"/>`,
    );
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
  // A lunch box, 420 wide, standing on (x, y); its lid turns up as u goes from 0 to 1.
  const box = (x, y, z, u) =>
    at(
      x,
      y,
      z,
      `<g transform="translate(-200 -150) rotate(${-100 * u})"><path d="M 0 0 V -34 Q 0 -60 26 -60 H 374 Q 400 -60 400 -34 V 0 Z" fill="#E8B33F" ${st}/></g><rect x="-200" y="-150" width="400" height="150" rx="18" fill="#C8504F" ${st}/><rect x="-34" y="-150" width="68" height="40" rx="8" fill="#C6D0DC" ${st}/>`,
    );
  return { fork, spoon, soup, plant, box };
})();
