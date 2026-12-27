// The lesson's small pictures, in the shared flat style: a fork, a spoon and a bowl of soup.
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
  return { fork, spoon, soup };
})();
