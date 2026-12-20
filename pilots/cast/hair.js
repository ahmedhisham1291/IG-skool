/* Cast rig, hair and head scarf. One hair model for everyone, shaped by the def's numbers, so a
 * character's hair is the same from every angle and in every video.
 *
 * def.hair: { style, color, volume, puff, line, quiff,
 *   fringe (0..1 a fringe over the forehead), sweep (-1..1 the fringe's slant), part (-1..1 a
 *   parting line), spikes, wave, coversEars,
 *   long: { length, width }            hair down the back, in head heights below the centre
 *   ponytail: { side, length, band }   a high ponytail, side -1 or 1, band = hair-tie colour
 *   braids: { length, band }           two plaits over the shoulders }
 * styles: curly (Omar), coils (short tight curls), short, buzz, spiky, wavy, straight.
 * def.hijab: { color, edge }           a head scarf framing the face; it replaces the hair. */
/* global window */
(function () {
  'use strict';
  const { f, rad, shade, smooth, OUT } = window.CastRig;
  const N = 28;

  // The outline of the hair cap and the hairline, as point lists (unchanged for Omar).
  function cap(def, cx, cy, turn) {
    const H = def.hair,
      rx = def.head.rx,
      ry = def.head.ry,
      th = rad(turn);
    const outer = [],
      inner = [];
    for (let i = 0; i <= N; i++) {
      const u = -1 + (2 * i) / N,
        psi = Math.asin(u),
        phi = psi - th;
      const facing = Math.cos(phi),
        back = smooth(100, 150, Math.abs((((phi * 180) / Math.PI + 540) % 360) - 180));
      const q = H.volume * Math.exp(-(((u - 0.3 * Math.sin(th)) / 0.85) ** 2)) * (H.quiff ?? 1);
      let oy = cy - (ry * 0.86 + H.puff) * Math.pow(1 - u * u, 0.4) - q * Math.pow(1 - u * u, 0.3);
      if (H.spikes && i % 4 === 2 && Math.abs(u) < 0.86) oy -= H.spikes * (1 - u * u * 0.6);
      if (H.wave && Math.abs(u) < 0.95) oy -= H.wave * Math.sin((i * Math.PI) / 2) ** 2;
      outer.push([cx + u * (rx + H.puff), oy]);
      const face = facing > 0 ? smooth(0.1, 0.55, facing) : 0;
      let yl =
        cy -
        ry * H.line * face +
        ry * 0.1 * u * u * face +
        ry * 0.12 * (1 - face) +
        ry * 0.48 * back;
      if (H.fringe) {
        const v = Math.sin(psi - th) * (H.sweep || 0);
        yl +=
          face * ry * (H.fringe * 0.3 + v * 0.14) + face * (i % 4 === 0 ? -1.5 : 0.5) * H.fringe;
      }
      const edge = smooth(0.86, 1, Math.abs(u));
      inner.push([cx + u * (rx + 1), Math.min(yl, cy + ry * 0.62) * (1 - edge) + oy * edge]);
    }
    return { outer, inner };
  }

  function front(def, cx, cy, turn) {
    const H = def.hair,
      rx = def.head.rx;
    const { outer, inner } = cap(def, cx, cy, turn);
    const d = `M ${outer.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ')} L ${inner
      .slice()
      .reverse()
      .map((p) => `${f(p[0])} ${f(p[1])}`)
      .join(' L ')} Z`;
    let s = `<path d="${d}" fill="${H.color}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
    if (H.style === 'curly' || H.style === 'coils' || H.style === 'wavy') {
      const r = { curly: rx * 0.2, coils: rx * 0.13, wavy: rx * 0.25 }[H.style],
        step = { curly: 2, coils: 1, wavy: 3 }[H.style];
      for (let i = 1; i < N; i += step) {
        const p = outer[i];
        s += `<circle cx="${f(p[0])}" cy="${f(p[1] + 3)}" r="${f(r)}" fill="${H.color}" stroke="${OUT}" stroke-width="3"/>`;
      }
      for (let i = 1; i < N; i += step) {
        const p = outer[i];
        s += `<circle cx="${f(p[0])}" cy="${f(p[1] + 4)}" r="${f(r - 3)}" fill="${H.color}"/>`;
      }
    }
    if (H.style !== 'curly' && H.style !== 'coils') {
      // one soft sheen along the top, as light catches the hair (curls have their own texture)
      const a = outer[Math.round(N * 0.26)],
        b = outer[Math.round(N * 0.5)],
        c = outer[Math.round(N * 0.66)];
      const dy = H.style === 'buzz' ? 8 : 11;
      s += `<path d="M ${f(a[0] + 2)} ${f(a[1] + dy + 3)} Q ${f(b[0])} ${f(b[1] + dy - 4)} ${f(c[0])} ${f(c[1] + dy)}" fill="none" stroke="${shade(H.color, H.style === 'buzz' ? 0.2 : 0.3)}" stroke-width="${H.style === 'buzz' ? 4 : 3.5}" stroke-linecap="round" opacity="0.85"/>`;
    }
    if (H.part !== undefined) {
      const i = Math.round(((H.part + 1) / 2) * N),
        th = rad(turn);
      if (Math.cos(Math.asin(Math.max(-1, Math.min(1, H.part))) - th) > 0.2) {
        const a = inner[i],
          b = outer[i];
        s += `<path d="M ${f(a[0])} ${f(a[1] - 2)} Q ${f(a[0] + 2)} ${f((a[1] + b[1]) / 2)} ${f(b[0] + (b[0] - cx) * 0.1)} ${f(b[1] + 6)}" fill="none" stroke="${shade(H.color, 0.32)}" stroke-width="2.5" stroke-linecap="round"/>`;
      }
    }
    if (H.headband) s += window.CastHair.headband(def, cx, cy, turn, outer);
    return s;
  }

  // Hair that hangs behind the head and the shoulders: long hair or a ponytail. Drawn before
  // the body (behind it) from the front and the side, after it from the back.
  function back(def, cx, cy, turn, pose) {
    const H = def.hair || {},
      rx = def.head.rx,
      ry = def.head.ry,
      th = rad(turn);
    let s = '';
    const X = window.CastHair;
    if (H.bun) s += X.bun(def, cx, cy, turn);
    if (H.long && H.style === 'curly') s += X.curls(def, cx, cy, turn, pose);
    else if (H.long) {
      const w = (rx + H.puff) * (H.long.width ?? 1.08) * (0.8 + 0.2 * Math.abs(Math.cos(th))),
        bx = cx - Math.sin(th) * rx * 0.3,
        yb = cy + ry * H.long.length,
        sw = (pose.hairSwing || 0) * 10;
      const d = `M ${f(bx - w * 0.92)} ${f(cy - ry * 0.4)} C ${f(bx - w * 1.08)} ${f(cy + ry * 0.4)} ${f(bx - w * 1.04 + sw)} ${f(yb - ry * 0.5)} ${f(bx - w * 0.92 + sw)} ${f(yb)} Q ${f(bx + sw)} ${f(yb + ry * 0.16)} ${f(bx + w * 0.92 + sw)} ${f(yb)} C ${f(bx + w * 1.04 + sw)} ${f(yb - ry * 0.5)} ${f(bx + w * 1.08)} ${f(cy + ry * 0.4)} ${f(bx + w * 0.92)} ${f(cy - ry * 0.4)} Q ${f(bx)} ${f(cy - ry * 1.3)} ${f(bx - w * 0.92)} ${f(cy - ry * 0.4)} Z`;
      s += `<path d="${d}" fill="${shade(H.color, -0.1)}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
      for (const k of [-0.5, 0.5])
        s += `<path d="M ${f(bx + k * w)} ${f(cy + ry * 0.7)} q ${f(k * 6 + sw * 0.3)} ${f(ry * 0.5)} ${f(k * 2 + sw * 0.6)} ${f(yb - cy - ry * 0.9)}" fill="none" stroke="${shade(H.color, 0.2)}" stroke-width="2.5" stroke-linecap="round"/>`;
    }
    if (H.ponytail) {
      const P = H.ponytail,
        phi = rad(180 - P.side * 42) + th;
      const ax = cx + rx * 0.95 * Math.sin(phi),
        ay = cy - ry * 0.78;
      const out = Math.sin(phi) >= 0 ? 1 : -1,
        sw = (pose.hairSwing || 0) * 18;
      const L = ry * P.length;
      const tip = [ax + out * rx * 0.8 + sw, ay + L];
      const d = `M ${f(ax - 7)} ${f(ay)} C ${f(ax + out * rx * 1.05)} ${f(ay - 18)} ${f(tip[0] + out * 14)} ${f(ay + L * 0.45)} ${f(tip[0])} ${f(tip[1])} C ${f(tip[0] - out * 6)} ${f(ay + L * 0.6)} ${f(ax + out * 4)} ${f(ay + L * 0.25)} ${f(ax + 7)} ${f(ay + 10)} Z`;
      s += `<path d="${d}" fill="${H.color}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
      s += `<path d="M ${f(ax + out * 8)} ${f(ay + 12)} q ${f(out * 14)} ${f(L * 0.3)} ${f(out * rx * 0.4 + sw * 0.7)} ${f(L * 0.62)}" fill="none" stroke="${shade(H.color, 0.25)}" stroke-width="2.5" stroke-linecap="round"/>`;
      s += `<ellipse cx="${f(ax + out * 3)}" cy="${f(ay + 3)}" rx="7" ry="9" transform="rotate(${f(out * 35)} ${f(ax + out * 3)} ${f(ay + 3)})" fill="${P.band}" stroke="${OUT}" stroke-width="3"/>`;
    }
    return s;
  }

  // Two plaits hanging from behind the ears over the shoulders (drawn before the face).
  function braids(def, cx, cy, turn, pose) {
    const B = def.hair.braids,
      rx = def.head.rx,
      ry = def.head.ry,
      th = rad(turn);
    let s = '';
    for (const p of [-82, 82]) {
      const v = Math.cos(rad(p) + th);
      if (v < -0.55) continue;
      const x0 =
          cx +
          rx * 0.92 * Math.sin(rad(p) + th) -
          rx * 0.45 * Math.sin(th) * Math.abs(Math.sin(th)),
        y0 = cy + ry * 0.05;
      const n = Math.round(B.length * 2.6),
        step = (ry * B.length) / n,
        sw = (pose.hairSwing || 0) * 8;
      const c = shade(def.hair.color, v < 0 ? -0.12 : 0);
      for (let i = 0; i < n; i++) {
        const x = x0 + Math.sign(x0 - cx) * i * 1.2 + (sw * i) / n,
          y = y0 + i * step + step * 0.5,
          r = 10.5 - i * 0.5;
        s += `<ellipse cx="${f(x + (i % 2 ? 2 : -2))}" cy="${f(y)}" rx="${f(r)}" ry="${f(step * 0.66)}" transform="rotate(${i % 2 ? 18 : -18} ${f(x)} ${f(y)})" fill="${c}" stroke="${OUT}" stroke-width="3"/>`;
      }
      const ex = x0 + Math.sign(x0 - cx) * n * 1.2 + sw,
        ey = y0 + n * step + step * 0.3;
      s += `<path d="M ${f(ex - 6)} ${f(ey)} L ${f(ex - 8)} ${f(ey + 13)} L ${f(ex)} ${f(ey + 9)} L ${f(ex + 8)} ${f(ey + 13)} L ${f(ex + 6)} ${f(ey)} Z" fill="${c}" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>`;
      s += `<rect x="${f(ex - 8)}" y="${f(ey - 5)}" width="16" height="7" rx="3.5" fill="${B.band}" stroke="${OUT}" stroke-width="2.5"/>`;
    }
    return s;
  }

  // The head scarf: the cloth under the chin and over the shoulders (drawn before the face) and
  // the band that frames the face (drawn after it). Simple folds, no pattern.
  function hijabBack(def, cx, cy, turn) {
    const J = def.hijab,
      rx = def.head.rx,
      ry = def.head.ry,
      th = rad(turn);
    const bx = cx - Math.sin(th) * rx * 0.25,
      w = rx * (1.3 + 0.12 * Math.abs(Math.cos(th)));
    const yb = cy + ry * 1.75;
    const d = `M ${f(bx - rx - 9)} ${f(cy - ry * 0.2)} C ${f(bx - rx - 12)} ${f(cy + ry * 0.7)} ${f(bx - w)} ${f(cy + ry * 1.0)} ${f(bx - w)} ${f(cy + ry * 1.35)} Q ${f(bx - w * 0.6)} ${f(yb)} ${f(bx)} ${f(yb + ry * 0.08)} Q ${f(bx + w * 0.6)} ${f(yb)} ${f(bx + w)} ${f(cy + ry * 1.35)} C ${f(bx + w)} ${f(cy + ry * 1.0)} ${f(bx + rx + 12)} ${f(cy + ry * 0.7)} ${f(bx + rx + 9)} ${f(cy - ry * 0.2)} Z`;
    let s = `<path d="${d}" fill="${J.color}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
    s += `<path d="M ${f(bx - w * 0.55)} ${f(cy + ry * 1.2)} Q ${f(bx - w * 0.2)} ${f(cy + ry * 1.55)} ${f(bx + w * 0.25)} ${f(cy + ry * 1.62)}" fill="none" stroke="${shade(J.color, -0.18)}" stroke-width="3" stroke-linecap="round"/>`;
    if (J.drape) s += window.CastHair.drape(def, cx, cy, turn);
    return s;
  }
  function hijabFront(def, cx, cy, turn) {
    const J = def.hijab,
      rx = def.head.rx,
      ry = def.head.ry,
      th = rad(turn);
    const ox = rx + 10,
      oy = ry + 11,
      v = Math.cos(th);
    const outer = `M ${f(cx - ox)} ${f(cy - 3)} a ${f(ox)} ${f(oy)} 0 1 0 ${f(ox * 2)} 0 a ${f(ox)} ${f(oy)} 0 1 0 ${f(-ox * 2)} 0 Z`;
    let hole = '',
      edge = '';
    if (v > -0.2) {
      const fx = cx + rx * Math.sin(th) * 0.74,
        fw = rx * 0.86 * (0.56 + 0.44 * Math.max(0, v)),
        fy = cy + ry * 0.13,
        fh = ry * 0.93;
      hole = ` M ${f(fx - fw)} ${f(fy)} a ${f(fw)} ${f(fh)} 0 1 0 ${f(fw * 2)} 0 a ${f(fw)} ${f(fh)} 0 1 0 ${f(-fw * 2)} 0 Z`;
      edge = `<ellipse cx="${f(fx)}" cy="${f(fy)}" rx="${f(fw + 3.5)}" ry="${f(fh + 3.5)}" fill="none" stroke="${J.edge || shade(J.color, -0.2)}" stroke-width="4"/>`;
    }
    let s = `<path d="${outer}${hole}" fill="${J.color}" fill-rule="evenodd" stroke="${OUT}" stroke-width="3.5"/>${edge}`;
    if (J.band && v > -0.2) s += window.CastHair.underBand(def, cx, cy, turn);
    // a soft fold over the crown
    s += `<path d="M ${f(cx - rx * 0.5 + rx * Math.sin(th) * 0.3)} ${f(cy - ry * 0.98)} Q ${f(cx + rx * Math.sin(th) * 0.3)} ${f(cy - ry * 1.12)} ${f(cx + rx * 0.55 + rx * Math.sin(th) * 0.3)} ${f(cy - ry * 0.9)}" fill="none" stroke="${shade(J.color, 0.22)}" stroke-width="3" stroke-linecap="round"/>`;
    return s;
  }

  window.CastHair = { front, back, braids, hijabBack, hijabFront };
})();
