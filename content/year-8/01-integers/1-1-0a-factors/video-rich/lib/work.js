// The maths on screen, in an exam-paper style: a white sheet with hairlines and ink text (the
// pair ladder: k × partner, tested in order, with the misses in grey), the factor strip (the
// factors in order with a thin brass arc joining each pair, the arc being the design's one
// decoration), the team board (players as tokens in equal teams) and the exam question box.
window.Work = (() => {
  const { ease, prog, clamp, pop } = K;
  const { T, tw, esc } = HUD;
  const INK = '#0F2542',
    INK2 = '#4A5D78', // muted ink on white (AA on #FFFFFF)
    LINE = '#DCE2EA',
    BRASS = '#C9A35B',
    BRASS_D = '#8A6A24',
    SKY_D = '#1C6FB7',
    RED_D = '#B23434',
    GREEN_D = '#0E7A5B',
    PAPER = '#FFFFFF';
  const f = (n) => n.toFixed(1);
  const fadeIn = (t, a, d = 0.4) => ease.out(prog(t, a, d));

  // A sheet of paper: white, hairline edge, a soft shadow below.
  function sheet(x, y, w, h, k = 1, o = {}) {
    if (k <= 0) return '';
    return `<g opacity="${k.toFixed(3)}" transform="translate(0,${f((1 - k) * 16)})">
      <rect x="${x + 4}" y="${y + 8}" width="${w}" height="${h}" rx="20" fill="#0A1A30" opacity="0.16"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${o.fill || PAPER}" stroke="${LINE}" stroke-width="2"/></g>`;
  }
  // A heading line on a sheet: small muted label, then the question in ink.
  function head(x, y, label, text, k, o = {}) {
    if (k <= 0) return '';
    return `<g opacity="${k.toFixed(3)}">${label ? T(x, y, label, { anchor: 'start', fam: 'Inter', weight: 500, size: 26, fill: INK2 }) : ''}
      ${T(x, y + (label ? 48 : 0), text, { anchor: 'start', size: o.size || 40, fill: INK })}</g>`;
  }

  // The pair ladder. steps from D (k, ok, p, r, q); times[i] when row i is written. Each found
  // pair is "k × p" (k in ink, p in sky); a miss is "k  ✗  n ÷ k = q r r" in grey.
  function ladder(t, o) {
    const { x, y, n, steps, times } = o;
    const rh = o.rh || 52,
      size = o.size || 38;
    let s = '';
    steps.forEach((st, i) => {
      const a = times[i];
      if (a == null || t < a) return;
      const k = fadeIn(t, a, 0.35);
      const yy = y + i * rh;
      const hl = o.highlight && o.highlight(st, t);
      if (st.ok) {
        const op = o.dim && o.dim(st, t) ? 0.35 : 1;
        s += `<g opacity="${(k * op).toFixed(3)}" transform="translate(${x},${f(yy)})">
          ${T(60, 0, `${st.k}`, { anchor: 'end', size, fill: INK })}${T(88, 0, '×', { size: size * 0.9, fill: INK2, weight: 500 })}${T(114, 0, `${st.p}`, { anchor: 'start', size, fill: SKY_D })}
          ${st.square ? T(230, 0, 'same number: write it once', { anchor: 'start', fam: 'Inter', weight: 500, size: 26, fill: BRASS_D }) : ''}
          ${hl ? `<rect x="-6" y="${-size * 0.95}" width="${o.hlW || 200}" height="${size * 1.3}" rx="14" fill="none" stroke="${hl}" stroke-width="3"/>` : ''}</g>`;
      } else {
        const txt = `${n} ÷ ${st.k} = ${st.q} r ${st.r}`;
        const mk =
          o.missDim != null && t > o.missDim ? 1 - 0.75 * ease.io(prog(t, o.missDim, 0.5)) : 1;
        s += `<g opacity="${(k * mk).toFixed(3)}" transform="translate(${x},${f(yy)})">
          ${T(60, 0, `${st.k}`, { anchor: 'end', size: size * 0.82, fill: INK2, weight: 500 })}
          ${T(88, 0, '✗', { fam: 'Inter', size: size * 0.66, fill: RED_D })}
          ${T(124, 0, txt, { anchor: 'start', fam: 'Inter', weight: 500, size: size * 0.66, fill: INK2 })}</g>`;
      }
    });
    if (o.stop != null && t >= o.stop) {
      const yy = y + steps.length * rh + 6;
      s += `<g opacity="${fadeIn(t, o.stop).toFixed(3)}">${T(x + 4, yy, o.stopText, { anchor: 'start', fam: 'Inter', weight: 600, size: 28, fill: BRASS_D })}</g>`;
    }
    return s;
  }

  // An arc path from xa to xb above the baseline y, drawn to fraction u; returns path and end.
  function arcPts(xa, xb, y, h, u) {
    const N = 40,
      m = Math.max(1, Math.round(N * clamp(u))),
      pts = [];
    for (let i = 0; i <= m; i++) {
      const th = (Math.PI * i) / N;
      pts.push([xa + ((xb - xa) * (1 - Math.cos(th))) / 2, y - Math.sin(th) * h]);
    }
    return pts;
  }
  // The factor strip: numbers in order on a pale band, pairs joined by brass arcs.
  // o: { factors, n, x0, x1, y, a (band in), show(i) -> time, arcs(j) -> time for pair j,
  //      tone(value, t) -> colour override, size }
  function strip(t, o) {
    const k0 = fadeIn(t, o.a, 0.5);
    if (k0 <= 0) return '';
    const size = o.size || 40,
      y = o.y || 918;
    const x0 = o.x0 ?? 120,
      x1 = o.x1 ?? 1800;
    const F = o.factors,
      W = F.map((v) => tw(String(v), size));
    const gap = (x1 - x0 - W.reduce((a, b) => a + b, 0)) / (F.length - 1);
    const xs = [];
    let cx = x0;
    F.forEach((v, i) => {
      xs.push(cx + W[i] / 2);
      cx += W[i] + gap;
    });
    let s = `<g opacity="${k0.toFixed(3)}"><rect x="40" y="${y - (o.bandH || 250)}" width="1840" height="${(o.bandH || 250) + 34}" rx="20" fill="#F5F7FA" opacity="0.96" stroke="${LINE}" stroke-width="2"/>`;
    if (o.label)
      s += T(70, y - (o.bandH || 250) + 32, o.label, {
        anchor: 'start',
        fam: 'Inter',
        weight: 500,
        size: 24,
        fill: INK2,
      });
    s += '</g>';
    // arcs, outermost pair first
    const half = Math.ceil(F.length / 2);
    for (let j = 0; j < half; j++) {
      const ta = o.arcs ? o.arcs(j) : null;
      if (ta == null || t < ta) continue;
      const u = ease.io(prog(t, ta, 0.7));
      const ia = j,
        ib = F.length - 1 - j;
      const xa = xs[ia],
        xb = xs[ib];
      const yb = y - size * 0.95;
      if (ia === ib) {
        // a number paired with itself: one small closed loop above it
        const r = 16 * u;
        s += `<circle cx="${f(xa)}" cy="${f(yb - 22)}" r="${f(Math.max(0.1, r))}" fill="none" stroke="${BRASS}" stroke-width="3"/><circle cx="${f(xa)}" cy="${f(yb - 38)}" r="${f(5 * u)}" fill="${BRASS}"/>`;
        continue;
      }
      const h = Math.min(o.maxH || 92, 20 + (xb - xa) * 0.08);
      const pts = arcPts(xa, xb, yb, h, u);
      const end = pts.at(-1);
      s += `<polyline points="${pts.map(([a, b]) => `${f(a)},${f(b)}`).join(' ')}" fill="none" stroke="${BRASS}" stroke-width="3" stroke-linecap="round"/><circle cx="${f(end[0])}" cy="${f(end[1])}" r="5.5" fill="${BRASS}"/>`;
    }
    F.forEach((v, i) => {
      const ta = o.show(i);
      if (ta == null || t < ta) return;
      const k = fadeIn(t, ta, 0.3);
      const col = (o.tone && o.tone(v, t)) || INK;
      s += `<g opacity="${k.toFixed(3)}">${T(xs[i], y, String(v), { size, fill: col })}</g>`;
    });
    return s;
  }

  // Team board: tokens (players) placed in rows (teams). layout(i) -> [x, y] in the board's
  // own pixels; colours by team. A token is a small bib disc with a hairline.
  const TEAM = [
    '#1C6FB7',
    '#C9A35B',
    '#0E7A5B',
    '#5B6F8C',
    '#7A4E9C',
    '#B5653A',
    '#2E8A9A',
    '#8A6A24',
  ];
  function token(x, y, r, col, o = {}) {
    return `<g transform="translate(${f(x)},${f(y)})"><circle r="${r}" fill="${col}" stroke="${INK}" stroke-width="2.5" opacity="${o.op ?? 1}"/><path d="M ${-r * 0.45} ${-r * 0.2} h ${r * 0.9}" stroke="#FFFFFF" stroke-width="2.5" opacity="${0.8 * (o.op ?? 1)}"/></g>`;
  }
  // Grid positions for `teams` rows of `size`, centred at (cx, cy), spacing sp.
  function grid(teams, size, cx, cy, sp) {
    const out = [];
    for (let r = 0; r < teams; r++)
      for (let c = 0; c < size; c++)
        out.push([cx + (c - (size - 1) / 2) * sp, cy + (r - (teams - 1) / 2) * sp * 1.12, r]);
    return out;
  }
  // Move tokens from layout A to layout B with a small stagger, over d seconds from a.
  function morph(t, A, B, a, d = 1.2) {
    return A.map((p, i) => {
      const u = ease.io(prog(t, a + (i % 12) * 0.02, d));
      const q = B[i];
      const oa = p[3] ?? 1,
        ob = q[3] ?? 1;
      return [
        p[0] + (q[0] - p[0]) * u,
        p[1] + (q[1] - p[1]) * u,
        u < 0.5 ? p[2] : q[2],
        oa + (ob - oa) * u,
        (p[4] ?? 22) + ((q[4] ?? 22) - (p[4] ?? 22)) * u,
      ];
    });
  }

  // The exam question box: number, question, marks in brackets on the right, answer line.
  function examBox(t, o) {
    const k = fadeIn(t, o.a, 0.5);
    if (k <= 0) return '';
    const { x, y, w } = o;
    let s = `<g opacity="${k.toFixed(3)}">`;
    s += T(x, y, o.num, { anchor: 'start', size: 40, fill: INK });
    s += T(x + 56, y, o.q, { anchor: 'start', fam: 'Inter', weight: 500, size: 36, fill: INK });
    s += T(x + w, y + 64, o.marks, {
      anchor: 'end',
      fam: 'Inter',
      weight: 500,
      size: 30,
      fill: INK2,
    });
    s += `<path d="M ${x + 56} ${y + 70} H ${x + w - 90}" stroke="${LINE}" stroke-width="2" stroke-dasharray="3 7"/>`;
    s += '</g>';
    return s;
  }
  return {
    sheet,
    head,
    ladder,
    strip,
    token,
    grid,
    morph,
    examBox,
    TEAM,
    INK,
    INK2,
    LINE,
    BRASS,
    BRASS_D,
    SKY_D,
    RED_D,
    GREEN_D,
    fadeIn,
    esc,
  };
})();
