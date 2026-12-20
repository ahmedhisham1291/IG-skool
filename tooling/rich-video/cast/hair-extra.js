/* Cast rig, more hair and scarf styles (added with Aya, Talia and Nadeen): a high bun, long
 * curls, a headband, a scarf with an under-band at the forehead, and a scarf end draped over one
 * shoulder. Load after hair.js.
 *
 * def.hair.bun: { size, band }        a high bun on the crown, with a hair tie
 * def.hair.long + style 'curly'       a mass of curls to the shoulders (long.length, long.width)
 * def.hair.headband: colour           a band over the hair, behind the hairline
 * def.hijab.band: colour              a thin under-scarf band showing at the forehead
 * def.hijab.drape: -1 | 1             the scarf's end falls over the left or right shoulder */
/* global window */
(function () {
  'use strict';
  const { f, rad, shade, OUT } = window.CastRig;
  const H0 = window.CastHair;

  function bun(def, cx, cy, turn) {
    const H = def.hair,
      B = H.bun,
      rx = def.head.rx,
      ry = def.head.ry;
    const bx = cx - Math.sin(rad(turn)) * rx * 0.35,
      by = cy - ry - H.puff - rx * 0.32 * B.size,
      r = rx * 0.42 * B.size;
    let s = `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(r)}" fill="${H.color}" stroke="${OUT}" stroke-width="3.5"/>`;
    s += `<path d="M ${f(bx - r * 0.6)} ${f(by - r * 0.1)} Q ${f(bx)} ${f(by - r * 0.85)} ${f(bx + r * 0.55)} ${f(by - r * 0.25)} M ${f(bx - r * 0.35)} ${f(by + r * 0.35)} Q ${f(bx + r * 0.2)} ${f(by - r * 0.1)} ${f(bx + r * 0.55)} ${f(by + r * 0.3)}" fill="none" stroke="${shade(H.color, 0.28)}" stroke-width="2.5" stroke-linecap="round"/>`;
    s += `<rect x="${f(bx - r * 0.75)}" y="${f(by + r * 0.72)}" width="${f(r * 1.5)}" height="9" rx="4.5" fill="${B.band}" stroke="${OUT}" stroke-width="2.5"/>`;
    return s;
  }

  // Shoulder-length curls: overlapping circles in a rounded mass behind the head.
  function curls(def, cx, cy, turn, pose) {
    const H = def.hair,
      rx = def.head.rx,
      ry = def.head.ry,
      th = rad(turn);
    const w = (rx + H.puff) * (H.long.width ?? 1.2) * (0.8 + 0.2 * Math.abs(Math.cos(th))),
      bx = cx - Math.sin(th) * rx * 0.3,
      yb = cy + ry * H.long.length,
      sw = (pose.hairSwing || 0) * 6,
      r = rx * 0.24;
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * (1.05 + (0.9 * i) / 12);
      pts.push([bx + Math.cos(a) * w * 0.95, cy - ry * 0.2 + Math.sin(a) * ry * 0.95]);
    }
    for (let i = 0; i <= 5; i++) {
      const k = i / 5;
      pts.push([bx + w * 0.98 + sw * k, cy - ry * 0.1 + (yb - cy) * k]);
      pts.unshift([bx - w * 0.98 + sw * k, cy - ry * 0.1 + (yb - cy) * k]);
    }
    for (let i = 1; i < 6; i++) pts.push([bx - w + (2 * w * i) / 6 + sw, yb + 2]);
    const dark = shade(H.color, -0.1);
    let s = `<ellipse cx="${f(bx + sw * 0.5)}" cy="${f((cy + yb) / 2 - ry * 0.2)}" rx="${f(w * 0.98)}" ry="${f((yb - cy) / 2 + ry * 0.9)}" fill="${dark}"/>`;
    for (const [x, y] of pts)
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${dark}" stroke="${OUT}" stroke-width="3"/>`;
    for (const [x, y] of pts)
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r - 3.5)}" fill="${dark}"/>`;
    s += `<ellipse cx="${f(bx + sw * 0.5)}" cy="${f((cy + yb) / 2 - ry * 0.2)}" rx="${f(w * 0.9)}" ry="${f((yb - cy) / 2 + ry * 0.8)}" fill="${dark}"/>`;
    return s;
  }

  // A headband following the hair outline a little behind the hairline.
  function headband(def, cx, cy, turn, outer) {
    const H = def.hair,
      n = outer.length - 1,
      ry = def.head.ry;
    const pts = [];
    for (let i = 2; i <= n - 2; i++) {
      const p = outer[i],
        u = (i / n) * 2 - 1;
      pts.push([p[0] - u * 5, p[1] + 12 + ry * 0.22 * (1 - u * u)]);
    }
    const d = `M ${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ')}`;
    return `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${H.headband}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  }

  // The thin band of an under-scarf showing across the forehead, inside the face opening.
  function underBand(def, cx, cy, turn) {
    const J = def.hijab,
      rx = def.head.rx,
      ry = def.head.ry,
      th = rad(turn),
      v = Math.cos(th);
    const fx = cx + rx * Math.sin(th) * 0.74,
      fw = rx * 0.86 * (0.56 + 0.44 * Math.max(0, v)),
      fy = cy + ry * 0.13,
      fh = ry * 0.93;
    const y0 = fy - fh * 0.74;
    return `<path d="M ${f(fx - fw * 0.62)} ${f(y0 + fh * 0.12)} Q ${f(fx)} ${f(y0 - fh * 0.14)} ${f(fx + fw * 0.62)} ${f(y0 + fh * 0.12)} L ${f(fx + fw * 0.74)} ${f(y0 + fh * 0.3)} Q ${f(fx)} ${f(y0 + fh * 0.06)} ${f(fx - fw * 0.74)} ${f(y0 + fh * 0.3)} Z" fill="${J.band}" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>`;
  }

  // The end of the scarf falling over one shoulder, with a fold line.
  function drape(def, cx, cy, turn) {
    const J = def.hijab,
      rx = def.head.rx,
      ry = def.head.ry,
      s0 = J.drape * (Math.cos(rad(turn)) >= 0 ? 1 : -1);
    const x0 = cx + s0 * rx * 0.6,
      y0 = cy + ry * 1.2,
      x1 = cx + s0 * rx * 1.45,
      y1 = cy + ry * 2.55;
    const d = `M ${f(x0)} ${f(y0)} Q ${f(x1 + s0 * 6)} ${f(y0 + ry * 0.2)} ${f(x1)} ${f(y1)} L ${f(x1 - s0 * rx * 0.55)} ${f(y1 - 6)} Q ${f(x0 + s0 * rx * 0.25)} ${f(y0 + ry * 0.7)} ${f(x0 - s0 * rx * 0.2)} ${f(y0 + ry * 0.35)} Z`;
    return `<path d="${d}" fill="${J.color}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/><path d="M ${f(x0 + s0 * rx * 0.2)} ${f(y0 + ry * 0.35)} Q ${f(x1 - s0 * 4)} ${f(y0 + ry * 0.7)} ${f(x1 - s0 * rx * 0.25)} ${f(y1 - 8)}" fill="none" stroke="${shade(J.color, -0.2)}" stroke-width="2.5" stroke-linecap="round"/>`;
  }

  Object.assign(H0, { bun, curls, headband, underBand, drape });
})();
