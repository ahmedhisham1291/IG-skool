// The objects of chapter 13's videos, drawn from their numbers: dice, coins, fractions, number
// tiles and equal spinners. Every function returns SVG; the caller decides when it shows.
window.Kit = (() => {
  const W = Work;
  const { ease, prog, clamp } = K;
  const n1 = (v) => v.toFixed(1);
  const OUT = '#0A1A30';
  const PIPS = {
    1: [[0, 0]],
    2: [
      [-1, -1],
      [1, 1],
    ],
    3: [
      [-1, -1],
      [0, 0],
      [1, 1],
    ],
    4: [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    5: [
      [-1, -1],
      [1, -1],
      [0, 0],
      [-1, 1],
      [1, 1],
    ],
    6: [
      [-1, -1],
      [1, -1],
      [-1, 0],
      [1, 0],
      [-1, 1],
      [1, 1],
    ],
  };
  const group = (k, body, tr = '') =>
    k <= 0.001
      ? ''
      : `<g opacity="${clamp(k).toFixed(3)}"${tr && ` transform="${tr}"`}>${body}</g>`;
  // Shown from a (until out).
  const vis = (t, a, out, d = 0.4) =>
    a == null ? 0 : W.fadeIn(t, a, d) * (out == null ? 1 : 1 - W.fadeIn(t, out, 0.35));

  // One face of a dice, s wide, centred at (x, y).
  function die(x, y, s, n, o = {}) {
    const fill = o.fill || '#FFFFFF',
      pip = o.pip || (o.fill ? '#FFFFFF' : W.INK);
    const dots = (PIPS[n] || [])
      .map(
        ([a, b]) =>
          `<circle cx="${n1(a * s * 0.26)}" cy="${n1(b * s * 0.26)}" r="${n1(s * 0.095)}" fill="${pip}"/>`,
      )
      .join('');
    return `<g transform="translate(${n1(x)},${n1(y)}) rotate(${n1(o.rot || 0)})"><rect x="${n1(-s / 2)}" y="${n1(-s / 2)}" width="${n1(s)}" height="${n1(s)}" rx="${n1(s * 0.18)}" fill="${fill}" stroke="${o.ring || OUT}" stroke-width="${o.ring ? 8 : Math.max(3, s * 0.035).toFixed(1)}"/>${dots}</g>`;
  }
  // A dice thrown at `a`: it rolls for d seconds and stops on n.
  function roll(t, a, d, x, y, s, n, o = {}) {
    const u = prog(t, a, d),
      left = 1 - ease.out(u);
    const face = u >= 1 ? n : ((Math.floor((1 - left) * 14) * 5 + n + 1) % 6) + 1;
    const hop = Math.abs(Math.sin(left * Math.PI * 3)) * left * s * 1.1;
    return die(x - left * (o.from || 260), y - hop, s, u > 0.86 ? n : face, {
      ...o,
      rot: -left * 540 + (o.rot || 0),
    });
  }
  // A coin with H or T on it.
  function coin(x, y, r, side, o = {}) {
    return `<g transform="translate(${n1(x)},${n1(y)}) scale(${(o.sx ?? 1).toFixed(3)},1)"><circle r="${r}" fill="${side === 'H' ? '#E6C25A' : '#DCE2EA'}" stroke="${o.ring || OUT}" stroke-width="${o.ring ? 8 : 4}"/><circle r="${n1(r * 0.8)}" fill="none" stroke="${side === 'H' ? '#8A6A24' : '#4A5D78'}" stroke-width="2.5"/>${HUD.T(0, r * 0.36, side, { size: r * 1.02 })}</g>`;
  }
  // A fraction with a bar; (x, y) is the left end of the bar's line. Answers [svg, width].
  function frac(x, y, a, b, o = {}) {
    const size = o.size || 70,
      fill = o.fill || W.INK;
    const w = Math.max(HUD.tw(String(a), size), HUD.tw(String(b), size)) + size * 0.25;
    return [
      `${HUD.T(x + w / 2, y - size * 0.2, a, { size, fill })}<path d="M ${n1(x)} ${n1(y)} H ${n1(x + w)}" stroke="${fill}" stroke-width="${n1(size * 0.075)}" stroke-linecap="round"/>${HUD.T(x + w / 2, y + size * 0.93, b, { size, fill })}`,
      w,
    ];
  }
  // A line of maths: strings and [top, bottom] fractions side by side from x, centred on y.
  function maths(x, y, parts, o = {}) {
    const size = o.size || 70;
    let s = '',
      cx = x;
    for (const p of parts) {
      const part = p && p.p ? p : { p };
      const fill = part.fill || o.fill || W.INK;
      if (Array.isArray(part.p)) {
        const [g, w] = frac(cx, y, part.p[0], part.p[1], { size: size * 0.86, fill });
        s += g;
        cx += w + size * 0.3;
      } else {
        s += HUD.T(cx, y + size * 0.35, part.p, { anchor: 'start', size, fill });
        cx += HUD.tw(part.p, size) + size * 0.3;
      }
    }
    return s;
  }
  const eq = (t, a, x, y, parts, o = {}) => group(vis(t, a, o.out), maths(x, y, parts, o));

  // A card with a number or a letter.
  function tile(x, y, w, h, text, o = {}) {
    return `<g transform="translate(${n1(x)},${n1(y)}) rotate(${n1(o.rot || 0)})"><rect x="${n1(-w / 2)}" y="${n1(-h / 2)}" width="${w}" height="${h}" rx="${o.rx ?? 14}" fill="${o.fill || '#FFFFFF'}" stroke="${o.ring || W.INK}" stroke-width="${o.ring ? 8 : 4}"/>${HUD.T(0, (o.size || h * 0.62) * 0.35, text, { size: o.size || h * 0.62, fill: o.ink || W.INK })}</g>`;
  }
  // A spinner of equal parts; labels clockwise from the top. `stop` is the part the arrow ends on.
  const SLICE = ['#93C3EA', '#F3DF83', '#93D1B0', '#F0A8A2', '#C7B6EA', '#F6BFD6'];
  function spinner(t, o) {
    const { x, y, r, labels } = o,
      m = labels.length;
    const at = (v, q) => {
      const a = (v / m) * 2 * Math.PI - Math.PI / 2;
      return [x + q * Math.cos(a), y + q * Math.sin(a)];
    };
    let s = `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r + r * 0.05)}" fill="#FFFFFF" stroke="#C9A35B" stroke-width="${n1(r * 0.045)}"/>`;
    labels.forEach((l, i) => {
      const a = at(i, r),
        b = at(i + 1, r),
        c = at(i + 0.5, r * 0.64);
      const lit = o.lit === i;
      s += `<path d="M ${n1(x)} ${n1(y)} L ${n1(a[0])} ${n1(a[1])} A ${n1(r)} ${n1(r)} 0 ${m < 2 ? 1 : 0} 1 ${n1(b[0])} ${n1(b[1])} Z" fill="${(o.cols || SLICE)[i % (o.cols || SLICE).length]}" stroke="${OUT}" stroke-width="${n1(Math.max(3, r * 0.018))}" stroke-linejoin="round"/>`;
      s += HUD.T(c[0], c[1] + r * 0.12, l, { size: r * (lit ? 0.42 : 0.34) });
    });
    let turn = o.rest ?? 20;
    if (o.a != null) {
      const u = 1 - (1 - prog(t, o.a, o.d || 1.8)) ** 3;
      turn += u * (360 * 3 + ((o.stop + 0.5) / m) * 360 - turn);
    }
    s += `<g transform="translate(${n1(x)},${n1(y)}) rotate(${n1(turn)}) scale(${(r / 100).toFixed(3)})"><path d="M 0 -50 L -9 -34 H -3.5 V 14 H 3.5 V -34 H 9 Z" fill="#C23B3B" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/><circle r="7" fill="${W.INK}"/></g>`;
    return s;
  }
  return { die, roll, coin, frac, maths, eq, tile, spinner, group, vis, n1, OUT };
})();
