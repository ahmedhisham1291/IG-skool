// Look B, broadcast analysis: a dark studio graphic package. A score bug, a live test card, a
// pairs board that fills like a line-up, a search meter from 1 to 12, a replay of each miss,
// wipes between segments and a full-time stats screen. No characters.
window.Look = (() => {
  const { steps, factors, pairs, T, C, N, prog, ease, out, mix, f, text, current, notFactor } = K;
  const BG = '#0A1A30',
    PANEL = '#10284A',
    EDGE = '#24406A',
    DIM = '#8FA3BF',
    WHITE = '#F5F7FA',
    GOOD = '#5DADE2',
    MISS = '#E8735E';
  const panel = (x, y, w, h, o = {}) =>
    `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${o.r ?? 18}" fill="${o.fill || PANEL}" stroke="${o.stroke || EDGE}" stroke-width="1.5" opacity="${(o.op ?? 1).toFixed(3)}"/>`;
  const T2 = (x, y, s, o = {}) => text(x, y, s, { fill: WHITE, ...o });

  // A diagonal brass wipe across the frame, centred on time `at`.
  function wipe(t, at) {
    const u = prog(t, at - 0.45, 0.9);
    if (u <= 0 || u >= 1) return '';
    const x = mix(-700, 2620, ease(u));
    return `<path d="M ${f(x)} 0 h 520 l -260 1080 h -520 Z" fill="${C.brass}"/><path d="M ${f(x + 540)} 0 h 40 l -260 1080 h -40 Z" fill="${WHITE}" opacity="0.6"/>`;
  }

  function bug(t) {
    const found = steps.filter((s) => s.ok && t >= s.t + 0.4).length,
      tested = steps.filter((s) => t >= s.t).length;
    const a = out(prog(t, 0.3, 0.5));
    let s = `<g opacity="${a.toFixed(3)}" transform="translate(0 ${f((1 - a) * -30)})">`;
    s += `<rect x="96" y="48" width="790" height="76" rx="14" fill="${PANEL}" stroke="${EDGE}" stroke-width="1.5"/>`;
    s += `<rect x="96" y="48" width="150" height="76" rx="14" fill="${C.brass}"/>`;
    s += text(171, 103, '120', { size: 46, weight: 700, fill: BG });
    s += T2(270, 82, 'Factor search', { size: 22, fam: 'Inter', anchor: 'start', fill: DIM });
    s += T2(270, 112, 'Test in order, write the partner', {
      size: 22,
      fam: 'Inter',
      anchor: 'start',
    });
    s += `<path d="M 620 60 V 112" stroke="${EDGE}" stroke-width="1.5"/>`;
    s += T2(650, 82, 'pairs', { size: 20, fam: 'Inter', anchor: 'start', fill: DIM });
    s += T2(650, 114, String(found), { size: 34, weight: 600, anchor: 'start', fill: GOOD });
    s += T2(750, 82, 'tests', { size: 20, fam: 'Inter', anchor: 'start', fill: DIM });
    s += T2(750, 114, String(tested), { size: 34, weight: 600, anchor: 'start' });
    return s + '</g>';
  }

  // The live card: the division being tested, its result, and a replay of each miss.
  function live(t) {
    const cur = current(t);
    if (!cur || cur === 'stop') return '';
    const x = 96,
      y = 180,
      w = 1000,
      h = 520;
    let s = panel(x, y, w, h);
    s += `<circle cx="${x + 40}" cy="${y + 44}" r="7" fill="${MISS}" opacity="${(0.55 + 0.45 * Math.sin(t * 5)).toFixed(3)}"/>`;
    s += T2(x + 60, y + 52, 'Live test', { size: 24, fam: 'Inter', anchor: 'start', fill: DIM });
    const a = out(prog(t, cur.t, 0.3));
    s += T2(x + w / 2 - (1 - a) * 60, y + 230, `120 ÷ ${cur.d}`, { size: 120, weight: 600, op: a });
    const r = out(prog(t, cur.t + 0.4, 0.3));
    if (cur.ok) {
      s += T2(x + w / 2, y + 340, `= ${cur.q}`, { size: 72, weight: 600, fill: GOOD, op: r });
      s += `<rect x="${x + w / 2 - 170}" y="${y + 390}" width="340" height="64" rx="32" fill="${GOOD}" opacity="${(r * 0.16).toFixed(3)}" stroke="${GOOD}" stroke-width="1.5" stroke-opacity="${r.toFixed(3)}"/>`;
      s += T2(x + w / 2, y + 434, `pair: ${cur.d} × ${cur.q}`, {
        size: 34,
        weight: 500,
        fill: GOOD,
        op: r,
      });
      return s;
    }
    s += T2(x + w / 2, y + 340, `= ${cur.q} r ${cur.r}`, {
      size: 72,
      weight: 600,
      fill: MISS,
      op: r,
    });
    // replay: 120 as a bar cut into blocks of d; the remainder left over in red
    const i = steps.indexOf(cur),
      D = (steps[i + 1] ? steps[i + 1].t : T.stop) - cur.t;
    const rp = prog(t, cur.t + 0.3 * D, 0.2);
    if (rp > 0) {
      const bx = x + 60,
        by = y + 400,
        bw = w - 120,
        unit = bw / N;
      s += `<rect x="${x + w - 190}" y="${y + 24}" width="150" height="40" rx="8" fill="${C.brass}" opacity="${rp.toFixed(3)}"/>`;
      s += text(x + w - 115, y + 52, 'Replay', { size: 24, weight: 600, fill: BG, op: rp });
      const fill = ease(prog(t, cur.t + 0.33 * D, 0.32 * D));
      const blocks = Math.floor(cur.q * fill + 1e-9);
      for (let i = 0; i < cur.q; i++)
        s += `<rect x="${f(bx + i * cur.d * unit + 1)}" y="${by}" width="${f(cur.d * unit - 2)}" height="34" rx="3" fill="${i < blocks ? GOOD : EDGE}" opacity="${(i < blocks ? 0.85 : 0.5) * rp}"/>`;
      const rr = out(prog(t, cur.t + 0.66 * D, 0.15));
      s += `<rect x="${f(bx + cur.q * cur.d * unit + 1)}" y="${by}" width="${f(cur.r * unit - 2)}" height="34" rx="3" fill="${MISS}" opacity="${rr.toFixed(3)}"/>`;
      s += T2(bx, by + 76, `${cur.q} blocks of ${cur.d}, ${cur.r} left over: not a factor`, {
        size: 28,
        fam: 'Inter',
        anchor: 'start',
        fill: DIM,
        op: rr,
      });
    }
    return s;
  }

  // The pairs board: each hit slides in as a row; misses as thin struck rows.
  const PX = 1160,
    PY = 180,
    PW = 664;
  function board(t) {
    if (t < steps[0].t - 0.4) return '';
    const a = out(prog(t, steps[0].t - 0.4, 0.4));
    let s = `<g opacity="${a.toFixed(3)}">` + panel(PX, PY, PW, 620);
    s += T2(PX + 32, PY + 50, 'Pairs board', {
      size: 24,
      fam: 'Inter',
      anchor: 'start',
      fill: DIM,
    });
    let y = PY + 104;
    const stop = t >= T.stop;
    for (const st of steps) {
      if (t < st.t + 0.35) break;
      const k = out(prog(t, st.t + 0.35, 0.35)),
        dx = (1 - k) * 80;
      if (st.ok) {
        const hit12 = stop && st.q === K.stopAt;
        const g = hit12 ? 0.35 + 0.65 * Math.abs(Math.sin((t - T.stop) * 3.2)) : 0;
        s += `<rect x="${PX + 20 + dx}" y="${y - 34}" width="${PW - 40}" height="46" rx="8" fill="${hit12 ? C.brass : '#16335C'}" opacity="${(k * (hit12 ? 0.25 + 0.35 * g : 1)).toFixed(3)}"/>`;
        s += T2(PX + 150 + dx, y, String(st.d), { size: 34, weight: 600, anchor: 'end', op: k });
        s += T2(PX + 200 + dx, y - 2, '×', { size: 28, fill: DIM, op: k });
        s += T2(PX + 250 + dx, y, String(st.q), {
          size: 34,
          weight: 600,
          anchor: 'start',
          fill: hit12 ? C.brass : GOOD,
          op: k,
        });
        y += 50;
      } else {
        s += T2(PX + 150 + dx, y - 6, String(st.d), {
          size: 24,
          anchor: 'end',
          fill: MISS,
          op: k * 0.8,
        });
        s += T2(PX + 250 + dx, y - 6, `miss, r ${st.r}`, {
          size: 22,
          fam: 'Inter',
          anchor: 'start',
          fill: DIM,
          op: k * 0.8,
        });
        y += 34;
      }
    }
    return s + '</g>';
  }

  // The search meter: 1 to 12, each test lights its tick; at the stop, 12 is already taken.
  function meter(t) {
    if (t < steps[0].t - 0.4) return '';
    const x = 96,
      y = 740,
      w = 1000,
      a = out(prog(t, steps[0].t - 0.4, 0.4));
    let s = `<g opacity="${a.toFixed(3)}">` + panel(x, y, w, 110);
    s += T2(x + 32, y + 40, 'Search', { size: 22, fam: 'Inter', anchor: 'start', fill: DIM });
    const n = K.stopAt,
      x0 = x + 180,
      gw = (w - 230) / n;
    for (let i = 1; i <= n; i++) {
      const st = steps[i - 1],
        on = st && t >= st.t + 0.4,
        cx = x0 + (i - 1) * gw;
      const col = !st ? (t >= T.stop ? C.brass : EDGE) : on ? (st.ok ? GOOD : MISS) : EDGE;
      s += `<rect x="${f(cx)}" y="${y + 58}" width="${f(gw - 8)}" height="12" rx="6" fill="${col}"/>`;
      s += T2(cx + (gw - 8) / 2, y + 44, String(i), {
        size: 22,
        weight: 500,
        fill: on || (!st && t >= T.stop) ? WHITE : DIM,
      });
    }
    return s + '</g>';
  }

  // The stop: the 12 that would be next is already on the board.
  function stop(t) {
    if (t < T.stop || t >= T.total) return '';
    const a = out(prog(t, T.stop + 0.3, 0.4));
    let s = panel(96, 180, 1000, 520, { op: a });
    s += T2(146, 252, 'Next test', { size: 24, fam: 'Inter', anchor: 'start', fill: DIM, op: a });
    s += T2(596, 420, '12', { size: 200, weight: 700, fill: C.brass, op: a });
    const b = out(prog(t, T.stop + 1.3, 0.4));
    s += T2(596, 520, 'already on the board as a partner', { size: 34, fam: 'Inter', op: b });
    const m = out(prog(t, T.met, 0.4));
    s += `<rect x="${f(596 - 260 * m)}" y="590" width="${f(520 * m)}" height="70" rx="35" fill="${C.brass}"/>`;
    s += text(596, 637, 'Left meets right: stop', { size: 34, weight: 600, fill: BG, op: m });
    return s;
  }

  // Full time: the stats screen.
  function stats(t) {
    if (t < T.total) return '';
    let s = `<rect width="1920" height="1080" fill="${BG}"/>`;
    s += T2(960, 170, 'Factors of 120: the stats', {
      size: 56,
      weight: 600,
      op: out(prog(t, T.total, 0.4)),
    });
    const tiles = [
      ['16', 'factors', WHITE],
      ['8', 'pairs', GOOD],
      ['3', 'misses: 7, 9, 11', MISS],
      ['11', 'tests to the stop', C.brass],
    ];
    tiles.forEach(([v, l, c], i) => {
      const k = out(prog(t, T.total + 0.2 + i * 0.15, 0.4)),
        x = 216 + i * 380;
      s += `<g opacity="${k.toFixed(3)}" transform="translate(0 ${f((1 - k) * 30)})">${panel(x, 240, 340, 220)}`;
      s += T2(x + 170, 380, v, { size: 110, weight: 700, fill: c });
      s += T2(x + 170, 430, l, { size: 24, fam: 'Inter', fill: DIM });
      s += '</g>';
    });
    const x0 = 216,
      gw = 1488 / factors.length;
    factors.forEach((v, i) => {
      const k = out(prog(t, T.total + 0.9 + i * 0.06, 0.3));
      s += `<rect x="${f(x0 + i * gw + 4)}" y="540" width="${f(gw - 8)}" height="76" rx="12" fill="#16335C" stroke="${EDGE}" opacity="${k.toFixed(3)}"/>`;
      s += T2(x0 + i * gw + gw / 2, 590, String(v), { size: 32, weight: 600, op: k });
    });
    pairs.forEach(([p, q], j) => {
      const i0 = factors.indexOf(p),
        i1 = factors.indexOf(q),
        k = out(prog(t, T.total + 2 + j * 0.08, 0.4));
      const xa = x0 + i0 * gw + gw / 2,
        xb = x0 + i1 * gw + gw / 2,
        yb = 624 + 14 + j * 22;
      s += `<path d="M ${f(xa)} 624 V ${f(yb)} H ${f(xb)} V 624" fill="none" stroke="${C.brass}" stroke-width="2" opacity="${(k * 0.7).toFixed(3)}"/>`;
    });
    return s;
  }

  function intro(t) {
    if (t >= steps[0].t) return '';
    let s = '';
    const a = out(prog(t, 0.2, 0.6));
    s += T2(960 - (1 - a) * 120, 430, 'Factors of 120', { size: 110, weight: 600, op: a });
    const items = [
      [T.order, '1', 'Test 1, 2, 3 … in order'],
      [T.partner, '2', 'Every hit gives a pair'],
    ];
    items.forEach(([at, n, l], i) => {
      const k = out(prog(t, at, 0.4)),
        y = 560 + i * 90;
      s += `<g opacity="${k.toFixed(3)}" transform="translate(${f((1 - k) * -60)} 0)">`;
      s += `<rect x="560" y="${y - 44}" width="800" height="70" rx="12" fill="${PANEL}" stroke="${EDGE}"/><rect x="560" y="${y - 44}" width="70" height="70" rx="12" fill="${C.brass}"/>`;
      s += text(595, y + 4, n, { size: 34, weight: 700, fill: BG });
      s += T2(660, y + 2, l, { size: 34, fam: 'Inter', anchor: 'start' });
      s += '</g>';
    });
    return s;
  }

  function draw(t) {
    let s = `<rect width="1920" height="1080" fill="${BG}"/>`;
    for (let y = 0; y < 1080; y += 6)
      s += `<path d="M 0 ${y} H 1920" stroke="#FFFFFF" stroke-width="1" opacity="0.012"/>`;
    s += `<radialGradient id="glow" cx="0.3" cy="0.35" r="0.8"><stop offset="0" stop-color="#1C3D66" stop-opacity="0.55"/><stop offset="1" stop-color="${BG}" stop-opacity="0"/></radialGradient><rect width="1920" height="1080" fill="url(#glow)"/>`;
    s += intro(t);
    if (t >= steps[0].t - 0.4) s += bug(t) + live(t) + stop(t) + board(t) + meter(t);
    s += stats(t);
    s += wipe(t, steps[0].t - 0.2) + wipe(t, T.total);
    // a quick flash on the "not a factor" line
    if (t >= notFactor.t0 && t < notFactor.t0 + 0.25)
      s += `<rect x="96" y="180" width="1000" height="520" rx="18" fill="${MISS}" opacity="${(0.12 * (1 - (t - notFactor.t0) / 0.25)).toFixed(3)}"/>`;
    return s;
  }
  return { draw };
})();
