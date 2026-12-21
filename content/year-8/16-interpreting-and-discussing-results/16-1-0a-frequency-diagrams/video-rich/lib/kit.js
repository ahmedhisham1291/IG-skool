// The drawing kit of this lesson's maths: type, tally marks, ticks and crosses, braces, and maths
// with the inequality signs drawn as paths (the bundled fonts hold no "≤"). Design-token colours.
(function (root) {
  const C = {
    ink: '#0F2542',
    ink2: '#41536B',
    muted: '#6B7A90',
    paper: '#F5F7FA',
    surface: '#FFFFFF',
    line: '#DCE2EA',
    brass: '#C9A35B',
    brassDeep: '#8A6A24',
    brassSoft: '#F3EAD7',
    sky: '#3498DB',
    skyDeep: '#1C6FB7',
    skySoft: '#E3EFFA',
    red: '#C0392B',
    redSoft: '#F8E1DE',
    bar: '#24476F',
    navy: '#10284A',
    navyEdge: '#24406A',
    dim: '#8FA3BF',
  };
  const f = (n) => (Math.round(n * 10) / 10).toString();
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const op = (v) => (v === undefined ? '' : ` opacity="${Math.max(0, Math.min(1, v)).toFixed(3)}"`);
  const text = (x, y, s, o = {}) =>
    `<text x="${f(x)}" y="${f(y)}" font-family="${o.fam || 'Jost'}" font-weight="${o.weight || 500}" font-size="${o.size || 32}" fill="${o.fill || C.ink}" text-anchor="${o.anchor || 'middle'}"${op(o.op)}${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;
  let ctx = null;
  const width = (s, size, fam = 'Inter', weight = 500) => {
    if (!ctx) ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${weight} ${size}px ${fam}`;
    return ctx.measureText(s).width;
  };

  // Maths in Inter. Tokens are split on spaces; "<=" and "<" are drawn as paths. hi: index to colour.
  function math(x, y, str, o = {}) {
    const size = o.size || 40,
      toks = str.split(' '),
      sp = size * 0.28,
      sign = size * 0.62;
    const ws = toks.map((tk) =>
      tk === '<=' || tk === '<' ? sign : width(tk, size, 'Inter', o.weight || 500),
    );
    const total = ws.reduce((a, b) => a + b, 0) + sp * (toks.length - 1);
    let cx = o.anchor === 'middle' ? x - total / 2 : o.anchor === 'end' ? x - total : x;
    let s = `<g${op(o.op)}>`;
    toks.forEach((tk, i) => {
      const col = (o.hi && o.hi[i]) || o.fill || C.ink;
      if (o.ring && o.ring[i] !== undefined) {
        const k = o.ring[i];
        s += `<circle cx="${f(cx + ws[i] / 2)}" cy="${f(y - size * 0.36)}" r="${f(size * 0.62)}" fill="${C.brassSoft}" stroke="${C.brass}" stroke-width="3"${op(k)}/>`;
      }
      if (tk === '<=' || tk === '<') {
        const lift = tk === '<=' ? size * 0.12 : 0,
          sw = size * 0.075;
        const xa = cx + sign * 0.82,
          xb = cx + sign * 0.18;
        s += `<path d="M ${f(xa)} ${f(y - size * 0.64 - lift)} L ${f(xb)} ${f(y - size * 0.38 - lift)} L ${f(xa)} ${f(y - size * 0.12 - lift)}" fill="none" stroke="${col}" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
        if (tk === '<=')
          s += `<path d="M ${f(xb)} ${f(y - size * 0.02)} L ${f(xa)} ${f(y - size * 0.02)}" stroke="${col}" stroke-width="${f(sw)}" stroke-linecap="round"/>`;
      } else
        s += text(cx, y, tk, {
          size,
          fam: 'Inter',
          weight: o.weight || 500,
          anchor: 'start',
          fill: col,
        });
      cx += ws[i] + sp;
    });
    return s + '</g>';
  }
  const mathWidth = (str, size) =>
    str
      .split(' ')
      .map((tk) => (tk === '<=' || tk === '<' ? size * 0.62 : width(tk, size)))
      .reduce((a, b) => a + b, 0) +
    size * 0.28 * (str.split(' ').length - 1);

  // n tally marks (groups of five: four strokes and a diagonal), the last one drawing in by k.
  function tally(x, y, n, o = {}) {
    const h = o.h || 40,
      gap = o.gap || 13,
      col = o.fill || C.ink;
    let s = '';
    for (let i = 0; i < n; i++) {
      const g = Math.floor(i / 5),
        j = i % 5,
        x0 = x + g * (gap * 5 + 10);
      const k = i === n - 1 && o.k !== undefined ? o.k : 1;
      if (j < 4) {
        const xx = x0 + j * gap;
        s += `<path d="M ${f(xx)} ${f(y)} V ${f(y - h * k)}" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/>`;
      } else {
        const xa = x0 - gap * 0.6,
          xb = x0 + gap * 3.6;
        s += `<path d="M ${f(xa)} ${f(y - h * 0.12)} L ${f(xa + (xb - xa) * k)} ${f(y - h * 0.12 - h * 0.76 * k)}" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/>`;
      }
    }
    return s;
  }

  const check = (x, y, s = 1, col = C.brassDeep, k = 1) =>
    `<path d="M ${f(x - 14 * s)} ${f(y)} L ${f(x - 3 * s)} ${f(y + 11 * s)} L ${f(x + 18 * s)} ${f(y - 14 * s)}" fill="none" stroke="${col}" stroke-width="${f(4 * s)}" stroke-linecap="round" stroke-linejoin="round"${op(k)}/>`;
  const cross = (x, y, s = 1, col = C.red, k = 1) =>
    `<path d="M ${f(x - 12 * s)} ${f(y - 12 * s)} L ${f(x + 12 * s)} ${f(y + 12 * s)} M ${f(x + 12 * s)} ${f(y - 12 * s)} L ${f(x - 12 * s)} ${f(y + 12 * s)}" stroke="${col}" stroke-width="${f(4 * s)}" stroke-linecap="round"${op(k)}/>`;
  // A horizontal brace under x0..x1 at y, opening upwards, drawn in by k.
  const brace = (x0, x1, y, o = {}) => {
    const m = (x0 + x1) / 2,
      d = o.d || 14;
    return `<path d="M ${f(x0)} ${f(y - d)} Q ${f(x0)} ${f(y)} ${f(x0 + d)} ${f(y)} L ${f(m - d)} ${f(y)} Q ${f(m)} ${f(y)} ${f(m)} ${f(y + d)} Q ${f(m)} ${f(y)} ${f(m + d)} ${f(y)} L ${f(x1 - d)} ${f(y)} Q ${f(x1)} ${f(y)} ${f(x1)} ${f(y - d)}" fill="none" stroke="${o.stroke || C.brass}" stroke-width="${o.sw || 3}"${op(o.op)}/>`;
  };
  // A line drawn from (x0,y0) to (x1,y1) by k.
  const line = (x0, y0, x1, y1, o = {}) => {
    const k = o.k ?? 1;
    return `<path d="M ${f(x0)} ${f(y0)} L ${f(x0 + (x1 - x0) * k)} ${f(y0 + (y1 - y0) * k)}" stroke="${o.stroke || C.ink}" stroke-width="${o.sw || 2}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} stroke-linecap="round"${op(o.op)}/>`;
  };
  const show = (k, svg) => (k <= 0 ? '' : `<g opacity="${Math.min(1, k).toFixed(3)}">${svg}</g>`);

  root.Kit = {
    C,
    f,
    esc,
    text,
    width,
    math,
    mathWidth,
    tally,
    check,
    cross,
    brace,
    line,
    show,
  };
})(typeof window !== 'undefined' ? window : globalThis);
