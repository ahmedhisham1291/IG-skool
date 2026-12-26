// The road of the lesson (scene mode, docs/RICH_VIDEO_LAYOUT.md): sky, hills, sea, grass and one
// wide two-lane road across the whole screen. Distances are measured ON the road: miles in the
// top lane (blue), kilometres in the bottom lane (brass), both to one scale. The working is on a
// white card in the sky. Also the coach, the road signs and the kids standing by the road.
window.Rd = (() => {
  const W = Work;
  const { ink } = St;
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const X0 = 110,
    X1 = 1810; // the road's measured part, in page pixels
  const ROAD = { y: 560, h: 220 };
  const LANE = { miles: 576, km: 680, h: 84 };
  const COL = { miles: '#1C6FB7', km: '#E3BC6E' };

  // Sky, clouds and rolling hills; `scroll` moves them (the coach is driving). sea: a sea behind.
  function land(t, o = {}) {
    const sc = o.scroll || 0,
      hz = o.horizon ?? 470;
    let s = `<rect width="1920" height="1080" fill="url(#sky)"/>`;
    [
      [260, 90, 1.1],
      [1020, 60, 0.9],
      [1650, 110, 1],
    ].forEach(
      ([x, y, k]) => (s += Sc.cloud(((((x + t * 8 - sc * 0.1) % 2300) + 2300) % 2300) - 160, y, k)),
    );
    if (o.sea) {
      s += `<rect y="${hz - 70}" width="1920" height="140" fill="#2C86B8"/>`;
      for (let i = 0; i < 9; i++) {
        const x = 60 + i * 220 + 16 * Math.sin(t * 0.9 + i);
        s += `<path d="M ${f(x)} ${hz - 44 + (i % 3) * 24} q 30 -12 60 0 q 30 12 60 0" fill="none" stroke="#BFE3F7" stroke-width="5" stroke-linecap="round"/>`;
      }
      s += `<rect y="${hz + 40}" width="1920" height="60" fill="#F0DDB0"/>`;
    } else
      for (let i = -1; i < 6; i++) {
        const x = ((((i * 460 - sc * 0.35) % 2760) + 2760) % 2760) - 460;
        s += `<ellipse cx="${f(x)}" cy="${hz + 40}" rx="380" ry="${120 + (((i % 3) + 3) % 3) * 26}" fill="${i % 2 ? '#5FA777' : '#4E9A6B'}"/>`;
      }
    s += `<rect y="${hz + (o.sea ? 80 : 20)}" width="1920" height="${1080 - hz}" fill="#2B6E47"/>`;
    return s;
  }
  // The road band with its white middle line.
  function road(y, h, scroll = 0) {
    let s = `<rect y="${y - 8}" width="1920" height="${h + 16}" fill="#C9D3DF"/><rect y="${y}" width="1920" height="${h}" fill="#4A535E"/>`;
    for (let x = -120 - (((scroll % 120) + 120) % 120); x < 1920; x += 120)
      s += `<rect x="${f(x)}" y="${y + h / 2 - 4}" width="64" height="8" fill="#FFFFFF"/>`;
    return s;
  }

  // The coach, side on, driving right. (x, y): the left end at road level; w: its length. kids:
  // [[id, pose], ...] sit at the three big windows, drawn from the cast and clipped to the glass.
  function coach(t, x, y, w, o = {}) {
    const k = w / 1300,
      H = 520;
    let s = `<ellipse cx="650" cy="6" rx="640" ry="18" fill="${OUT}" opacity="0.3"/>`;
    s += `<path d="M 20 -70 V -${H - 40} Q 20 -${H} 60 -${H} H 1190 Q 1260 -${H} 1272 -${H - 90} L 1290 -190 V -70 Z" fill="#F5F7FA" stroke="${OUT}" stroke-width="7" stroke-linejoin="round"/>`;
    s += `<path d="M 20 -70 V -160 H 1291 V -70 Z" fill="#1C6FB7" stroke="${OUT}" stroke-width="6"/><rect x="20" y="-178" width="1270" height="16" fill="#C9A35B"/>`;
    s += `<path d="M 1146 -${H - 60} H 1236 L 1262 -230 H 1146 Z" fill="#BFE3F7" stroke="${OUT}" stroke-width="6"/>`;
    const seats = o.kids || [null, null, null];
    seats.forEach((kid, i) => {
      const wx = 60 + i * 360,
        wy = -(H - 60),
        ww = 330,
        wh = 262;
      s += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="18" fill="#D9ECF8"/>`;
      if (kid) {
        const [id, pose] = kid,
          sc = 600 / Cast.get(id).height;
        const p = {
          ...Cast.idle(t, i + 1),
          blink: Cast.blink(t, 3.3 + i * 0.4, i * 0.7),
          ...pose,
          noShadow: true,
        };
        s += `<clipPath id="win${i}"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="18"/></clipPath>`;
        s += `<g clip-path="url(#win${i})"><rect x="${wx + 40}" y="${wy + 120}" width="250" height="200" rx="30" fill="#5B6F8C"/><g transform="translate(${wx + ww / 2},${wy + 622}) scale(${sc.toFixed(4)})">${Cast.draw(id, p)}</g></g>`;
      }
      s += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="18" fill="none" stroke="${OUT}" stroke-width="7"/>`;
    });
    for (const wx of [250, 1040])
      s += `<g transform="translate(${wx},-62)"><circle r="66" fill="#26323F" stroke="${OUT}" stroke-width="6"/><g transform="rotate(${f((o.turn || 0) % 360)})"><circle r="32" fill="#B9C6D8" stroke="${OUT}" stroke-width="5"/><path d="M -32 0 H 32 M 0 -32 V 32" stroke="${OUT}" stroke-width="5"/></g></g>`;
    return `<g transform="translate(${f(x)},${f(y)}) scale(${k.toFixed(4)})">${s}</g>`;
  }

  // A road sign on two posts: lines of text (place, number) on the road-sign blue.
  function sign(x, y, w, h, lines, o = {}) {
    const post = o.post ?? 120;
    let s = '';
    for (const d of [0.22, 0.78])
      s += `<rect x="${f(x + w * d - 8)}" y="${y + h}" width="16" height="${post}" fill="#8C99A8" stroke="${OUT}" stroke-width="3"/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#14549A" stroke="${OUT}" stroke-width="5"/><rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="12" fill="none" stroke="#FFFFFF" stroke-width="5"/>`;
    lines.forEach(([txt, size], i) => {
      s += HUD.T(x + w / 2, y + (h * (i + 0.5)) / lines.length + size * 0.35, txt, {
        size,
        fill: '#FFFFFF',
      });
    });
    return s;
  }

  // A phone with a map on it: a route to a pin, and a line of text on top.
  function phone(x, y, w, h, title, text) {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="34" fill="#1B2A3F" stroke="${OUT}" stroke-width="5"/><rect x="${x + 16}" y="${y + 16}" width="${w - 32}" height="${h - 32}" rx="22" fill="#E8F1E4"/>`;
    s += `<path d="M ${x + 16} ${y + h * 0.62} L ${x + w - 16} ${y + h * 0.5} M ${x + w * 0.3} ${y + h * 0.4} V ${y + h - 16}" stroke="#FFFFFF" stroke-width="16"/>`;
    s += `<path d="M ${x + w * 0.2} ${y + h * 0.86} L ${x + w * 0.42} ${y + h * 0.66} L ${x + w * 0.62} ${y + h * 0.74} L ${x + w * 0.8} ${y + h * 0.52}" fill="none" stroke="${COL.miles}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<circle cx="${x + w * 0.2}" cy="${y + h * 0.86}" r="14" fill="#FFFFFF" stroke="${OUT}" stroke-width="5"/><circle cx="${x + w * 0.8}" cy="${y + h * 0.5}" r="20" fill="#C23B3B" stroke="${OUT}" stroke-width="5"/>`;
    s += HUD.T(x + w / 2, y + 80, title, { size: 54, fill: W.INK });
    return s + HUD.T(x + w / 2, y + 158, text, { size: 78, fill: W.INK });
  }

  // A measured bar in a lane, `n` groups of `each` (a last part group is allowed), from `at`,
  // `step` seconds a group. px: pixels per group. label(i): the text in group i.
  function groups(t, lane, n, px, o) {
    const y = LANE[lane],
      whole = Math.ceil(n - 1e-9);
    let s = '';
    for (let i = 0; i < whole; i++) {
      const a = o.at + i * (o.step ?? 0.12),
        k = K.ease.out(K.prog(t, a, 0.3));
      if (k <= 0) continue;
      const w = Math.min(1, n - i) * px;
      s += `<g opacity="${k.toFixed(3)}"><rect x="${f(X0 + i * px + 2)}" y="${y}" width="${f(Math.max(0, w - 4) * k)}" height="${LANE.h}" rx="10" fill="${COL[lane]}" stroke="${OUT}" stroke-width="3"/>`;
      if (k > 0.8)
        s += HUD.T(X0 + i * px + w / 2, y + 57, o.label(i), {
          size: o.size ?? 44,
          fill: lane === 'miles' ? '#FFFFFF' : OUT,
        });
      s += '</g>';
    }
    return s;
  }
  // One bar of `px` pixels in a lane, growing from `at` over d seconds, with its text inside.
  function bar(t, lane, px, at, text, o = {}) {
    const u = K.ease.io(K.prog(t, at, o.d ?? 0.8));
    if (u <= 0) return '';
    const y = LANE[lane];
    let s = `<rect x="${X0}" y="${y}" width="${f(px * u)}" height="${LANE.h}" rx="10" fill="${o.fill || COL[lane]}" stroke="${OUT}" stroke-width="3"/>`;
    const dark = lane === 'km' && !o.fill;
    if (u > 0.75)
      s += HUD.T(X0 + px / 2, y + 59, text, { size: o.size ?? 54, fill: dark ? OUT : '#FFFFFF' });
    return s;
  }
  // The white card in the sky for the working.
  const card = (k, x = 60, w = 1800, h = 420) =>
    k <= 0
      ? ''
      : `<g opacity="${k.toFixed(3)}"><rect x="${x + 5}" y="39" width="${w}" height="${h}" rx="26" fill="${OUT}" opacity="0.2"/><rect x="${x}" y="30" width="${w}" height="${h}" rx="26" fill="#FFFFFF" stroke="#C9D3DF" stroke-width="2"/></g>`;
  // A fraction n/d centred at x.
  function frac(t, at, x, y, n, d, size, fill) {
    return (
      ink(t, at, x, y - size * 0.16, String(n), { anchor: 'middle', ...J(size, fill) }) +
      ink(t, at, x, y + size * 0.92, String(d), { anchor: 'middle', ...J(size, fill) }) +
      `<path d="M ${x - size * 0.4} ${y + 2} H ${x + size * 0.4}" stroke="${fill}" stroke-width="5" opacity="${W.fadeIn(t, at).toFixed(3)}"/>`
    );
  }
  // One line of working: strings and fractions [n, d], laid out from x. Fractions stand on the line.
  function math(t, at, x, y, parts, size, fill = W.INK, o = {}) {
    let k = W.fadeIn(t, at);
    if (o.out != null) k *= 1 - W.fadeIn(t, o.out, 0.35);
    if (k <= 0) return '';
    let s = '',
      cx = x;
    for (const p of parts) {
      if (typeof p === 'string') {
        const q = p.replace(/ /g, '\u00a0');
        s += HUD.T(cx, y, q, { anchor: 'start', size, fill });
        cx += HUD.tw(q, size);
        continue;
      }
      const z = size * 0.62,
        w = Math.max(...p.map((n) => HUD.tw(String(n), z))) + 8,
        m = cx + w / 2 + 4;
      s += HUD.T(m, y - size * 0.44, String(p[0]), { size: z, fill });
      s += HUD.T(m, y + size * 0.24, String(p[1]), { size: z, fill });
      s += `<path d="M ${f(cx + 4)} ${f(y - size * 0.34)} h ${f(w)}" stroke="${fill}" stroke-width="${f(size * 0.07)}"/>`;
      cx += w + 10;
    }
    return `<g opacity="${k.toFixed(3)}">${s}</g>`;
  }
  // One piece in a lane: starts at pixel x, w wide, lands at `at`.
  function piece(t, lane, x, w, at, text, o = {}) {
    const k = K.ease.out(K.prog(t, at, 0.35));
    if (k <= 0) return '';
    const y = LANE[lane] - (1 - k) * 60;
    let s = `<rect x="${f(x + 2)}" y="${f(y)}" width="${f(w - 4)}" height="${LANE.h}" rx="10" fill="${o.fill || COL[lane]}" stroke="${OUT}" stroke-width="3"/>`;
    const col = o.ink || (lane === 'miles' ? '#FFFFFF' : OUT);
    if (text) s += HUD.T(x + w / 2, y + 58, text, { size: o.size ?? 48, fill: col });
    return `<g opacity="${k.toFixed(3)}">${s}</g>`;
  }
  // The names of the two lanes, at the left edge of the road.
  const names = (t, at, k = 1) =>
    `<g opacity="${(k * W.fadeIn(t, at)).toFixed(3)}">${HUD.T(56, LANE.miles + 54, 'miles', { size: 36, fill: '#BFE3F7' })}${HUD.T(56, LANE.km + 54, 'km', { size: 36, fill: '#F6DDA6' })}</g>`;
  // The box round one group (or more): x and w in pixels.
  const box = (x, w, k) =>
    k <= 0
      ? ''
      : `<rect x="${f(x - 3)}" y="${LANE.miles - 10}" width="${f(w + 6)}" height="${LANE.km + LANE.h - LANE.miles + 20}" rx="16" fill="none" stroke="#FFE08A" stroke-width="10" opacity="${k.toFixed(3)}"/>`;
  // A flag on the road's far edge, at x.
  const flag = (x, text, k, tone = '#FFFFFF') =>
    k <= 0
      ? ''
      : `<g opacity="${k.toFixed(3)}"><path d="M ${x} 556 V 480" stroke="${OUT}" stroke-width="6"/>${HUD.pill(x, 486, text, 1, { size: 40, bg: tone, border: OUT, sw: 3 })}</g>`;
  return {
    J,
    X0,
    X1,
    ROAD,
    LANE,
    COL,
    land,
    road,
    coach,
    sign,
    phone,
    groups,
    bar,
    card,
    frac,
    math,
    piece,
    names,
    box,
    flag,
  };
})();
