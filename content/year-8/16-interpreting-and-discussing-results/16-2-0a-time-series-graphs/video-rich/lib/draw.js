// The lesson's small pictures, in the shared flat style: a phone, a padlock, a drawer, the school cat,
// a cup of hot chocolate, a ruler and the towers of blocks.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const at = (x, y, z, s, r = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${z})">${s}</g>`;
  // A phone, 200 wide and 380 high, its middle at (x, y); inside is drawn on the screen.
  const phone = (x, y, z, inside = '') =>
    at(
      x,
      y,
      z,
      `<rect x="-100" y="-190" width="200" height="380" rx="28" fill="#0F2542" ${st}/><rect x="-84" y="-160" width="168" height="312" rx="10" fill="#CDE6F7"/><rect x="-24" y="-178" width="48" height="8" rx="4" fill="#4A5D78"/>${inside}`,
    );
  // A padlock, its body's middle at (x, y); u from 0 (closed) to 1 (open).
  const lock = (x, y, z, u = 0) =>
    at(
      x,
      y,
      z,
      `<g transform="translate(34 -30) rotate(${28 * u})"><path d="M 0 0 V -48 A 34 34 0 0 0 -68 -48 V ${-14 * u}" fill="none" stroke="${OUT}" stroke-width="24" stroke-linecap="round"/><path d="M 0 0 V -48 A 34 34 0 0 0 -68 -48 V ${-14 * u}" fill="none" stroke="#C6D0DC" stroke-width="14" stroke-linecap="round"/></g><rect x="-64" y="-36" width="128" height="100" rx="18" fill="#E8B33F" ${st}/><circle cx="0" cy="4" r="13" fill="${OUT}"/><path d="M 0 8 V 34" ${st} stroke-width="11"/>`,
    );
  // A drawer in a cabinet, 460 wide, its top left at (x, y); u from 0 (closed) to 1 (pulled out).
  const drawer = (x, y, z, u = 0) =>
    at(
      x,
      y,
      z,
      `<rect x="0" y="0" width="460" height="330" rx="14" fill="#B9814B" ${st}/><rect x="28" y="180" width="404" height="120" rx="8" fill="#A9713F" ${st}/><circle cx="230" cy="240" r="13" fill="#E8B33F" ${st}/><rect x="28" y="34" width="404" height="116" rx="8" fill="#5B3B1F" ${st}/><g transform="translate(0 ${40 * u}) scale(${1 + 0.05 * u} 1) translate(${-11 * u} 0)"><rect x="28" y="34" width="404" height="116" rx="8" fill="#C98F56" ${st}/><circle cx="230" cy="92" r="13" fill="#E8B33F" ${st}/></g>`,
    );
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
  // A ruler whose top edge lies on the line from (x1, y1) to (x2, y2), a little longer at both ends.
  const ruler = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1) + 160;
    let m = '';
    for (let d = 20; d < len - 10; d += 26)
      m += `<path d="M ${d} 8 v ${Math.round((d - 20) / 26) % 5 ? 14 : 26}" stroke="${OUT}" stroke-width="3"/>`;
    return at(
      x1,
      y1,
      1,
      `<g transform="translate(-80 8)"><rect x="0" y="0" width="${len.toFixed(1)}" height="66" rx="8" fill="#F0C96A" ${st} stroke-width="4"/>${m}</g>`,
      (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI,
    );
  };
  // A tower of n blocks (one block is one hour), standing on (x, y), its middle at x; n may grow.
  const tower = (x, y, n, w, h, col = '#BBD9F0') => {
    let s = '';
    for (let i = 0; i < n; i++)
      s += `<rect x="${x - w / 2}" y="${(y - (i + 1) * h).toFixed(1)}" width="${w}" height="${h}" rx="3" fill="${col}" stroke="${OUT}" stroke-width="2.5"/>`;
    return s;
  };
  return { phone, lock, drawer, cat, cup, ruler, tower };
})();
