// The working card: one line per move, with every equals sign in one column. A move ("− 4 on
// both sides") is written in colour under the end of each side, as in an exercise book; the
// check line ends with a tick or a cross. The card grows smoothly as lines are written.
window.Work = (() => {
  const { ease, prog, pop } = K;
  const C = HUD.C;
  const esc = HUD.esc;
  const GAP = 34; // from the equals sign to each side
  const TONE = {
    sky: { fg: '#7CC4F5', bg: '#1C3F66' },
    red: { fg: '#FF8585', bg: '#4A2230' },
    green: { fg: '#6EE7B7', bg: '#123F3A' },
    brass: { fg: '#E6C98A', bg: '#3A3424' },
  };
  const segs = (v, col) => (Array.isArray(v) ? v : [[v, col || C.white]]);
  const segW = (v, size) => segs(v).reduce((a, [s]) => a + HUD.tw(s, size), 0);
  const textSegs = (x, y, v, size, anchor, col) => {
    const sp = segs(v, col)
      .map(([s, c]) => `<tspan fill="${c || col || C.white}">${esc(s)}</tspan>`)
      .join('');
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" font-family="Jost" font-weight="600" font-size="${size}" xml:space="preserve">${sp}</text>`;
  };
  function mark(x, y, ok, k) {
    const col = ok ? '#2FB57F' : '#E5484D';
    const path = ok ? 'M -11 1 L -3 9 L 12 -8' : 'M -9 -9 L 9 9 M 9 -9 L -9 9';
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${k.toFixed(3)})"><circle r="21" fill="${col}"/><path d="${path}" stroke="#fff" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }

  function card(t, o) {
    let inK = ease.out(prog(t, o.a ?? 0, 0.6));
    if (o.out != null) inK *= 1 - ease.io(prog(t, o.out, 0.5));
    if (inK <= 0.001) return '';
    const x = o.x,
      y = o.y,
      w = o.w,
      eq = x + o.eqX;
    let s = HUD.T(x + 36, y + 58, o.title, {
      anchor: 'start',
      fam: 'Inter',
      weight: 500,
      size: 30,
      fill: o.titleCol || C.muted,
    });
    let cy = y + 76,
      lastREnd = eq + GAP;
    for (const r of o.rows) {
      if (t < r.a) continue;
      const grow = ease.out(prog(t, r.a, 0.35));
      const k = pop(t, r.a, 0.45);
      if (r.rule) {
        cy += 22 * grow;
        s += `<path d="M ${x + 36} ${cy.toFixed(1)} H ${x + w - 36}" stroke="#24476F" stroke-width="3" opacity="${grow.toFixed(2)}"/>`;
        cy += 4;
        continue;
      }
      if (r.note) {
        const size = r.size || 34;
        cy += (size + 18) * grow;
        s += `<g opacity="${grow.toFixed(2)}">${HUD.T(r.cx ? x + w / 2 : x + 40, cy, r.note, { anchor: r.cx ? 'middle' : 'start', fam: 'Inter', weight: 500, size, fill: r.colour || C.muted })}</g>`;
        continue;
      }
      if (r.op) {
        const size = 40,
          tone = TONE[r.tone || 'sky'];
        cy += (size + 16) * grow;
        const chip = (xr, txt) => {
          const tw = HUD.tw(txt, size);
          return `<g transform="translate(${xr.toFixed(1)},${(cy - 13).toFixed(1)}) scale(${k.toFixed(3)})"><rect x="${(-tw - 14).toFixed(1)}" y="-28" width="${(tw + 28).toFixed(1)}" height="54" rx="27" fill="${tone.bg}" stroke="${tone.fg}" stroke-width="2.5"/>${HUD.T(-tw / 2, 14, txt, { size, fill: tone.fg })}</g>`;
        };
        if (r.op[0]) s += chip(eq - GAP, r.op[0]);
        if (r.op[1]) s += chip(lastREnd, r.op[1]);
        if (r.label)
          s += `<g opacity="${grow.toFixed(2)}">${HUD.T(x + 32, cy - 4, r.label, { anchor: 'start', fam: 'Inter', weight: 500, size: 25, fill: tone.fg })}</g>`;
        continue;
      }
      const size = r.size || 54;
      cy += (size + 22) * grow;
      const col = r.colour || C.white;
      let row = '';
      if (r.L != null) row += textSegs(-GAP, 0, r.L, size, 'end', col);
      row += `<text x="0" y="0" text-anchor="middle" font-family="Jost" font-weight="600" font-size="${size}" fill="${r.signCol || C.muted}">${r.sign || '='}</text>`;
      row += textSegs(GAP, 0, r.R, size, 'start', col);
      const rw = segW(r.R, size);
      if (r.check != null && t >= (r.markAt ?? r.a + 0.5))
        row += mark(GAP + rw + 36, -size * 0.34, r.check, pop(t, r.markAt ?? r.a + 0.5, 0.4));
      if (r.ring != null && t >= r.ring) {
        const rk = ease.out(prog(t, r.ring, 0.6));
        const lw = HUD.tw(r.ringL || '', size),
          x0 = -GAP - lw - 18,
          wr = (GAP + rw + 18 - x0) * rk;
        row += `<rect x="${x0.toFixed(1)}" y="${(-size * 0.98).toFixed(1)}" width="${wr.toFixed(1)}" height="${(size * 1.32).toFixed(1)}" rx="${(size * 0.66).toFixed(1)}" fill="none" stroke="${C.successInk}" stroke-width="5"/>`;
      }
      if (r.strike != null && t >= r.strike) {
        const sk = ease.out(prog(t, r.strike, 0.5));
        const lw = r.L != null ? segW(r.L, size) : 0;
        row += `<path d="M ${(-GAP - lw - 8).toFixed(1)} ${(-size * 0.32).toFixed(1)} L ${(-GAP - lw - 8 + (lw + rw + 64) * sk).toFixed(1)} ${(-size * 0.32).toFixed(1)}" stroke="${C.dangerInk}" stroke-width="6" stroke-linecap="round"/>`;
      }
      s += `<g transform="translate(${eq},${cy.toFixed(1)}) scale(${k.toFixed(3)})">${row}</g>`;
      if (r.tag)
        s += `<g opacity="${grow.toFixed(2)}">${HUD.T(x + w - 34, cy - 4, r.tag, { anchor: 'end', fam: 'Inter', weight: 500, size: 26, fill: r.tagCol || C.muted })}</g>`;
      lastREnd = eq + GAP + rw;
    }
    const h = o.h || cy - y + 36;
    return `<g opacity="${inK.toFixed(3)}" transform="translate(0,${((1 - inK) * -30).toFixed(1)})">
      <rect x="${x + 6}" y="${y + 10}" width="${w}" height="${h.toFixed(1)}" rx="28" fill="${C.inkDeep}" opacity="0.3"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h.toFixed(1)}" rx="28" fill="${C.ink}" stroke="${o.border || '#1F3A5E'}" stroke-width="${o.border ? 4 : 2}"/>${s}</g>`;
  }
  return { card, TONE };
})();
