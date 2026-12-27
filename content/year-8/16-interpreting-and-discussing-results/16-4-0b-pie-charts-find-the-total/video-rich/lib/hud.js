// What sits on top of the world: side labels, the running-total card with its working lines,
// speech bubbles, the title banner and the pause card. All SVG, all timed by the caller.
window.HUD = (() => {
  const { ease, prog, clamp, pop } = K;
  const C = {
    ink: '#0F2542',
    inkDeep: '#0A1A30',
    brass: '#C9A35B',
    brassDeep: '#8A6A24',
    sky: '#3498DB',
    skyDeep: '#1C6FB7',
    success: '#0E7A5B',
    successInk: '#6EE7B7',
    danger: '#C23B3B',
    dangerInk: '#FF8585',
    muted: '#B9C6D8',
    white: '#FFFFFF',
    line: '#DCE2EA',
  };
  const ctx = document.createElement('canvas').getContext('2d');
  const tw = (s, size, weight = 600, fam = 'Jost') => {
    ctx.font = `${weight} ${size}px ${fam}`;
    return ctx.measureText(String(s).replace(/≤/g, '<')).width;
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // The fonts have no ≤, so it is the bold < with a line drawn under it: the line must be easy to see.
  const UNDER =
    'text-decoration:underline;text-decoration-thickness:0.09em;text-underline-offset:0.02em';
  const signs = (s) => s.replace(/≤/g, `<tspan style="${UNDER}">&lt;</tspan>`);
  const T = (x, y, s, o = {}) =>
    `<text x="${x.toFixed ? x.toFixed(1) : x}" y="${y.toFixed ? y.toFixed(1) : y}" text-anchor="${o.anchor || 'middle'}" font-family="${o.fam || 'Jost'}" font-weight="${o.weight || 600}" font-size="${o.size || 40}" fill="${o.fill || C.ink}"${o.extra || ''}>${signs(esc(s))}</text>`;

  // A label pill centred at (x, y). k is its pop scale (0 hides it).
  function pill(x, y, text, k = 1, o = {}) {
    if (k <= 0.001) return '';
    const size = o.size || 46,
      w = tw(text, size) + size * 1.1,
      h = size * 1.6;
    const bg = o.bg || C.white,
      bd = o.border || C.brass,
      fg = o.fill || C.ink;
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${k.toFixed(3)})">
      <rect x="${-w / 2 + 4}" y="${-h / 2 + 7}" width="${w}" height="${h}" rx="${h / 2}" fill="${C.inkDeep}" opacity="0.22"/>
      <rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h / 2}" fill="${bg}" stroke="${bd}" stroke-width="${o.sw || 4}"/>
      ${T(0, size * 0.34, text, { size, fill: fg })}</g>`;
  }
  const tones = {
    plain: {},
    red: { bg: '#FBEAEA', border: C.danger, fill: C.danger },
    green: { bg: '#E3F6EF', border: C.success, fill: C.success },
    sky: { bg: '#FFFFFF', border: C.skyDeep, fill: C.skyDeep },
    brass: { bg: '#FFFFFF', border: C.brassDeep, fill: C.brassDeep },
    dark: { bg: C.ink, border: C.brass, fill: C.white },
  };
  // A pill that pops in at time a, optionally changing tone and text at later times.
  function timedPill(t, x, y, text, a, o = {}) {
    let k = pop(t, a, 0.5);
    if (o.out != null) k *= 1 - ease.io(prog(t, o.out, 0.4));
    return pill(x, y, text, k * (o.scale || 1), { ...tones[o.tone || 'plain'], size: o.size });
  }

  function ring(cx, cy, r, frac, o = {}) {
    const a0 = -Math.PI / 2,
      a1 = a0 + 2 * Math.PI * clamp(frac);
    const pt = (a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    const w = o.w || 7;
    let s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${o.track || '#24476F'}" stroke-width="${w}"/>`;
    if (frac >= 0.999)
      s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.brass}" stroke-width="${w}"/>`;
    else if (frac > 0)
      s += `<path d="M ${pt(a0)} A ${r} ${r} 0 ${frac > 0.5 ? 1 : 0} 1 ${pt(a1)}" fill="none" stroke="${C.brass}" stroke-width="${w}" stroke-linecap="round"/>`;
    if (frac > 0)
      s += `<circle cx="${(cx + r * Math.cos(a1)).toFixed(1)}" cy="${(cy + r * Math.sin(a1)).toFixed(1)}" r="${w * 1.3}" fill="${C.brass}"/>`;
    return s;
  }

  // The navy card. rows: [{ a, segs: [[text, colour], ...], strike, size, gap }].
  // big: { text, colour, a, ring } is the large number at the top; ring is 0..1 or null.
  function card(t, o) {
    const inK = ease.out(prog(t, o.a ?? 0, 0.6));
    if (inK <= 0) return '';
    const x = o.x,
      y = o.y,
      w = o.w;
    let s = '',
      cy = y + 62;
    s += T(x + 36, cy, o.title, {
      anchor: 'start',
      fam: 'Inter',
      weight: 500,
      size: 30,
      fill: C.muted,
    });
    cy += 18;
    if (o.big) {
      const rx = o.big.ring != null ? 132 : 0;
      if (o.big.ring != null) s += ring(x + 36 + 54, cy + 58, 50, o.big.ring);
      const bk = o.big.a != null ? 0.85 + 0.15 * pop(t, o.big.a, 0.5) : 1;
      s += `<g transform="translate(${x + 36 + rx},${cy + 92}) scale(${bk.toFixed(3)})">${T(0, 0, o.big.text, { anchor: 'start', size: o.big.size || 92, fill: o.big.colour || C.white })}</g>`;
      cy += 130;
    }
    for (const r of o.rows || []) {
      if (t < r.a) continue;
      const size = r.size || 46,
        k = pop(t, r.a, 0.45);
      cy += (r.gap ?? 14) + size;
      if (r.rule)
        s += `<path d="M ${x + 36} ${cy - size - (r.gap ?? 14) / 2 + 4} H ${x + w - 36}" stroke="#24476F" stroke-width="3"/>`;
      let segs = '',
        wsum = 0;
      for (const [txt, col] of r.segs) {
        segs += `<tspan fill="${col || C.white}">${esc(txt)}</tspan>`;
        wsum += tw(txt, size);
      }
      const rx = x + 40;
      let row = `<text x="0" y="0" font-family="Jost" font-weight="600" font-size="${size}" xml:space="preserve">${segs}</text>`;
      if (r.strike != null && t >= r.strike) {
        const sk = ease.out(prog(t, r.strike, 0.5));
        row += `<path d="M -6 ${-size * 0.32} L ${(wsum + 6) * sk} ${-size * 0.32}" stroke="${C.dangerInk}" stroke-width="6" stroke-linecap="round"/>`;
      }
      if (r.ring != null && t >= r.ring) {
        const rk = ease.out(prog(t, r.ring, 0.6));
        const rw = (r.ringW || 0) + 0,
          rxs = r.ringX ?? 0;
        // generous padding so the ring never clips its text (a known flaw of the first pilot)
        row += `<rect x="${rxs - 2}" y="${-size * 1.02}" width="${(rw + 24) * rk}" height="${size * 1.4}" rx="${size * 0.62}" fill="none" stroke="${C.successInk}" stroke-width="5"/>`;
      }
      s += `<g transform="translate(${rx},${cy}) scale(${k.toFixed(3)})">${row}</g>`;
    }
    const h = o.h || cy - y + 40;
    return `<g opacity="${inK.toFixed(3)}" transform="translate(0,${((1 - inK) * -30).toFixed(1)})">
      <rect x="${x + 6}" y="${y + 10}" width="${w}" height="${h}" rx="28" fill="${C.inkDeep}" opacity="0.3"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="28" fill="${C.ink}" stroke="#1F3A5E" stroke-width="2"/>${s}</g>`;
  }
  // Width of row text, to place a success ring round part of it.
  const segW = (segs, size = 46) => segs.reduce((a, [s]) => a + tw(s, size), 0);

  // A speech bubble whose tail points at (tx, ty), body centred at (x, y).
  function bubble(t, a, text, x, y, tx, ty, o = {}) {
    let k = pop(t, a, 0.45);
    if (o.out != null) k *= 1 - ease.io(prog(t, o.out, 0.35));
    if (k <= 0.001) return '';
    const size = o.size || 50,
      w = tw(text, size) + 80,
      h = size * 2;
    const bx = -w / 2,
      by = -h / 2,
      dx = tx - x,
      dy = ty - y;
    const sx = Math.max(bx + 50, Math.min(-bx - 90, dx * 0.3));
    return `<g transform="translate(${x},${y}) scale(${k.toFixed(3)})">
      <path d="M ${sx} ${-by - 3} L ${dx} ${dy} L ${sx + 46} ${-by - 3}" fill="#fff" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="${bx}" y="${by}" width="${w}" height="${h}" rx="${h / 2}" fill="#fff" stroke="${C.ink}" stroke-width="5"/>
      <path d="M ${sx + 4} ${-by - 6} L ${sx + 42} ${-by - 6}" stroke="#fff" stroke-width="8"/>
      ${T(0, size * 0.36, text, { size, fill: o.fill || C.ink })}</g>`;
  }

  // A title banner at the top centre, with the brass underline drawn in.
  function banner(t, a, text, o = {}) {
    let k = ease.out(prog(t, a, 0.6));
    if (o.out != null) k *= 1 - ease.io(prog(t, o.out, 0.5));
    if (k <= 0) return '';
    const size = o.size || 64,
      w = tw(text, size) + 100,
      y = o.y ?? 110,
      x = o.x ?? 960;
    const u = ease.io(prog(t, a + 0.4, 0.8));
    return `<g opacity="${k.toFixed(3)}" transform="translate(${x},${y + (1 - k) * -24})">
      <rect x="${-w / 2 + 6}" y="-58" width="${w}" height="${size + 66}" rx="26" fill="${C.inkDeep}" opacity="0.25"/>
      <rect x="${-w / 2}" y="-64" width="${w}" height="${size + 66}" rx="26" fill="#fff" stroke="${C.line}" stroke-width="2"/>
      ${T(0, size * 0.36 - 8, text, { size, fill: C.ink })}
      <path d="M ${-(w / 2 - 50) * u} ${size * 0.36 + 14} L ${(w / 2 - 50) * u} ${size * 0.36 + 14}" stroke="${C.brass}" stroke-width="6" stroke-linecap="round"/></g>`;
  }

  // "Pause the video": a brass arc that closes over `secs` seconds.
  function pauseCard(t, a, secs, x, y) {
    const k = pop(t, a, 0.5) * (1 - ease.io(prog(t, a + secs + 0.6, 0.4)));
    if (k <= 0.001) return '';
    const fr = clamp((t - a - 0.3) / (secs - 0.3));
    const left = Math.max(0, Math.ceil(secs - 0.3 - (t - a - 0.3)));
    return `<g transform="translate(${x},${y}) scale(${k.toFixed(3)})">
      <rect x="-250" y="-150" width="500" height="300" rx="32" fill="${C.ink}" stroke="${C.brass}" stroke-width="3"/>
      ${ring(-120, 0, 70, fr, { w: 10 })}
      <rect x="-142" y="-28" width="14" height="56" rx="4" fill="#fff"/><rect x="-112" y="-28" width="14" height="56" rx="4" fill="#fff"/>
      ${T(70, -14, 'Pause', { size: 58, fill: '#fff' })}${T(70, 46, 'the video', { size: 42, fill: C.muted, weight: 500 })}
      ${T(70, 110, fr < 1 ? `${left} s` : 'Ready?', { size: 34, fill: C.brass })}</g>`;
  }
  // A big "?" or answer callout.
  return { C, tw, T, pill, tones, timedPill, ring, card, segW, bubble, banner, pauseCard, esc };
})();
