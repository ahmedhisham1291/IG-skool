// Pictures of this lesson: maths with raised powers, the poster board, the Moon, the Earth, a seed,
// a phone, a space rock and blocks of one large unit each.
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

  // The classroom wall with a big poster board on it.
  function room(fy = 770) {
    return `<rect width="1920" height="1080" fill="#E3EDF3"/><rect y="${fy}" width="1920" height="${1080 - fy}" fill="#B9A488"/><rect y="${fy - 12}" width="1920" height="16" fill="#7F6A4E"/><rect x="150" y="46" width="1620" height="640" rx="18" fill="#17324F" stroke="${OUT}" stroke-width="8"/>`;
  }
  const stars = (list) =>
    list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF6DD"/>`).join('');
  const moon = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#D9DEE5" stroke="${OUT}" stroke-width="5"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.2}" r="${r * 0.2}" fill="#BCC4CE"/><circle cx="${x + r * 0.35}" cy="${y + r * 0.1}" r="${r * 0.14}" fill="#BCC4CE"/><circle cx="${x - r * 0.05}" cy="${y + r * 0.5}" r="${r * 0.17}" fill="#BCC4CE"/>`;
  const earth = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#3D8FCC" stroke="${OUT}" stroke-width="5"/><path d="M ${x - r * 0.5} ${y - r * 0.55} q ${r * 0.5} ${-r * 0.3} ${r * 0.7} ${r * 0.1} q ${-r * 0.1} ${r * 0.4} ${-r * 0.4} ${r * 0.35} q ${-r * 0.4} ${r * 0.1} ${-r * 0.3} ${-r * 0.45} Z M ${x + r * 0.05} ${y + r * 0.2} q ${r * 0.5} ${-r * 0.1} ${r * 0.45} ${r * 0.25} q ${-r * 0.2} ${r * 0.35} ${-r * 0.35} ${r * 0.2} Z" fill="#5BA56B"/>`;
  const seed = (x, y, r) =>
    `<path d="M ${x - r} ${y} Q ${x - r * 0.3} ${y - r * 0.75} ${x + r} ${y} Q ${x - r * 0.3} ${y + r * 0.75} ${x - r} ${y} Z" fill="#4A3A2C" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><path d="M ${x - r * 0.75} ${y} H ${x + r * 0.65} M ${x - r * 0.62} ${y - r * 0.16} Q ${x} ${y - r * 0.3} ${x + r * 0.45} ${y - r * 0.12} M ${x - r * 0.62} ${y + r * 0.16} Q ${x} ${y + r * 0.3} ${x + r * 0.45} ${y + r * 0.12}" fill="none" stroke="#E8DCC6" stroke-width="5" stroke-linecap="round"/>`;
  const phone = (x, y, w, h) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.16}" fill="#1B2A3F" stroke="${OUT}" stroke-width="5"/><rect x="${x + w * 0.09}" y="${y + w * 0.13}" width="${w * 0.82}" height="${h - w * 0.26}" rx="${w * 0.07}" fill="#9CCBEA"/>`;
  const rock = (x, y, r) =>
    `<path d="M ${x - r} ${y + r * 0.1} L ${x - r * 0.6} ${y - r * 0.7} L ${x + r * 0.2} ${y - r * 0.85} L ${x + r * 0.95} ${y - r * 0.2} L ${x + r * 0.7} ${y + r * 0.6} L ${x - r * 0.2} ${y + r * 0.8} Z" fill="#A79C90" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/><circle cx="${x - r * 0.15}" cy="${y - r * 0.2}" r="${r * 0.18}" fill="#8B8176"/><circle cx="${x + r * 0.35}" cy="${y + r * 0.2}" r="${r * 0.13}" fill="#8B8176"/>`;
  // Blocks of one large unit each; the last one is filled only in part.
  function blocks(x, y, w, n, k, label) {
    let s = '';
    for (let i = 0; i < Math.ceil(n); i++) {
      const u = Math.min(1, n - i);
      s += `<rect x="${x + i * (w + 14)}" y="${y}" width="${w}" height="110" rx="10" fill="#EEF5FB" stroke="${W.LINE}" stroke-width="3"/><rect x="${x + i * (w + 14)}" y="${y}" width="${w * u}" height="110" rx="10" fill="#3D8FCC" stroke="${OUT}" stroke-width="4"/>`;
      s += HUD.T(
        x + i * (w + 14) + (w * u) / 2,
        y + 66,
        u === 1 ? label : String(Math.round(u * 10) / 10),
        { size: 34, fill: '#FFFFFF' },
      );
    }
    return `<g opacity="${k.toFixed(3)}">${s}</g>`;
  }
  return { m, room, stars, moon, earth, seed, phone, rock, blocks };
})();
