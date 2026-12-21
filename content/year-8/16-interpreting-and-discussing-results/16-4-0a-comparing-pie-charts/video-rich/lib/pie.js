// Pie charts drawn on a white sheet: each sector sweeps in from the top in turn, its angle written
// inside, a sector picked out by easing it a little away from the centre, a title above and the
// total below. Also the key of the sector colours. All timed by the caller.
window.PIE = (() => {
  const { ease, prog } = K;
  const { T } = HUD;
  const { INK, INK2 } = Work;
  const f = (n) => n.toFixed(1);
  const fi = (t, a, d = 0.4) => (a == null ? 0 : ease.out(prog(t, a, d)));
  const g = (k, body) => (k <= 0.001 ? '' : `<g opacity="${k.toFixed(3)}">${body}</g>`);
  // muted colours for the three trip places, and for one sector against the rest
  const COLS = ['#3E7CB1', '#C9A35B', '#6B9E78', '#B9C6D8'];
  const pt = (cx, cy, r, deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  function wedge(cx, cy, r, d0, d1, fill) {
    if (d1 - d0 >= 359.99)
      return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="4"/>`;
    const [x0, y0] = pt(cx, cy, r, d0),
      [x1, y1] = pt(cx, cy, r, d1);
    return `<path d="M ${f(cx)} ${f(cy)} L ${f(x0)} ${f(y0)} A ${r} ${r} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)} Z" fill="${fill}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`;
  }

  // o: cx, cy, r, angles, cols, at.draw (first sector starts; each takes 0.5 s), at.labels,
  // title, titleAt, total (text), totalAt, hl { i, a, col } (pulled out with a ring of col),
  // labelText(i) (default the angle in degrees).
  function pie(t, o) {
    let s = '';
    const cols = o.cols || COLS;
    let d = 0;
    o.angles.forEach((ang, i) => {
      const a = o.at.draw + i * 0.5;
      const u = ease.io(prog(t, a, 0.5));
      if (u > 0) {
        let cx = o.cx,
          cy = o.cy;
        const hl = o.hl && o.hl.i === i && t >= o.hl.a;
        if (hl) {
          const k = fi(t, o.hl.a, 0.5) * 16;
          const [mx, my] = pt(0, 0, 1, d + ang / 2);
          cx += mx * k;
          cy += my * k;
        }
        s += wedge(cx, cy, o.r, d, d + ang * u, cols[i]);
        if (hl) {
          const [x0, y0] = pt(cx, cy, o.r + 8, d),
            [x1, y1] = pt(cx, cy, o.r + 8, d + ang);
          s += `<path d="M ${f(x0)} ${f(y0)} A ${o.r + 8} ${o.r + 8} 0 ${ang > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)}" fill="none" stroke="${o.hl.col}" stroke-width="6" stroke-linecap="round"/>`;
        }
        if (o.at.labels != null) {
          const [lx, ly] = pt(cx, cy, o.r * 0.6, d + ang / 2);
          const txt = o.labelText ? o.labelText(i) : `${ang}°`;
          s += g(
            fi(t, o.at.labels + i * 0.3),
            T(lx, ly + 12, txt, { size: o.fs || 34, fill: '#fff' }),
          );
        }
      }
      d += ang;
    });
    if (o.title)
      s += g(
        fi(t, o.titleAt ?? o.at.draw),
        T(o.cx, o.cy - o.r - 34, o.title, { size: 32, fill: INK }),
      );
    if (o.total)
      s += g(
        fi(t, o.totalAt),
        T(o.cx, o.cy + o.r + 52, o.total, { fam: 'Inter', weight: 600, size: 28, fill: INK2 }),
      );
    return s;
  }

  // The colour key: o.x, o.y, names, a; side by side o.gap apart, or one under another o.dy apart.
  function legend(t, o) {
    const cols = o.cols || COLS;
    const at = (i) => (o.dy ? [o.x, o.y + i * o.dy] : [o.x + i * (o.gap || 230), o.y]);
    return g(
      fi(t, o.a),
      o.names
        .map((n, i) => {
          const [x, y] = at(i);
          return (
            `<rect x="${x}" y="${y - 22}" width="26" height="26" rx="6" fill="${cols[i]}"/>` +
            T(x + 38, y, n, { anchor: 'start', fam: 'Inter', weight: 500, size: 26, fill: INK })
          );
        })
        .join(''),
    );
  }
  return { pie, legend, COLS };
})();
