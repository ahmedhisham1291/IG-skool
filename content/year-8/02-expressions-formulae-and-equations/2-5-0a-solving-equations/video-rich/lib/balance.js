// The market balance: a brass beam on a post, two pans on chains, and what sits on them.
// The beam's tilt comes from the real weights on the pans (each item's mass times how present it
// is), with every bag weighing the lesson's answer, so the picture can only level when the
// equation is true. Items: { kind: 'dates' | 'oranges' | 'w', m (kg), p (0..1 present), g (group) }.
window.Balance = (() => {
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  const BRASS = '#C9A35B',
    BRASS_D = '#8A6A24',
    BRASS_L = '#E6C98A';
  const GROUP = ['#3498DB', '#2FB57F', '#9B6BD3'];

  // Item sprites in centimetres, base centre at (0, 0), y up is negative.
  function bag(kind) {
    const net = kind === 'oranges';
    const body = net ? '#F29E4C' : '#C9A270',
      dk = net ? '#D9782A' : '#A57F4E';
    let fill = '';
    if (net) {
      for (const [x, y] of [
        [-4.5, -5],
        [3.5, -5.5],
        [-1, -10],
        [5, -12],
        [-5.5, -13],
        [0.5, -16],
      ])
        fill += `<circle cx="${x}" cy="${y}" r="3.6" fill="#F7A85A" stroke="${OUT}" stroke-width="0.6"/>`;
      fill += `<path d="M -8 -3 L 8 -17 M -8 -10 L 4 -20 M -3 -2 L 8 -10 M 8 -3 L -8 -17 M 8 -10 L -4 -20 M 3 -2 L -8 -10" stroke="#B3561E" stroke-width="0.5" opacity="0.8"/>`;
    } else {
      fill += `<path d="M -6 -18 q 3 -3 6 0 q 3 -3 6 0" fill="#6B2E1E" stroke="${OUT}" stroke-width="0.6"/>`;
      fill += `<path d="M -5 -12 q 2 4 0 9 M 3 -14 q 2 5 1 11" stroke="${dk}" stroke-width="0.8" fill="none"/>`;
    }
    return `<path d="M -8.5 0 Q -10.5 -10 -6.5 -18 L -3.5 -20 L 3.5 -20 L 6.5 -18 Q 10.5 -10 8.5 0 Z" fill="${net ? '#FBE2C4' : body}" stroke="${OUT}" stroke-width="0.9" stroke-linejoin="round"/>
      ${fill}
      <path d="M -3.5 -20 L -5 -23.5 L 0 -21.5 L 5 -23.5 L 3.5 -20" fill="${body}" stroke="${OUT}" stroke-width="0.8" stroke-linejoin="round"/>
      <path d="M -4 -20.2 L 4 -20.2" stroke="#8A3F25" stroke-width="1.4"/>
      <circle cx="0" cy="-9.5" r="5.4" fill="#FFFFFF" stroke="${OUT}" stroke-width="0.8"/>
      <text x="0" y="-7.2" text-anchor="middle" font-family="Jost" font-weight="600" font-size="8" fill="#0F2542">x</text>`;
  }
  const wDims = (m) => ({ w: 15 + m * 0.35, h: 11 + m * 0.3 });
  function weight(m, tint) {
    const { w, h } = wDims(m);
    const fs = Math.min(h * 0.62, 8.2);
    return `<path d="M ${-w / 2} 0 L ${-w / 2 + 1.2} ${-h} L ${w / 2 - 1.2} ${-h} L ${w / 2} 0 Z" fill="${tint || '#4A5568'}" stroke="${OUT}" stroke-width="0.9" stroke-linejoin="round"/>
      <path d="M ${-w / 2 + 1.2} ${-h} L ${w / 2 - 1.2} ${-h}" stroke="#8C97A8" stroke-width="1.2"/>
      <path d="M -3 ${-h} Q -3 ${-h - 4.2} 0 ${-h - 4.2} Q 3 ${-h - 4.2} 3 ${-h}" fill="none" stroke="${OUT}" stroke-width="1.6"/>
      <text x="0" y="${f(-h * 0.5 + fs * 0.1)}" text-anchor="middle" font-family="Jost" font-weight="700" font-size="${f(fs)}" fill="#FFFFFF">${m}</text>
      <text x="0" y="${f(-h * 0.5 + fs * 0.1 + fs * 0.62)}" text-anchor="middle" font-family="Jost" font-weight="600" font-size="${f(fs * 0.46)}" fill="#C9D3E0">kg</text>`;
  }
  const ITEM = 1.32; // sprite scale: a bag is about 23 cm wide
  const width = (it) => ((it.kind === 'w' ? wDims(it.m).w : 17.5) * ITEM) / 100;

  // Place items on a pan: one row if they fit, else a back row and a front row.
  function layout(items) {
    const gap = 0.015,
      W = (list) => list.reduce((a, it) => a + width(it) + gap, -gap);
    // first items go in the front row, later ones behind it (stacked on it), so a load that
    // arrives in order builds up from the front
    const half = Math.ceil(items.length / 2);
    const rows = W(items) <= 0.86 ? [items] : [items.slice(half), items.slice(0, half)];
    const out = [];
    rows.forEach((row, ri) => {
      let x = -W(row) / 2;
      const dz = rows.length === 1 ? 0 : ri === 0 ? 0.12 : -0.1;
      // the back row sits on the front row, and settles onto the pan as the front row leaves
      const front = rows[1] || [];
      const under = front.length ? Math.max(...front.map((u) => u.p ?? 1)) : 0;
      const dy = rows.length === 1 ? 0 : ri === 0 ? 0.17 * under : 0;
      for (const it of row) {
        out.push({ it, dx: x + width(it) / 2, dz, dy });
        x += width(it) + gap;
      }
    });
    return out;
  }

  const massOf = (items, x) =>
    items.reduce((a, it) => a + (it.kind === 'w' ? it.m : x) * (it.p ?? 1), 0);

  // cfg: { x0, z0 (post foot on the table top), left, right, unit (kg of one bag), t,
  //   extra: { L: kg, R: kg } (things like the cat), groups: 0..1 (show group mats), tilt override }
  function draw(C, cfg) {
    const top = 0.8,
      H = 0.98,
      a = 0.82,
      hang = 0.47,
      r = 0.44;
    const px = cfg.x0 ?? 0,
      pz = cfg.z0 ?? 0;
    const mL = massOf(cfg.left, cfg.unit) + (cfg.extra?.L || 0),
      mR = massOf(cfg.right, cfg.unit) + (cfg.extra?.R || 0);
    const diff = mL - mR;
    const th = cfg.tilt ?? 11 * Math.tanh(diff / 5);
    const rad = (th * Math.PI) / 180;
    const piv = [px, top + H, pz];
    const endL = [px - a * Math.cos(rad), top + H - a * Math.sin(rad), pz],
      endR = [px + a * Math.cos(rad), top + H + a * Math.sin(rad), pz];
    let back = '',
      front = '';
    // post and base
    const base = C.box(px - 0.2, pz - 0.14, px + 0.2, pz + 0.14, 0.06, BRASS_D, top, {
      top: BRASS,
    });
    back += base.svg;
    back += C.box(px - 0.035, pz - 0.035, px + 0.035, pz + 0.035, H - 0.04, BRASS, top + 0.06, {
      top: BRASS_L,
      sw: 1.5,
    }).svg;
    // the pans with their chains and loads
    const pans = {};
    const panSvg = (end, items, side) => {
      const cy = end[1] - hang;
      const c = C.P(end[0], cy, end[2]),
        k = C.k(end[0], cy, end[2]);
      const zf = C.P(end[0], cy, end[2] - r),
        zb = C.P(end[0], cy, end[2] + r);
      const rx = r * k,
        ry = Math.max(6, Math.abs(zf.y - zb.y) / 2);
      const hook = C.P(end[0], end[1], end[2]);
      let s = '';
      // back chain first
      s += `<path d="M ${f(hook.x)} ${f(hook.y)} L ${f(c.x)} ${f(c.y - ry)}" stroke="${BRASS_D}" stroke-width="2.5" stroke-dasharray="5 3"/>`;
      // pan bowl: back rim, then load, then front lip
      s += `<ellipse cx="${f(c.x)}" cy="${f(c.y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${BRASS_D}" stroke="${OUT}" stroke-width="2.5"/>`;
      s += `<ellipse cx="${f(c.x)}" cy="${f(c.y + 2)}" rx="${f(rx * 0.9)}" ry="${f(ry * 0.8)}" fill="#B08B45"/>`;
      if (cfg.groups) {
        const lay0 = layout(items);
        for (const { it, dx, dz, dy } of lay0) {
          if (it.g == null || (it.p ?? 1) < 0.5) continue;
          const q = C.P(end[0] + dx, cy + dy, end[2] + dz),
            kk = C.k(end[0] + dx, cy, end[2] + dz);
          s += `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(kk * width(it) * 0.62)}" ry="${f(ry * 0.32)}" fill="${GROUP[it.g]}" opacity="${(0.95 * cfg.groups).toFixed(2)}" stroke="${OUT}" stroke-width="1.5"/>`;
        }
      }
      const lay = layout(items).sort((u, v) => v.dz - u.dz);
      for (const { it, dx, dz, dy } of lay) {
        const p = it.p ?? 1;
        if (p <= 0.01) continue;
        const lift = (1 - p) * 0.45;
        const q = C.P(end[0] + dx, cy + lift + dy + 0.01, end[2] + dz),
          kk = (C.k(end[0] + dx, cy, end[2] + dz) * ITEM) / 100;
        const spr = it.kind === 'w' ? weight(it.m, it.tint) : bag(it.kind);
        s += `<g opacity="${Math.min(1, p * 1.6).toFixed(3)}" transform="translate(${f(q.x)},${f(q.y)}) scale(${kk.toFixed(4)})">${spr}</g>`;
      }
      if (cfg.onPan?.[side]) s += cfg.onPan[side](c, k);
      // front lip of the bowl
      s += `<path d="M ${f(c.x - rx)} ${f(c.y)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(c.x + rx)} ${f(c.y)} L ${f(c.x + rx * 0.86)} ${f(c.y + ry * 0.9)} A ${f(rx * 0.86)} ${f(ry * 0.6)} 0 0 1 ${f(c.x - rx * 0.86)} ${f(c.y + ry * 0.9)} Z" fill="${BRASS}" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>`;
      s += `<path d="M ${f(c.x - rx * 0.7)} ${f(c.y + ry * 0.55)} A ${f(rx * 0.7)} ${f(ry * 0.5)} 0 0 0 ${f(c.x + rx * 0.2)} ${f(c.y + ry * 0.95)}" stroke="${BRASS_L}" stroke-width="3" fill="none"/>`;
      // front chains
      for (const sx of [-1, 1])
        s += `<path d="M ${f(hook.x)} ${f(hook.y)} L ${f(c.x + sx * rx * 0.97)} ${f(c.y)}" stroke="${BRASS_D}" stroke-width="2.5" stroke-dasharray="5 3"/>`;
      s += `<circle cx="${f(hook.x)}" cy="${f(hook.y)}" r="6" fill="${BRASS}" stroke="${OUT}" stroke-width="2"/>`;
      pans[side] = { x: c.x, y: c.y, top: c.y - 0.3 * k, bottom: c.y + ry * 1.3, k, rx };
      return s;
    };
    const pL = panSvg(endL, cfg.left, 'L'),
      pR = panSvg(endR, cfg.right, 'R');
    // the beam
    const e1 = C.P(...endL),
      e2 = C.P(...endR),
      pv = C.P(...piv),
      kb = C.k(...piv);
    const beam = `<path d="M ${f(e1.x)} ${f(e1.y)} L ${f(e2.x)} ${f(e2.y)}" stroke="${OUT}" stroke-width="${f(0.045 * kb + 4)}" stroke-linecap="round"/>
      <path d="M ${f(e1.x)} ${f(e1.y)} L ${f(e2.x)} ${f(e2.y)}" stroke="${BRASS}" stroke-width="${f(0.045 * kb)}" stroke-linecap="round"/>
      <path d="M ${f(e1.x)} ${f(e1.y - 0.012 * kb)} L ${f(e2.x)} ${f(e2.y - 0.012 * kb)}" stroke="${BRASS_L}" stroke-width="${f(0.01 * kb)}" stroke-linecap="round"/>`;
    // the pointer: a needle standing up from the pivot, and a little dial
    const nl = 0.2 * kb;
    const nx = pv.x + Math.sin(rad) * nl,
      ny = pv.y - Math.cos(rad) * nl;
    const level = Math.abs(th) < 0.6;
    const dial = `<path d="M ${f(pv.x - 0.13 * kb)} ${f(pv.y - 0.16 * kb)} A ${f(0.2 * kb)} ${f(0.2 * kb)} 0 0 1 ${f(pv.x + 0.13 * kb)} ${f(pv.y - 0.16 * kb)}" fill="none" stroke="${OUT}" stroke-width="3"/>
      <path d="M ${f(pv.x)} ${f(pv.y - 0.255 * kb)} L ${f(pv.x)} ${f(pv.y - 0.225 * kb)}" stroke="${level ? '#2FB57F' : OUT}" stroke-width="4"/>
      <path d="M ${f(pv.x)} ${f(pv.y)} L ${f(nx)} ${f(ny)}" stroke="${level ? '#0E7A5B' : '#C23B3B'}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="${f(pv.x)}" cy="${f(pv.y)}" r="${f(0.03 * kb)}" fill="${BRASS_L}" stroke="${OUT}" stroke-width="2.5"/>`;
    front =
      pL +
      pR +
      dial +
      beam +
      `<circle cx="${f(pv.x)}" cy="${f(pv.y)}" r="${f(0.022 * kb)}" fill="${BRASS_L}" stroke="${OUT}" stroke-width="2.5"/>`;
    return { z: C.P(px, top, pz).z, svg: back + front, pans, tilt: th, level, mL, mR };
  }
  return { draw, bag, weight, layout, GROUP };
})();
