// Circles on the board, the school playground (scene mode, docs/RICH_VIDEO_LAYOUT.md) and written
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

  // The school playground: the building behind, the ground in front.
  function yard() {
    let s = `<rect width="1920" height="1080" fill="#9FB1C1"/><rect width="1920" height="330" fill="#BFE3F7"/>`;
    s += `<rect x="120" y="40" width="1680" height="290" fill="#F2E6D0" stroke="${OUT}" stroke-width="4"/><rect x="100" y="22" width="1720" height="30" rx="6" fill="#C25A3C" stroke="${OUT}" stroke-width="4"/>`;
    for (let i = 0; i < 9; i++)
      if (i !== 4)
        s += `<rect x="${190 + i * 180}" y="100" width="100" height="120" rx="6" fill="#8CC4E8" stroke="${OUT}" stroke-width="4"/><path d="M ${240 + i * 180} 100 V 220" stroke="${OUT}" stroke-width="3"/>`;
    s += `<rect x="895" y="130" width="130" height="200" fill="#6B4A2B" stroke="${OUT}" stroke-width="4"/>`;
    s += `<rect y="326" width="1920" height="22" fill="#7F92A3"/>`;
    return s;
  }
  // A circle on the ground, seen from the front: an ellipse; `u` 0..1 draws the chalk edge.
  function ground(cx, cy, rx, ry, o = {}) {
    let s = '';
    if (o.fill)
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${f(rx * (o.grow ?? 1))}" ry="${f(ry * (o.grow ?? 1))}" fill="${o.fill}"/>`;
    const u = o.u ?? 1,
      a0 = o.a0 ?? 0;
    if (u > 0) {
      const n = Math.max(2, Math.round(90 * u));
      const pts = Array.from({ length: n + 1 }, (_, i) => {
        const a = a0 + (2 * Math.PI * u * i) / n;
        return `${f(cx + rx * Math.cos(a))},${f(cy + ry * Math.sin(a))}`;
      });
      s += `<polyline points="${pts.join(' ')}" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    return s;
  }
  // The tin of paint, `h` px high, standing at (x, y).
  function tin(x, y, h, text) {
    const w = h * 0.86,
      e = h * 0.12;
    return `<g transform="translate(${x},${y})"><path d="M ${f(-w / 2)} ${f(-h)} C ${f(-w / 2)} ${f(-h * 1.5)} ${f(w / 2)} ${f(-h * 1.5)} ${f(w / 2)} ${f(-h)}" fill="none" stroke="${OUT}" stroke-width="5"/><path d="M ${f(-w / 2)} ${f(-h)} V 0 A ${f(w / 2)} ${f(e)} 0 0 0 ${f(w / 2)} 0 V ${f(-h)} Z" fill="#DCE2EA" stroke="${OUT}" stroke-width="5"/><ellipse cy="${f(-h)}" rx="${f(w / 2)}" ry="${f(e)}" fill="#E9A23B" stroke="${OUT}" stroke-width="5"/><rect x="${f(-w / 2 + 3)}" y="${f(-h * 0.72)}" width="${f(w - 6)}" height="${f(h * 0.5)}" fill="#FFFFFF"/>${HUD.T(0, -h * 0.38, text, { size: h * 0.27, fill: W.INK })}</g>`;
  }
  return { J, OUT, p, math, rows, pill, circle, line, yard, ground, tin, f };
})();
