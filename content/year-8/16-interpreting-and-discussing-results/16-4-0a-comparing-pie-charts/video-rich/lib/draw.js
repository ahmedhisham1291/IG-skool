// The lesson's small pictures, in the shared flat style: a pizza in quarters, a bus, a padel racket with
// its ball, and a pizza box.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const place = (x, y, z, s, r = 0) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${z.toFixed(3)})">${s}</g>`;
  // One quarter of a pizza of radius r, from angle a (0 is the top, clockwise).
  const TOP = [
    [0.38, 26, 'r'],
    [0.72, 20, 'g'],
    [0.7, 62, 'r'],
    [0.45, 68, 'g'],
    [0.86, 42, 'b'],
  ];
  function quarter(cx, cy, r, a) {
    let s =
      Pie.wedge(cx, cy, r, a, a + 90, '#D99A4E') +
      Pie.wedge(cx, cy, r * 0.87, a, a + 90, '#F6CE6B', 3);
    for (const [d, g, c] of TOP) {
      const [x, y] = Pie.at(cx, cy, r * d * 0.86, a + g);
      const z = r / 150;
      s +=
        c === 'r'
          ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(14 * z).toFixed(1)}" fill="#D2584A" stroke="${OUT}" stroke-width="3"/>`
          : `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(9 * z).toFixed(1)}" ry="${(5 * z).toFixed(1)}" fill="${c === 'g' ? '#5FA05A' : '#4A3B57'}" stroke="${OUT}" stroke-width="2.5"/>`;
    }
    return s;
  }
  // A whole pizza; cut 0 to 1 opens thin gaps, pull moves the top right quarter out by px.
  const pizza = (cx, cy, r, o = {}) =>
    [90, 180, 270, 0]
      .map((a) => {
        const out = a === 0 ? o.pull || 0 : 0;
        const [dx, dy] = Pie.at(0, 0, 6 * (o.cut || 0) + out, a + 45);
        const q = quarter(cx + dx, cy + dy, r, a);
        return o.only != null && a !== 0 ? `<g opacity="${o.only.toFixed(2)}">${q}</g>` : q;
      })
      .join('');
  // A school bus, n windows long; its wheels stand on y.
  function bus(x, y, z, n, col, t = 0) {
    const w = 90 + n * 92;
    let s = `<rect x="0" y="-250" width="${w}" height="200" rx="34" fill="${col}" ${st}/><rect x="8" y="-112" width="${w - 16}" height="20" fill="#FFFDF5" opacity="0.85"/>`;
    for (let i = 0; i < n; i++)
      s += `<rect x="${28 + i * 92}" y="-222" width="72" height="80" rx="12" fill="#CFE6F6" ${st}/>`;
    s += `<path d="M ${w - 58} -222 H ${w - 26} Q ${w - 8} -222 ${w - 6} -196 V -142 H ${w - 58} Z" fill="#CFE6F6" ${st}/><circle cx="${w - 14}" cy="-82" r="10" fill="#FFE9A8" ${st}/>`;
    for (const cx of [90, w - 100])
      s += `<g transform="translate(${cx} -44) rotate(${((t * 200) % 360).toFixed(0)})"><circle r="44" fill="#2B3A4F" ${st}/><circle r="18" fill="#C6D0DC" ${st}/><path d="M 0 -18 V 18 M -18 0 H 18" stroke="${OUT}" stroke-width="4"/></g>`;
    return place(x - (w * z) / 2, y, z, s);
  }
  // A padel racket (a solid face with holes) and its ball, the middle of the face at (x, y).
  function padel(x, y, z, r = 0) {
    let holes = '';
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        if (Math.abs(i) + Math.abs(j) < 4)
          holes += `<circle cx="${i * 28}" cy="${j * 30 - 4}" r="7" fill="${OUT}"/>`;
    return place(
      x,
      y,
      z,
      `<path d="M -22 104 L -14 210 H 14 L 22 104 Z" fill="#2B3A4F" ${st}/><ellipse rx="92" ry="112" fill="#3E8FC7" ${st}/>${holes}<circle cx="150" cy="-70" r="34" fill="#D7E24A" ${st}/><path d="M 124 -90 q 26 18 14 52" fill="none" stroke="#FFFFFF" stroke-width="6"/>`,
      r,
    );
  }
  const box = (x, y, z) =>
    place(
      x,
      y,
      z,
      `<rect x="-130" y="-50" width="260" height="50" rx="8" fill="#E9DFC8" ${st}/><path d="M -130 -30 H 130" ${st}/>${HUD.T(0, -4, 'pizza', { size: 26 })}`,
    );
  return { pizza, bus, padel, box, place };
})();
