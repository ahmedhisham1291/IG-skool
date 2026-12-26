// The Eid fair, full screen, in flat shapes: evening sky, tents, bunting, the wheel's stand and
// the prize, a giant toy camel.
window.Fair = (() => {
  const O = '#0A1A30';
  const tent = (x, y, w, h, a, b) => {
    let s = '';
    const n = 6;
    for (let i = 0; i < n; i++) {
      const x0 = x + (i * w) / n;
      s += `<path d="M ${x + w / 2} ${y} L ${x0} ${y + h * 0.45} h ${w / n} Z" fill="${i % 2 ? a : b}"/><rect x="${x0}" y="${y + h * 0.45}" width="${w / n + 0.5}" height="${h * 0.55}" fill="${i % 2 ? a : b}"/>`;
    }
    return `${s}<path d="M ${x + w / 2} ${y} L ${x} ${y + h * 0.45} V ${y + h} H ${x + w} V ${y + h * 0.45} Z" fill="none" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M ${x + w / 2 - w * 0.13} ${y + h} q ${w * 0.13} ${-h * 0.75} ${w * 0.26} 0 Z" fill="#24476F" stroke="${O}" stroke-width="4"/>`;
  };
  function bunting(y) {
    let s = `<path d="M 0 ${y} Q 480 ${y + 90} 960 ${y} T 1920 ${y}" fill="none" stroke="${O}" stroke-width="4"/>`;
    const cols = ['#C9A35B', '#C23B3B', '#0E7A5B', '#1C6FB7'];
    for (let i = 0; i < 24; i++) {
      const x = 40 + i * 80;
      const u = (x % 960) / 960;
      const yy = y + (x < 960 ? 1 : -1) * 4 * 45 * u * (1 - u);
      s += `<path d="M ${x - 24} ${yy} h 48 l -24 46 Z" fill="${cols[i % 4]}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
    }
    return s;
  }
  function scene() {
    return `<rect width="1920" height="1080" fill="url(#skyGold)"/><rect y="700" width="1920" height="380" fill="#D9B77E"/><path d="M 0 700 Q 960 672 1920 700 V 730 H 0 Z" fill="#C7A169"/>${tent(30, 400, 330, 330, '#F5F7FA', '#C23B3B')}${tent(1580, 420, 300, 310, '#F5F7FA', '#1C6FB7')}${bunting(40)}`;
  }
  // the stand of a wheel centred at (x, y)
  const stand = (x, y, r) =>
    `<ellipse cx="${x}" cy="${y + r + 150}" rx="${r * 0.9}" ry="26" fill="${O}" opacity="0.25"/><path d="M ${x} ${y} L ${x - r * 0.62} ${y + r + 148} h 46 L ${x} ${y + 90} L ${x + r * 0.62 - 46} ${y + r + 148} h 46 Z" fill="#A9713F" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`;
  // the giant toy camel, its feet at (x, y), `h` high, with a brass ribbon
  function camel(x, y, h) {
    const k = h / 200;
    return `<g transform="translate(${x},${y}) scale(${k.toFixed(3)})"><ellipse cx="0" cy="0" rx="95" ry="11" fill="${O}" opacity="0.25"/><path d="M -82 0 V -78 q 0 -26 22 -32 q 14 -56 44 -56 q 30 0 40 56 q 26 8 34 -18 v -50 q 0 -24 26 -28 h 34 q 8 0 8 12 v 14 h -36 q 6 80 -32 98 V 0 h -22 V -50 h -72 V 0 Z" fill="#E3A95F" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="M -46 -108 q 30 -22 62 0 l -8 34 h -46 Z" fill="#C23B3B" stroke="${O}" stroke-width="4"/><path d="M -40 -92 h 50" stroke="#F3DF83" stroke-width="6"/><circle cx="98" cy="-184" r="4.5" fill="${O}"/><path d="M 84 -206 l -8 -14 l 16 8" fill="#E3A95F" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M 62 -132 q 14 10 30 2" stroke="#C9A35B" stroke-width="10" fill="none"/></g>`;
  }
  return { scene, stand, camel };
})();
