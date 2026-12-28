// Circles and their parts, the pizza shop (scene mode, docs/RICH_VIDEO_LAYOUT.md) and written
// maths with real roots and fractions.
window.Circ = (() => {
  const W = Work;
  const { ease, prog } = K;
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const p = (t, a, b) => W.fadeIn(t, a, 0.3) * (b == null ? 1 : 1 - W.fadeIn(t, b, 0.3));

  // Written maths: plain text, √{...} for a root with its bar, {top|bottom} for a fraction.
  function parse(s, size, fill) {
    const parts = [];
    let i = 0,
      text = '';
    const flush = () => {
      if (text) parts.push({ w: HUD.tw(text, size), up: size * 0.78, down: 0, text });
      text = '';
    };
    const group = () => {
      let depth = 0;
      const from = i + 1;
      for (; i < s.length; i++) {
        if (s[i] === '{') depth++;
        if (s[i] === '}' && --depth === 0) return s.slice(from, i++);
      }
      throw new Error('maths: a bracket is not closed: ' + s);
    };
    while (i < s.length) {
      if (s[i] === '√' && s[i + 1] === '{') {
        flush();
        i++;
        const q = parse(group(), size, fill),
          lead = size * 0.52;
        parts.push({
          w: q.w + lead + size * 0.12,
          up: q.up + size * 0.14,
          down: q.down,
          root: q,
          lead,
        });
      } else if (s[i] === '{') {
        flush();
        const [a, b] = group().split('|');
        const A = parse(a, size, fill),
          B = parse(b, size, fill);
        const w = Math.max(A.w, B.w) + size * 0.24;
        parts.push({ w, up: size * 1.28, down: size * 0.72, frac: [A, B] });
      } else text += s[i++];
    }
    flush();
    const draw = (x, y) => {
      let o = '',
        cx = x;
      for (const q of parts) {
        if (q.text != null)
          o += HUD.T(cx, y, q.text, {
            anchor: 'start',
            size,
            fill,
            extra: ' xml:space="preserve"',
          });
        if (q.root) {
          const top = y - q.up,
            low = y + q.down + size * 0.06,
            sw = size * 0.075;
          o += `<path d="M ${f(cx + size * 0.04)} ${f(low - (low - top) * 0.36)} L ${f(cx + size * 0.16)} ${f(low - (low - top) * 0.44)} L ${f(cx + size * 0.28)} ${f(low)} L ${f(cx + size * 0.46)} ${f(top)} H ${f(cx + q.w)}" fill="none" stroke="${fill}" stroke-width="${f(sw)}" stroke-linejoin="round" stroke-linecap="round"/>`;
          o += q.root.draw(cx + q.lead, y);
        }
        if (q.frac) {
          const [A, B] = q.frac,
            m = cx + q.w / 2;
          o += A.draw(m - A.w / 2, y - size * 0.5) + B.draw(m - B.w / 2, y + size * 0.62);
          o += `<path d="M ${f(cx + size * 0.04)} ${f(y - size * 0.3)} H ${f(cx + q.w - size * 0.04)}" stroke="${fill}" stroke-width="${f(size * 0.07)}"/>`;
        }
        cx += q.w;
      }
      return o;
    };
    return {
      w: parts.reduce((a, q) => a + q.w, 0),
      up: Math.max(size * 0.78, ...parts.map((q) => q.up)),
      down: Math.max(0, ...parts.map((q) => q.down)),
      draw,
    };
  }
  function math(t, at, x, y, s, size = 62, fill = W.INK, o = {}) {
    const k = p(t, at, o.out);
    if (k <= 0) return '';
    const q = parse(s, size, fill);
    const x0 = o.anchor === 'middle' ? x - q.w / 2 : x;
    return `<g opacity="${k.toFixed(3)}">${q.draw(x0, y)}</g>`;
  }
  // Lines of working, one under the other: [time, maths, size, colour, out].
  const rows = (t, x, y, list, step = 92) =>
    list
      .map(([at, s, size, col, out], i) =>
        s ? math(t, at, x, y + i * step, s, size, col, { out }) : '',
      )
      .join('');
  const pill = (t, a, x, y, text, tone = 'plain', size = 50, out) =>
    HUD.timedPill(t, x, y, text, a, { size, tone, out });

  // A flat circle; `edge` 0..1 draws its edge round from the right in the edge colour.
  function circle(cx, cy, r, o = {}) {
    let s = `<g opacity="${(o.op ?? 1).toFixed(3)}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.fill || '#D9ECF8'}" stroke="${o.stroke || OUT}" stroke-width="${o.sw ?? 5}"/>`;
    const e = o.edge || 0;
    if (e > 0) {
      const L = 2 * Math.PI * r;
      s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${o.edgeCol || '#C23B3B'}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${f(L * e)} ${f(L * 2)}"/>`;
    }
    return s + '</g>';
  }
  // A straight line drawn on from time a, with a dot at its start.
  function line(t, a, x0, y0, x1, y1, o = {}) {
    const u = ease.io(prog(t, a, o.d ?? 0.6)) * (o.out == null ? 1 : t < o.out ? 1 : 0);
    if (u <= 0) return '';
    return `${o.dot ? `<circle cx="${f(x0)}" cy="${f(y0)}" r="11" fill="${OUT}"/>` : ''}<path d="M ${f(x0)} ${f(y0)} L ${f(x0 + (x1 - x0) * u)} ${f(y0 + (y1 - y0) * u)}" stroke="${o.col || '#1C6FB7'}" stroke-width="${o.sw || 10}" stroke-linecap="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
  }

  // The point of a circle at an angle in degrees, anticlockwise from the right.
  const at = (cx, cy, r, deg) => [
    cx + r * Math.cos((deg * Math.PI) / 180),
    cy - r * Math.sin((deg * Math.PI) / 180),
  ];
  const arcPath = (cx, cy, r, a0, a1) => {
    const [x0, y0] = at(cx, cy, r, a0),
      [x1, y1] = at(cx, cy, r, a1);
    return `M ${f(x0)} ${f(y0)} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${f(x1)} ${f(y1)}`;
  };
  // A part of a circle from angle a0 to a1 (degrees), with its straight edges.
  function part(cx, cy, r, a0, a1, o = {}) {
    const d =
      a1 - a0 === 180
        ? `${arcPath(cx, cy, r, a0, a1)} Z`
        : `${arcPath(cx, cy, r, a0, a1)} L ${cx} ${cy} Z`;
    return `<path d="${d}" fill="${o.fill || '#D9ECF8'}" fill-opacity="${o.fo ?? 1}" stroke="${o.stroke || OUT}" stroke-width="${o.sw ?? 5}" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} opacity="${(o.op ?? 1).toFixed(3)}"/>`;
  }
  // An arc drawn on from time a.
  function arc(t, a, cx, cy, r, a0, a1, o = {}) {
    const u = ease.io(prog(t, a, o.d ?? 1.4));
    return u <= 0.01
      ? ''
      : `<path d="${arcPath(cx, cy, r, a0, a0 + (a1 - a0) * u)}" fill="none" stroke="${o.col || '#C23B3B'}" stroke-width="${o.sw || 14}" stroke-linecap="round"/>`;
  }
  // A pizza, or a part of one: crust, cheese, and toppings inside the part.
  function pizza(cx, cy, r, a0 = 0, a1 = 360, o = {}) {
    const id = `pz${Math.round(cx)}-${Math.round(cy)}-${Math.round(r)}-${Math.round(a0)}`;
    const whole = a1 - a0 >= 360;
    const shape = whole
      ? `<circle cx="${cx}" cy="${cy}" r="${r}"/>`
      : part(cx, cy, r, a0, a1, { sw: 0, stroke: 'none', fill: '#000' });
    const inner = r * 0.9;
    let top = '';
    for (let i = 0; i < 16; i++) {
      const [x, y] = at(cx, cy, r * (i % 3 === 0 ? 0.32 : i % 3 === 1 ? 0.6 : 0.74), i * 67 + 14);
      top +=
        i % 4 === 3
          ? `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * 0.05)}" ry="${f(r * 0.03)}" fill="#3A7D44"/>`
          : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.075)}" fill="#B5342C" stroke="#8E241E" stroke-width="2"/>`;
    }
    const edge = whole
      ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${OUT}" stroke-width="5"/>`
      : part(cx, cy, r, a0, a1, { fill: 'none' });
    return `<g opacity="${(o.op ?? 1).toFixed(3)}"><clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#C98F46"/><circle cx="${cx}" cy="${cy}" r="${f(inner)}" fill="#F3C95F"/>${top}</g>${edge}</g>`;
  }
  // The pizza shop: a warm wall with a menu board, and the counter in front from y down.
  function shop(y) {
    let s = `<rect width="1920" height="1080" fill="#F6E3C5"/>`;
    for (let i = 0; i < 12; i++)
      s += `<rect x="${i * 160}" width="80" height="70" fill="#C23B3B"/><rect x="${80 + i * 160}" width="80" height="70" fill="#FFFFFF"/>`;
    s += `<path d="M 0 70 H 1920" stroke="${OUT}" stroke-width="4"/>`;
    return (
      s +
      `<rect y="${y}" width="1920" height="${1080 - y}" fill="#A9713F"/><rect y="${y}" width="1920" height="22" fill="#C98F56"/><path d="M 0 ${y} H 1920" stroke="${OUT}" stroke-width="4"/>`
    );
  }
  return { J, OUT, p, math, rows, pill, circle, line, at, part, arc, pizza, shop, f };
})();
