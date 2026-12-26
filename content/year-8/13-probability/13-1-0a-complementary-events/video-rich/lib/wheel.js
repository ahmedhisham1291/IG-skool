// The one picture of the lesson: a wheel whose slices are drawn to scale (hundredths, clockwise
// from the top). A slice lifts off along its own middle line; what stays on the wheel is "not"
// that slice. Every position is computed from the numbers.
window.Wheel = (() => {
  const f = (n) => n.toFixed(1);
  const at = (o, v, r) => {
    const a = (v / 100) * 2 * Math.PI - Math.PI / 2;
    return [o.x + r * Math.cos(a), o.y + r * Math.sin(a)];
  };
  function sector(o, from, size) {
    const a = at(o, from, o.r),
      b = at(o, from + size, o.r);
    return `M ${f(o.x)} ${f(o.y)} L ${f(a[0])} ${f(a[1])} A ${o.r} ${o.r} 0 ${size > 50 ? 1 : 0} 1 ${f(b[0])} ${f(b[1])} Z`;
  }
  // o: { x, y, r, w (a wheel of data.js), lift(name) 0..1, text(name) [lines] or null,
  //      ring(name) colour or null, dim(name) 0..1, hub [top, bottom], turn (degrees or null),
  //      size (label size), spin (slice labels stay upright) }
  function draw(o) {
    let s = `<circle cx="${o.x}" cy="${o.y}" r="${o.r + 16}" fill="#FFFFFF" stroke="#C9A35B" stroke-width="12"/>`;
    const L = [];
    let from = 0;
    o.w.slices.forEach((c) => {
      const k = o.lift ? o.lift(c.n) : 0;
      const mid = at({ x: 0, y: 0 }, from + c.v / 2, 1);
      const d = (o.far ?? 0.3) * o.r * k;
      const tr = `translate(${f(mid[0] * d)},${f(mid[1] * d)})`;
      const ring = o.ring && o.ring(c.n);
      const op = o.dim ? 1 - 0.75 * o.dim(c.n) : 1;
      let g = `<path d="${sector(o, from, c.v)}" fill="${c.col}" stroke="${ring || '#0F2542'}" stroke-width="${ring ? 9 : 4}" stroke-linejoin="round"/>`;
      const lines = (o.text && o.text(c.n)) || [];
      const size = o.size || 40;
      const p = at(o, from + c.v / 2, o.r * (c.v < 12 ? 0.76 : 0.67));
      if (c.v < 9 && lines.length) {
        // too thin for words: a callout beside the slice, joined to it by a line
        const e = at(o, from + c.v / 2, o.r * 0.92),
          w = [o.x + o.r * 0.52, o.y - o.r * 1.02];
        g += `<path d="M ${f(e[0])} ${f(e[1])} L ${f(w[0])} ${f(w[1])}" stroke="#0F2542" stroke-width="4"/><circle cx="${f(e[0])}" cy="${f(e[1])}" r="7" fill="#0F2542"/>`;
        g += HUD.T(w[0] + 10, w[1] + size * 0.3, lines.join('  '), { size, anchor: 'start' });
      } else {
        const chord =
          2 *
          o.r *
          (c.v < 12 ? 0.76 : 0.67) *
          Math.sin(Math.min(Math.PI / 2, (Math.PI * c.v) / 100));
        const fit = Math.min(size, ...lines.map((l) => (size * chord * 0.84) / HUD.tw(l, size)));
        lines.forEach((l, i) => {
          g += HUD.T(p[0], p[1] + fit * 0.35 + (i - (lines.length - 1) / 2) * fit * 1.1, l, {
            size: fit,
            fill: '#0F2542',
          });
        });
      }
      // the lifted slices are painted last, over the rest
      L.push([k + (ring ? 0.01 : 0), `<g transform="${tr}" opacity="${op.toFixed(3)}">${g}</g>`]);
      from += c.v;
    });
    s += L.sort((a, b) => a[0] - b[0])
      .map((x) => x[1])
      .join('');
    if (o.turn != null)
      s += `<g transform="rotate(${f(o.turn)} ${o.x} ${o.y})"><path d="M ${o.x} ${f(o.y - o.r * 0.86)} l ${f(-o.r * 0.08)} ${f(o.r * 0.2)} h ${f(o.r * 0.055)} V ${o.y} h ${f(o.r * 0.05)} V ${f(o.y - o.r * 0.66)} h ${f(o.r * 0.055)} Z" fill="#C23B3B" stroke="#0F2542" stroke-width="4" stroke-linejoin="round"/></g>`;
    if (o.hub) {
      const [top, bottom, k = 1] = o.hub;
      const hr = o.r * 0.3;
      s += `<g opacity="${k.toFixed(3)}"><circle cx="${o.x}" cy="${o.y}" r="${f(hr)}" fill="#FFFFFF" stroke="#0F2542" stroke-width="5"/>`;
      s += HUD.T(o.x, o.y - hr * 0.12, top, { size: Math.min(hr * 0.42, (hr * 3.1) / top.length) });
      s += HUD.T(o.x, o.y + hr * 0.52, bottom, { size: hr * 0.56, fill: '#0E7A5B' }) + '</g>';
    }
    return s;
  }
  // 0 to 1 while a slice goes up at `a`, and back to 0 at `b` (never, when b is left out).
  const up = (t, a, b) =>
    K.ease.io(K.prog(t, a, 0.7)) * (b == null ? 1 : 1 - K.ease.io(K.prog(t, b, 0.7)));
  return { draw, up, at };
})();
