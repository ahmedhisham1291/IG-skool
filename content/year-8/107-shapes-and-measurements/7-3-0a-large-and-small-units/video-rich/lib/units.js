// Pictures of this lesson: the museum hall and its signs, maths with raised powers, the prefix
// table, the grid of kilograms, the beetle and the cat.
window.Un = (() => {
  const W = Work;
  const { OUT, p } = Circ;
  const f = (n) => n.toFixed(1);

  // Maths text with raised powers: "1 nm = 1 × 10^{-9} m".
  function m(t, at, x, y, s, size = 60, fill = W.INK, o = {}) {
    const k = p(t, at, o.out);
    if (k <= 0) return '';
    const parts = s
      .split(/(\^\{[^}]*\})/)
      .filter(Boolean)
      .map((q) =>
        q[0] === '^'
          ? { s: q.slice(2, -1).replace('-', '−'), size: size * 0.62, dy: -size * 0.4 }
          : { s: q, size, dy: 0 },
      );
    const w = parts.map((q) => HUD.tw(q.s, q.size) + (q.dy ? size * 0.05 : 0));
    const all = w.reduce((a, b) => a + b, 0);
    let cx = o.anchor === 'middle' ? x - all / 2 : o.anchor === 'end' ? x - all : x;
    let g = '';
    parts.forEach((q, i) => {
      g += HUD.T(cx + (q.dy ? size * 0.03 : 0), y + q.dy, q.s, {
        anchor: 'start',
        size: q.size,
        fill,
        extra: ' xml:space="preserve"',
      });
      cx += w[i];
    });
    return `<g opacity="${k.toFixed(3)}">${g}</g>`;
  }

  // The hall of the museum: a light wall with columns, a skirting board and a floor.
  function hall(fy = 760) {
    let s = `<rect width="1920" height="1080" fill="#E6ECF3"/>`;
    for (const x of [40, 1790])
      s += `<rect x="${x}" y="0" width="90" height="${fy}" fill="#D3DCE7"/><rect x="${x - 14}" y="0" width="118" height="34" fill="#C3CEDB"/><rect x="${x - 14}" y="${fy - 40}" width="118" height="40" fill="#C3CEDB"/>`;
    s += `<rect y="${fy}" width="1920" height="${1080 - fy}" fill="#C9AE86"/><rect y="${fy - 12}" width="1920" height="16" fill="#8A6A45"/>`;
    for (let i = 0; i < 9; i++)
      s += `<path d="M ${960 + (i - 4) * 210} ${fy + 4} L ${960 + (i - 4) * 420} 1080" stroke="#B3966C" stroke-width="3"/>`;
    return s;
  }
  // A framed sign: a picture at the top and one line of text under it.
  function sign(x, y, w, h, k, picture, label, size = 54, unitCol = W.INK) {
    if (k <= 0) return '';
    return `<g opacity="${k.toFixed(3)}" transform="translate(${x},${y})"><rect x="8" y="12" width="${w}" height="${h}" rx="20" fill="${OUT}" opacity="0.18"/><rect width="${w}" height="${h}" rx="20" fill="#FFFFFF" stroke="${W.BRASS}" stroke-width="8"/>${picture}${HUD.T(w / 2, h - 36, label, { size, fill: unitCol })}</g>`;
  }
  const sun = (x, y, r) => {
    let s = '';
    for (let i = 0; i < 12; i++) {
      const [x0, y0] = Circ.at(x, y, r * 1.18, i * 30),
        [x1, y1] = Circ.at(x, y, r * 1.45, i * 30);
      s += `<path d="M ${f(x0)} ${f(y0)} L ${f(x1)} ${f(y1)}" stroke="#E0A63A" stroke-width="${f(r * 0.12)}" stroke-linecap="round"/>`;
    }
    return (
      s + `<circle cx="${x}" cy="${y}" r="${r}" fill="#F6C95C" stroke="${OUT}" stroke-width="5"/>`
    );
  };
  // A hair seen through a magnifying glass; the two red marks show its width.
  const hair = (x, y, r) =>
    `<path d="M ${x + r * 0.72} ${y + r * 0.72} l ${r * 0.62} ${r * 0.62}" stroke="#8A5F3C" stroke-width="${f(r * 0.24)}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r}" fill="#EEF5FB" stroke="${OUT}" stroke-width="9"/><rect x="${f(x - r * 0.24)}" y="${f(y - r * 0.93)}" width="${f(r * 0.48)}" height="${f(r * 1.86)}" fill="#6B4630"/><path d="M ${f(x - r * 0.08)} ${f(y - r * 0.9)} v ${f(r * 1.8)}" stroke="#8A5F3C" stroke-width="6"/><path d="M ${f(x - r * 0.24)} ${f(y - 26)} v 52 M ${f(x + r * 0.24)} ${f(y - 26)} v 52 M ${f(x - r * 0.24)} ${y} H ${f(x + r * 0.24)}" stroke="#F08A8A" stroke-width="7"/>`;
  const tank = (x, y, w, h) =>
    `<path d="M ${x + 14} ${y + h} v 24 M ${x + w - 14} ${y + h} v 24" stroke="${OUT}" stroke-width="12"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#DCEAF5" stroke="${OUT}" stroke-width="6"/><path d="M ${x + 3} ${y + h * 0.3} q ${w * 0.25} -14 ${w * 0.5} 0 t ${w * 0.5 - 6} 0 V ${y + h - 16} q 0 13 -13 13 H ${x + 16} q -13 0 -13 -13 Z" fill="#3D8FCC"/>`;

  // The prefix table: one row for each prefix, largest at the top. `when(name)` gives the times.
  const TX = [110, 440, 620, 1190],
    TY = (i) => 226 + i * 82;
  function table(t, when, o = {}) {
    let s = ['prefix', 'letter', 'multiply by', 'power of 10']
      .map((h, i) => St.ink(t, 0.3, TX[i], 142, h, { size: 38, fill: W.INK2 }))
      .join('');
    s += `<path d="M 80 160 H 1460" stroke="${W.LINE}" stroke-width="4"/>`;
    D.prefixes.forEach((q, i) => {
      const w = when(q.name);
      if (!w) return;
      const y = TY(i),
        big = q.e > 0,
        col = big ? W.SKY_D : W.BRASS_D;
      if (w.hot > 0)
        s += `<rect x="80" y="${y - 58}" width="1380" height="78" rx="16" fill="#FFF7E6" stroke="${W.BRASS}" stroke-width="4" opacity="${w.hot.toFixed(3)}"/>`;
      if (o.box && o.box[q.name] > 0)
        s += `<rect x="${TX[1] - 26}" y="${y - 54}" width="100" height="70" rx="16" fill="${q.letter < 'a' ? '#FBEAEA' : '#E3F0FA'}" stroke="${q.letter < 'a' ? W.RED_D : W.SKY_D}" stroke-width="5" opacity="${o.box[q.name].toFixed(3)}"/>`;
      s +=
        m(t, w.a, TX[0], y, q.name, 58, col) +
        m(t, w.a, TX[1], y, q.letter, 58) +
        m(t, w.b, TX[2], y, q.number, 50) +
        m(t, w.c, TX[3], y, `10^{${q.e}}`, 58);
    });
    return s;
  }
  // An arrow from row i to row j at the right of the table, with its label.
  function step(t, a, i, j, text, col) {
    const k = p(t, a);
    if (k <= 0) return '';
    const y0 = TY(i) - 20,
      y1 = TY(j) - 20,
      d = y1 > y0 ? 1 : -1;
    return `<g opacity="${k.toFixed(3)}"><path d="M 1480 ${y0} C 1560 ${y0} 1560 ${y1} 1492 ${y1}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/><path d="M 1510 ${y1 - 14} L 1484 ${y1} L 1510 ${y1 + 14}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${HUD.T(1562, (y0 + y1) / 2 + 16 + d * 0, text, { anchor: 'start', size: 48, fill: col })}</g>`;
  }

  // One thousand small blocks (40 by 25), counted up by n.
  function grid(x, y, c, n) {
    let d = '';
    for (let i = 0; i < Math.floor(n); i++)
      d += `M ${x + (i % 40) * c} ${y + Math.floor(i / 40) * c} h ${c - 3} v ${c - 3} h ${-(c - 3)} Z `;
    return `<path d="${d}" fill="#3D8FCC"/>`;
  }
  // A beetle seen from above, its body from x to x + w.
  function beetle(x, y, w) {
    const h = w * 0.5,
      cx = x + w / 2;
    let s = '';
    for (const i of [-0.22, 0.02, 0.26])
      for (const d of [-1, 1])
        s += `<path d="M ${f(cx + i * w)} ${f(y + d * h * 0.4)} l ${f(-w * 0.05)} ${f(d * h * 0.3)} l ${f(-w * 0.07)} ${f(d * h * 0.12)}" fill="none" stroke="${OUT}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<ellipse cx="${f(x + w * 0.88)}" cy="${y}" rx="${f(w * 0.12)}" ry="${f(h * 0.3)}" fill="#1D3B2F" stroke="${OUT}" stroke-width="5"/>`;
    s += `<ellipse cx="${f(x + w * 0.42)}" cy="${y}" rx="${f(w * 0.42)}" ry="${f(h * 0.5)}" fill="#0E7A5B" stroke="${OUT}" stroke-width="6"/><path d="M ${f(x + 6)} ${y} H ${f(x + w * 0.8)}" stroke="${OUT}" stroke-width="5"/><ellipse cx="${f(x + w * 0.45)}" cy="${f(y - h * 0.24)}" rx="${f(w * 0.2)}" ry="${f(h * 0.09)}" fill="#FFFFFF" opacity="0.28"/>`;
    return s;
  }
  // The head of a cat, for the letter that sounds like one.
  const cat = (x, y, r, k) =>
    `<g opacity="${k.toFixed(3)}" transform="translate(${x},${y}) scale(${r / 100})" stroke="${OUT}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M -88 -40 L -78 -124 L -24 -88 Z M 88 -40 L 78 -124 L 24 -88 Z" fill="#E9A65A"/><ellipse rx="100" ry="88" fill="#F0B469"/><path d="M -16 -84 L -10 -52 M 16 -84 L 10 -52 M 0 -88 V -50" stroke="#B9783A"/><circle cx="-38" cy="-12" r="11" fill="${OUT}"/><circle cx="38" cy="-12" r="11" fill="${OUT}"/><path d="M -10 14 H 10 L 0 25 Z" fill="#D9707A"/><ellipse cx="0" cy="46" rx="15" ry="17" fill="#8C3B45"/><path d="M -58 18 L -122 8 M -58 32 L -120 40 M 58 18 L 122 8 M 58 32 L 120 40" fill="none"/></g>`;
  return { m, hall, sign, sun, hair, tank, table, step, TY, grid, beetle, cat };
})();
