// The experiments: a plastic bottle with a little water that turns in the air, a table that fills
// row by row, and the graph of the experimental probability so far.
window.Lab = (() => {
  const { ease, prog, lerp } = K;
  const { group, vis, n1 } = Kit;
  const O = Kit.OUT;
  // The bottle, h tall, its middle at (x, y), turned by rot degrees. The water stays level-ish.
  function bottle(x, y, h, rot = 0) {
    return `<g transform="translate(${n1(x)},${n1(y)}) rotate(${n1(rot)}) scale(${(h / 300).toFixed(3)})"><path d="M -22 -120 C -24 -92 -56 -90 -56 -50 V 128 Q -56 148 -38 148 H 38 Q 56 148 56 128 V -50 C 56 -90 24 -92 22 -120 Z" fill="#EAF6FD" fill-opacity="0.9" stroke="${O}" stroke-width="7" stroke-linejoin="round"/><path d="M -52 66 H 52 V 128 Q 52 144 38 144 H -38 Q -52 144 -52 128 Z" fill="#6DB9EA"/><rect x="-56" y="-24" width="112" height="62" fill="#1C6FB7" stroke="${O}" stroke-width="6"/><path d="M -36 -52 V -34 M -36 50 V 60" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/><rect x="-27" y="-150" width="54" height="32" rx="7" fill="#C23B3B" stroke="${O}" stroke-width="7"/></g>`;
  }
  // One throw from (x0, y0) to the floor at (x1, floor): it turns once in the air over d seconds
  // and stands (true) or falls over (false).
  function toss(t, a, d, o) {
    const { x0, y0, x1, floor, h, stands } = o;
    const u = prog(t, a, d);
    const yStand = floor - h / 2;
    const x = lerp(x0, x1, u),
      y = lerp(y0, yStand, u) - Math.sin(Math.PI * u) * (o.up || 420);
    if (u < 1) return bottle(x, y, h, 360 * u);
    if (stands) {
      const w = Math.exp(-(t - a - d) * 4) * 9 * Math.sin((t - a - d) * 16);
      return shade(x1, floor, h) + bottle(x1, yStand, h, w);
    }
    const f = ease.in(prog(t, a + d, 0.45));
    return (
      shade(x1 + f * h * 0.5, floor, h) +
      bottle(x1 + f * h * 0.5, floor - h / 2 + f * h * 0.31, h, 90 * f)
    );
  }
  const shade = (x, y, h) =>
    `<ellipse cx="${n1(x)}" cy="${y}" rx="${n1(h * 0.42)}" ry="${n1(h * 0.05)}" fill="${O}" opacity="0.2"/>`;
  // A table: cells[r][c] = { text, a, fill, ink, size, svg }; row 0 is the heading.
  function table(t, o) {
    const W = o.cols.reduce((a, b) => a + b, 0);
    let s = '',
      y = o.y;
    o.rows.forEach((row, r) => {
      const h = r === 0 && o.head ? o.head : o.h;
      const k = vis(t, row.a ?? o.a);
      let x = o.x,
        g = '';
      row.cells.forEach((c, i) => {
        const w = o.cols[i],
          v = typeof c === 'object' ? c : { text: c };
        const fill = v.fill || (r === 0 ? '#EAF0F7' : '#FFFFFF');
        g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${v.ring || '#8FA0B5'}" stroke-width="3"/>`;
        const size = v.size || (r === 0 ? 38 : 58);
        const body = v.svg
          ? v.svg(x + w / 2, y + h / 2)
          : HUD.T(x + w / 2, y + h / 2 + size * 0.35, v.text, { size, fill: v.ink || Work.INK });
        g += group(v.a == null ? 1 : vis(t, v.a, null, 0.25), body);
        x += w;
      });
      s += group(k, g);
      y += h;
    });
    return (
      s + group(vis(t, o.a), `<rect x="${o.x}" y="${o.y}" width="${W}" height="0" fill="none"/>`)
    );
  }
  // The graph: throws along the bottom (0 to 200), probability so far up the side (0 to 1).
  // o: { x, y, w, h, a, xAt, yAt, upTo (throws drawn), marks: [[n, time]] }
  function graph(t, o) {
    const px = (n) => o.x + (n / 200) * o.w,
      py = (p) => o.y + o.h - p * o.h;
    let g = '';
    for (const p of [0.2, 0.4, 0.6, 0.8, 1])
      g += `<path d="M ${o.x} ${n1(py(p))} H ${o.x + o.w}" stroke="#DCE2EA" stroke-width="3"/>`;
    let s = group(
      vis(t, o.a),
      g +
        `<path d="M ${o.x} ${o.y - 14} V ${o.y + o.h} H ${o.x + o.w + 16}" fill="none" stroke="${Work.INK}" stroke-width="5" stroke-linecap="round"/>`,
    );
    let gx = '';
    for (const n of [0, 50, 100, 150, 200])
      gx +=
        `<path d="M ${n1(px(n))} ${o.y + o.h} v 12" stroke="${Work.INK}" stroke-width="4"/>` +
        HUD.T(px(n), o.y + o.h + 50, n, { size: 38 });
    gx += HUD.T(o.x + o.w / 2, o.y + o.h + 100, 'number of throws', {
      fam: 'Inter',
      weight: 500,
      size: 36,
      fill: Work.INK2,
    });
    s += group(vis(t, o.xAt), gx);
    let gy = '';
    for (const p of [0, 0.2, 0.4, 0.6, 0.8, 1])
      gy += HUD.T(o.x - 18, py(p) + 13, p, { size: 38, anchor: 'end' });
    gy += HUD.T(o.x - 70, o.y - 40, 'probability so far', {
      fam: 'Inter',
      weight: 500,
      size: 36,
      fill: Work.INK2,
      anchor: 'start',
    });
    s += group(vis(t, o.yAt), gy);
    const m = Math.floor(o.upTo);
    if (m >= 1) {
      const pts = D.line.slice(0, m).map((p, i) => `${n1(px(i + 1))},${n1(py(p))}`);
      s += `<polyline points="${pts.join(' ')}" fill="none" stroke="#1C6FB7" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${n1(px(m))}" cy="${n1(py(D.line[m - 1]))}" r="12" fill="#C9A35B" stroke="${Work.INK}" stroke-width="4"/>`;
    }
    if (o.best)
      s += group(
        vis(t, o.best),
        `<path d="M ${o.x} ${n1(py(0.23))} H ${o.x + o.w}" stroke="#0E7A5B" stroke-width="5" stroke-dasharray="14 12"/>`,
      );
    return s;
  }
  return { bottle, toss, shade, table, graph };
})();
