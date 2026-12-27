// A pie chart on the board. o: cx, cy, r, angles, cols, text(i) the words in a sector, pull(i) how far it is
// pulled out in px, dim(i) true for a quiet sector, draw 0 to 1 while the circle fills, size.
window.Pie = (() => {
  const OUT = '#0A1A30';
  const COLS = ['#8EC5EE', '#F0D48F', '#A9D8BE'];
  const at = (cx, cy, r, deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const f = (n) => n.toFixed(1);
  const wedge = (cx, cy, r, a, b, fill, sw = 6) => {
    const [x0, y0] = at(cx, cy, r, a),
      [x1, y1] = at(cx, cy, r, b);
    return `<path d="M ${f(cx)} ${f(cy)} L ${f(x0)} ${f(y0)} A ${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)} Z" fill="${fill}" stroke="${OUT}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  };
  function chart(o) {
    const end = 360 * (o.draw ?? 1);
    let s = '',
      a = 0;
    o.angles.forEach((deg, i) => {
      const b = Math.min(a + deg, end);
      if (b > a + 0.5) {
        const m = a + deg / 2;
        const [px, py] = at(0, 0, (o.pull && o.pull(i)) || 0, m);
        const quiet = o.dim && o.dim(i);
        s += `<g opacity="${quiet ? 0.3 : 1}">${wedge(o.cx + px, o.cy + py, o.r, a, b, (o.cols || COLS)[i])}`;
        const lines = b >= a + deg - 0.5 && o.text ? [].concat(o.text(i) || []) : [];
        const size = o.size || o.r * 0.19;
        const [tx, ty] = at(o.cx + px, o.cy + py, o.r * (deg > 170 ? 0.5 : 0.62), m);
        lines.forEach((l, k) => {
          s += HUD.T(tx, ty + size * (0.35 + (k - (lines.length - 1) / 2) * 1.1), l, { size });
        });
        s += '</g>';
      }
      a += deg;
    });
    return s;
  }
  return { chart, wedge, at, COLS };
})();
