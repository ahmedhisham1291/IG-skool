// Drawing helpers for the character sheets (pilot only): labelled cells on one big SVG.
window.Sheet = (() => {
  const T = (x, y, s, o = {}) =>
    `<text x="${x}" y="${y}" font-family="${o.font || 'Inter'}" font-weight="${o.w || 500}" font-size="${o.size || 30}" fill="${o.fill || '#51607A'}" text-anchor="${o.anchor || 'middle'}">${s}</text>`;
  const fig = (id, pose, x, y, k, def) =>
    `<g transform="translate(${x},${y}) scale(${k})">${Cast.draw(def || id, pose)}</g>`;
  const headOnly = (id, face, x, y, k, turn = 0, def) => {
    const d = def || Cast.get(id);
    return `<g transform="translate(${x},${y}) scale(${k})">${CastHead.head(d, [0, 0], turn, Cast.faces[face], 0)}</g>`;
  };
  const handCell = (id, kind, x, y, k, b = 180) => {
    const d = Cast.get(id);
    const w = [0, 40];
    const arm = CastRig.outlined([[0, 62], w], d.body.arm, d.skin);
    return `<g transform="translate(${x},${y}) scale(${k})">${arm}${CastRig.hand(d, w, b, kind, d.skin, { pointer: 70 })}</g>`;
  };
  const section = (x, y, w, h, title) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="28" fill="#FFFFFF" stroke="#DCE2EA" stroke-width="3"/>` +
    T(x + 36, y + 54, title, { anchor: 'start', font: 'Jost', w: 600, size: 40, fill: '#0F2542' });
  const swatch = (x, y, name, hex) =>
    `<rect x="${x}" y="${y}" width="90" height="90" rx="20" fill="${hex}" stroke="#DCE2EA" stroke-width="3"/>` +
    T(x + 110, y + 40, name, { anchor: 'start', fill: '#0F2542', size: 30 }) +
    T(x + 110, y + 78, hex, { anchor: 'start', size: 26 });
  return { T, fig, headOnly, handCell, section, swatch };
})();
