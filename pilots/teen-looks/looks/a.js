// Look A, motion graphics: no characters. 120 dots are the object: each test rearranges them
// into d rows; a factor makes a full rectangle, a non-factor leaves red dots over. The pair
// ladder builds on the right; at the stop the two columns meet; the 16 factors line up with arcs.
window.Look = (() => {
  const { steps, factors, pairs, T, C, N, prog, ease, out, mix, f, text, current } = K;
  const AX = 140,
    AY = 230,
    AW = 800,
    AH = 520; // the dot field

  // Dot i in a layout of `rows` rows of `cols` (row-major), leftovers in an extra row.
  function layout(rows) {
    const cols = Math.floor(N / rows),
      left = N - rows * cols,
      allRows = rows + (left ? 1 : 0);
    const gap = Math.min(54, AW / Math.max(cols, 1), AH / allRows);
    const w = gap * (cols - 1),
      h = gap * (allRows - 1);
    const x0 = AX + (AW - w) / 2,
      y0 = AY + (AH - h) / 2;
    const r = Math.max(2.4, Math.min(11, gap * 0.34));
    return Array.from({ length: N }, (_, i) => {
      const inGrid = i < rows * cols;
      const c = inGrid ? i % cols : i - rows * cols,
        rr = inGrid ? Math.floor(i / cols) : rows;
      return { x: x0 + c * gap, y: y0 + rr * gap, r, extra: !inGrid };
    });
  }
  // the opening: a 12 by 10 block, dots grown from the middle
  const start = layout(10);
  const L = {};
  for (const s of steps) L[s.d] = layout(s.d);

  function dots(t) {
    const cur = current(t);
    let from = start,
      to = start,
      k = 1,
      d = null;
    if (cur && cur !== 'stop') {
      d = cur.d;
      const i = steps.indexOf(cur);
      from = i ? L[steps[i - 1].d] : start;
      to = L[d];
      k = ease(prog(t, cur.t, 0.75));
    } else if (cur === 'stop') {
      from = to = L[11];
      d = 11;
    }
    const fade = 1 - prog(t, T.total - 0.2, 0.6);
    if (fade <= 0) return '';
    const grow = out(prog(t, 0.4, 1.6));
    let s = `<g opacity="${fade.toFixed(3)}">`;
    for (let i = 0; i < N; i++) {
      const kk = ease(Math.min(1, Math.max(0, k * 1.25 - (i / N) * 0.25)));
      const x = mix(from[i].x, to[i].x, kk),
        y = mix(from[i].y, to[i].y, kk),
        r = mix(from[i].r, to[i].r, kk);
      const red = to[i].extra && kk > 0.6;
      const g = Math.min(1, Math.max(0, grow * 1.6 - (Math.abs(i - 60) / 60) * 0.6));
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * g)}" fill="${red ? C.red : C.ink}"${red ? '' : ` opacity="0.86"`}/>`;
    }
    s += '</g>';
    // the reading under the field
    if (cur && cur !== 'stop') {
      const a = out(prog(t, cur.t + 0.35, 0.4));
      const lbl = cur.ok
        ? `${cur.d} ${cur.d === 1 ? 'row' : 'rows'} of ${cur.q}`
        : `${cur.d} rows of ${cur.q}, ${cur.r} left over`;
      s += text(AX + AW / 2, AY + AH + 70, lbl, {
        size: 38,
        weight: 500,
        fill: cur.ok ? C.ink : C.red,
        op: a * fade,
      });
    }
    return s;
  }

  // The pair ladder: left numbers in order, partners in a right column, fails as quiet notes.
  const LX = 1290,
    RX = 1420,
    LY = 250,
    STEP = 50;
  function ladder(t) {
    let s = '';
    steps.forEach((st, i) => {
      if (t < st.t) return;
      const y = LY + i * STEP,
        a = out(prog(t, st.t, 0.35)),
        dx = (1 - a) * -40;
      if (st.ok) {
        s += text(LX + dx, y, String(st.d), { size: 42, weight: 600, anchor: 'end', op: a });
        s += text(LX + 40, y - 2, '×', { size: 32, fill: C.ink2, op: a });
        const b = out(prog(t, st.t + 0.35, 0.4));
        s += text(RX + (1 - b) * 60, y, String(st.q), {
          size: 42,
          weight: 600,
          anchor: 'start',
          fill: C.skyDeep,
          op: b,
        });
      } else {
        const q = t > st.t + 2 ? 0.45 : 1;
        s += text(LX + dx, y, String(st.d), {
          size: 34,
          weight: 500,
          anchor: 'end',
          fill: C.red,
          op: a * q,
        });
        s += text(RX - 70, y - 2, `120 ÷ ${st.d} = ${st.q} r ${st.r}`, {
          size: 26,
          fam: 'Inter',
          anchor: 'start',
          fill: C.ink2,
          op: out(prog(t, st.t + 0.5, 0.4)) * q,
        });
      }
    });
    // the stop: 12 would be next, and it is already on the right
    if (t > T.stop) {
      const y12 = LY + steps.length * STEP,
        a = out(prog(t, T.stop + 0.2, 0.4));
      s += text(LX, y12, '12', { size: 42, weight: 600, anchor: 'end', fill: C.brassDeep, op: a });
      const yR = LY + steps.findIndex((x) => x.ok && x.q === K.stopAt) * STEP; // the "10 × 12" row
      const g = out(prog(t, T.stop + 1.3, 0.5));
      s += `<rect x="${RX - 12}" y="${yR - 40}" width="80" height="54" rx="14" fill="none" stroke="${C.brass}" stroke-width="3" opacity="${g.toFixed(3)}"/>`;
      const p = out(prog(t, T.stop + 0.8, 0.8));
      const x0 = LX + 14,
        y0 = y12 - 14,
        x1 = RX - 16,
        y1 = yR - 12;
      const mx = mix(x0, x1, p),
        my = mix(y0, y1, p);
      s += `<path d="M ${x0} ${y0} Q ${f((x0 + x1) / 2)} ${f(y0 + 10)} ${f(mx)} ${f(my)}" fill="none" stroke="${C.brass}" stroke-width="3" opacity="${a.toFixed(3)}"/>`;
      // the two columns meet: arrows down the left and up the right
      const m = out(prog(t, T.met, 0.9));
      if (m > 0) {
        const top = LY - 46,
          bot = LY + (steps.length - 1) * STEP + 8;
        const yd = mix(top, bot, m),
          yu = mix(bot, top, m);
        s += `<path d="M ${LX - 90} ${top} V ${f(yd)}" stroke="${C.brass}" stroke-width="3"/><path d="M ${LX - 99} ${f(yd - 10)} L ${LX - 90} ${f(yd)} L ${LX - 81} ${f(yd - 10)}" fill="none" stroke="${C.brass}" stroke-width="3"/>`;
        s += `<path d="M ${RX + 130} ${bot} V ${f(yu)}" stroke="${C.sky}" stroke-width="3"/><path d="M ${RX + 121} ${f(yu + 10)} L ${RX + 130} ${f(yu)} L ${RX + 139} ${f(yu + 10)}" fill="none" stroke="${C.sky}" stroke-width="3"/>`;
        s += text(LX + 60, y12 + 70, 'Left meets right: stop', {
          size: 34,
          weight: 500,
          fill: C.brassDeep,
          op: out(prog(t, T.met + 0.5, 0.5)),
        });
      }
    }
    return s;
  }

  // The 16 factors in a row with brass arcs joining each pair, and the count.
  function total(t) {
    const a = prog(t, T.total, 0.1);
    if (a <= 0) return '';
    const x0 = 150,
      w = 840,
      y = 720,
      xs = factors.map((_, i) => x0 + (w * i) / (factors.length - 1));
    let s = '';
    factors.forEach((v, i) => {
      const k = out(prog(t, T.total + 0.1 + i * 0.07, 0.45));
      s += text(xs[i], y + (1 - k) * 30, String(v), { size: 29, weight: 600, op: k });
    });
    pairs.forEach(([p, q], j) => {
      const i0 = factors.indexOf(p),
        i1 = factors.indexOf(q),
        k = out(prog(t, T.total + 1.3 + j * 0.12, 0.5));
      const xa = xs[i0],
        xb = xs[i1],
        h = 16 + (xb - xa) * 0.2;
      const len = (xb - xa) * 1.6 + 2 * h;
      s += `<path d="M ${f(xa)} ${y - 34} C ${f(xa)} ${f(y - 34 - h)} ${f(xb)} ${f(y - 34 - h)} ${f(xb)} ${y - 34}" fill="none" stroke="${C.brass}" stroke-width="2.5" stroke-dasharray="${f(len)}" stroke-dashoffset="${f(len * (1 - k))}"/>`;
    });
    const c = out(prog(t, T.total + 0.3, 0.6));
    s += text(x0 + w / 2, 330 - (1 - c) * 20, '16 factors', { size: 96, weight: 600, op: c });
    s += text(x0 + w / 2, 390, '8 pairs, nothing missed', {
      size: 34,
      fam: 'Inter',
      fill: C.ink2,
      op: c,
    });
    return s;
  }

  function intro(t) {
    // "120" large in the middle, which settles into the heading
    const k = ease(prog(t, 0.2, 1.4));
    const big = text(mix(960, 360, k), mix(560, 128, k), '120', {
      size: mix(260, 0.1, k),
      weight: 600,
      op: 1 - k,
    });
    const h = out(prog(t, 1.0, 0.8));
    let s = big;
    s += text(140, 130, 'Factors of 120', { size: 60, weight: 600, anchor: 'start', op: h });
    s += `<rect x="140" y="152" width="${f(260 * h)}" height="3" fill="${C.brass}"/>`;
    // the method in three words, kinetic
    const words = [
      ['Test', T.order],
      ['in order.', T.order + 0.35],
      ['Write', T.partner],
      ['the partner.', T.partner + 0.35],
    ];
    let x = 1130;
    words.forEach(([w, at], i) => {
      const a = out(prog(t, at, 0.4));
      s += text(x, 130 + (1 - a) * 16, w, {
        size: 34,
        weight: 500,
        anchor: 'start',
        fill: i < 2 ? C.ink : C.skyDeep,
        op: a,
      });
      x += w.length * 16.5 + 12;
    });
    // column heads
    const c = out(prog(t, 6.4, 0.6));
    s += text(LX, 196, 'test', { size: 24, fam: 'Inter', anchor: 'end', fill: C.ink2, op: c });
    s += text(RX, 196, 'partner', { size: 24, fam: 'Inter', anchor: 'start', fill: C.ink2, op: c });
    s += `<path d="M 1120 210 H 1800" stroke="${C.line}" stroke-width="2" opacity="${c.toFixed(3)}"/>`;
    return s;
  }

  function draw(t) {
    // a slow push in, then back out for the count
    const z = 1 + 0.025 * prog(t, 0, T.total) - 0.025 * ease(prog(t, T.total, 1.2));
    let s = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    for (let x = 0; x <= 1920; x += 48)
      s += `<path d="M ${x} 0 V 1080" stroke="${C.line}" stroke-width="1" opacity="0.35"/>`;
    s += `<g transform="translate(960 540) scale(${z.toFixed(4)}) translate(-960 -540)">`;
    s += `<path d="M 1060 220 V 840" stroke="${C.line}" stroke-width="2"/>`;
    s += intro(t) + dots(t) + ladder(t) + total(t);
    return s + '</g>';
  }
  return { draw };
})();
