/* Cast rig, the head: one head model turned by an angle, so the face stays the same person from
 * the front, three-quarter, side and back. A point on the head at longitude phi (0 = the middle
 * of the face) is drawn at x = rx * sin(phi + turn) and is visible while cos(phi + turn) > 0. */
/* global window */
(function () {
  'use strict';
  const { f, rad, shade, stroke, smooth, OUT } = window.CastRig;
  let uid = 0;

  function mouth(kind, x, y, w, k, def, open) {
    const d = def.mouthColor || '#5A1E2A',
      o = `stroke="${OUT}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const hw = (w / 2) * Math.max(0.5, k);
    switch (kind) {
      case 'smile':
        return `<path d="M ${f(x - hw)} ${f(y - 2)} Q ${f(x)} ${f(y + w * 0.42)} ${f(x + hw)} ${f(y - 2)}" fill="none" ${o}/>`;
      case 'grin':
        return `<path d="M ${f(x - hw)} ${f(y - 3)} Q ${f(x)} ${f(y + w * 0.62)} ${f(x + hw)} ${f(y - 3)} Z" fill="${d}" ${o}/><path d="M ${f(x - hw * 0.82)} ${f(y)} H ${f(x + hw * 0.82)} L ${f(x + hw * 0.7)} ${f(y + 5)} H ${f(x - hw * 0.7)} Z" fill="#fff"/>`;
      case 'laugh':
        return `<path d="M ${f(x - hw * 1.05)} ${f(y - 4)} Q ${f(x)} ${f(y + w * 0.95)} ${f(x + hw * 1.05)} ${f(y - 4)} Z" fill="${d}" ${o}/><ellipse cx="${f(x)}" cy="${f(y + w * 0.36)}" rx="${f(hw * 0.5)}" ry="${f(w * 0.14)}" fill="#E07A7A"/><path d="M ${f(x - hw * 0.85)} ${f(y - 1)} H ${f(x + hw * 0.85)}" stroke="#fff" stroke-width="5"/>`;
      case 'open':
      case 'A':
        return `<ellipse cx="${f(x)}" cy="${f(y + 3)}" rx="${f(hw * 0.7)}" ry="${f(w * 0.18 + w * 0.2 * (open ?? 1))}" fill="${d}" ${o}/><ellipse cx="${f(x)}" cy="${f(y + 3 + w * 0.17 * (open ?? 1))}" rx="${f(hw * 0.4)}" ry="${f(w * 0.08)}" fill="#E07A7A"/>`;
      case 'E':
        return `<path d="M ${f(x - hw * 0.85)} ${f(y)} Q ${f(x)} ${f(y + w * 0.3)} ${f(x + hw * 0.85)} ${f(y)} Q ${f(x)} ${f(y + w * 0.05)} ${f(x - hw * 0.85)} ${f(y)} Z" fill="${d}" ${o}/>`;
      case 'o':
      case 'O':
        return `<ellipse cx="${f(x)}" cy="${f(y + 3)}" rx="${f(hw * 0.38)}" ry="${f(w * 0.2)}" fill="${d}" ${o}/>`;
      case 'flat':
        return `<path d="M ${f(x - hw * 0.7)} ${f(y + 2)} H ${f(x + hw * 0.7)}" ${o} fill="none"/>`;
      case 'wavy':
        return `<path d="M ${f(x - hw * 0.8)} ${f(y + 3)} q ${f(hw * 0.4)} -7 ${f(hw * 0.8)} 0 q ${f(hw * 0.4)} 7 ${f(hw * 0.8)} 0" fill="none" ${o}/>`;
      case 'grimace':
        return `<rect x="${f(x - hw * 0.9)} " y="${f(y - 5)}" width="${f(hw * 1.8)}" height="14" rx="6" fill="#fff" ${o}/><path d="M ${f(x - hw * 0.9)} ${f(y + 2)} H ${f(x + hw * 0.9)} M ${f(x - hw * 0.3)} ${f(y - 5)} v 14 M ${f(x + hw * 0.3)} ${f(y - 5)} v 14" stroke="${OUT}" stroke-width="2"/>`;
      case 'smirk':
        return `<path d="M ${f(x - hw * 0.7)} ${f(y + 3)} Q ${f(x + hw * 0.2)} ${f(y + 6)} ${f(x + hw * 0.8)} ${f(y - 5)}" fill="none" ${o}/>`;
      case 'M':
      case 'rest':
        return `<path d="M ${f(x - hw * 0.55)} ${f(y + 1)} Q ${f(x)} ${f(y + 5)} ${f(x + hw * 0.55)} ${f(y + 1)}" fill="none" ${o}/>`;
      case 'pant':
        return `<ellipse cx="${f(x)}" cy="${f(y + 4)}" rx="${f(hw * 0.55)}" ry="${f(w * (0.16 + 0.16 * (open ?? 0.5)))}" fill="${d}" ${o}/><ellipse cx="${f(x)}" cy="${f(y + 4 + w * 0.14)}" rx="${f(hw * 0.32)}" ry="${f(w * 0.08)}" fill="#E07A7A"/>`;
      default:
        return '';
    }
  }

  function eye(def, ex, ey, k, face, blink, side) {
    const E = def.eyes,
      rx = E.rx * Math.max(0.35, k),
      id = `cl${uid++}`;
    const kind =
      blink > 0.85 && ['open', 'wide', 'half'].includes(face.eyes || 'open')
        ? 'closed'
        : face.eyes || 'open';
    if (kind === 'happy')
      return `<path d="M ${f(ex - rx)} ${f(ey + 3)} Q ${f(ex)} ${f(ey - E.ry * 1.2)} ${f(ex + rx)} ${f(ey + 3)}" fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>`;
    if (kind === 'closed')
      return `<path d="M ${f(ex - rx)} ${f(ey)} Q ${f(ex)} ${f(ey + E.ry * 0.7)} ${f(ex + rx)} ${f(ey)}" fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round"/>`;
    if (kind === 'squint')
      return `<path d="M ${f(ex - rx)} ${f(ey - 6 * side)} L ${f(ex + rx * 0.7 * side)} ${f(ey)} L ${f(ex - rx)} ${f(ey + 6 * side)}" transform="translate(0,0)" fill="none" stroke="${OUT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
    const wide = kind === 'wide' ? 1.22 : 1;
    const ry = E.ry * wide * (1 - (0.8 * Math.min(blink, 0.85)) / 0.85);
    const [lx, ly] = face.look || [0, 0];
    const px = ex + lx * rx * 0.45,
      py = ey + ly * ry * 0.4,
      ir = E.iris * (kind === 'wide' ? 0.85 : 1);
    const lid = kind === 'half' ? 0.48 : face.lid || 0;
    let s = `<clipPath id="${id}"><ellipse cx="${f(ex)}" cy="${f(ey)}" rx="${f(rx)}" ry="${f(ry)}"/></clipPath>
      <ellipse cx="${f(ex)}" cy="${f(ey)}" rx="${f(rx)}" ry="${f(ry)}" fill="#fff"/>
      <g clip-path="url(#${id})"><circle cx="${f(px)}" cy="${f(py)}" r="${f(ir)}" fill="${E.color}"/><circle cx="${f(px)}" cy="${f(py)}" r="${f(ir * 0.5)}" fill="#120C0A"/>
      <circle cx="${f(px + ir * 0.35)}" cy="${f(py - ir * 0.4)}" r="${f(ir * 0.28)}" fill="#fff"/>`;
    if (lid)
      s += `<rect x="${f(ex - rx - 2)}" y="${f(ey - ry - 2)}" width="${f(rx * 2 + 4)}" height="${f(ry * 2 * lid + 2)}" fill="${def.skin}"/><path d="M ${f(ex - rx)} ${f(ey - ry + ry * 2 * lid)} H ${f(ex + rx)}" stroke="${OUT}" stroke-width="3"/>`;
    return (
      s +
      `</g><ellipse cx="${f(ex)}" cy="${f(ey)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${OUT}" stroke-width="3"/>`
    );
  }

  function hair(def, cx, cy, turn) {
    const H = def.hair,
      rx = def.head.rx,
      ry = def.head.ry,
      th = rad(turn);
    const outer = [],
      inner = [];
    const N = 28;
    for (let i = 0; i <= N; i++) {
      const u = -1 + (2 * i) / N,
        psi = Math.asin(u),
        phi = psi - th;
      const facing = Math.cos(phi),
        back = smooth(100, 150, Math.abs((((phi * 180) / Math.PI + 540) % 360) - 180));
      const q = H.volume * Math.exp(-(((u - 0.3 * Math.sin(th)) / 0.85) ** 2)) * (H.quiff ?? 1);
      outer.push([
        cx + u * (rx + H.puff),
        cy - (ry * 0.86 + H.puff) * Math.pow(1 - u * u, 0.4) - q * Math.pow(1 - u * u, 0.3),
      ]);
      const face = facing > 0 ? smooth(0.1, 0.55, facing) : 0;
      const yl =
        cy -
        ry * H.line * face +
        ry * 0.1 * u * u * face +
        ry * 0.12 * (1 - face) +
        ry * 0.48 * back;
      const edge = smooth(0.86, 1, Math.abs(u)),
        oy = outer[outer.length - 1][1];
      inner.push([cx + u * (rx + 1), Math.min(yl, cy + ry * 0.62) * (1 - edge) + oy * edge]);
    }
    const d = `M ${outer.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ')} L ${inner
      .reverse()
      .map((p) => `${f(p[0])} ${f(p[1])}`)
      .join(' L ')} Z`;
    let s = `<path d="${d}" fill="${H.color}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
    if (H.style === 'curly') {
      for (let i = 1; i < N; i += 2) {
        const p = outer[i];
        s += `<circle cx="${f(p[0])}" cy="${f(p[1] + 3)}" r="${f(rx * 0.2)}" fill="${H.color}" stroke="${OUT}" stroke-width="3"/>`;
      }
      for (let i = 1; i < N; i += 2) {
        const p = outer[i];
        s += `<circle cx="${f(p[0])}" cy="${f(p[1] + 4)}" r="${f(rx * 0.2 - 3)}" fill="${H.color}"/>`;
      }
    } else {
      for (const [i0, dy] of [
        [0.22, 14],
        [0.4, 10],
        [0.58, 12],
        [0.74, 16],
      ]) {
        const a = outer[Math.round(N * i0)],
          b = outer[Math.round(N * (i0 + 0.12))];
        s += `<path d="M ${f(a[0])} ${f(a[1] + dy)} q ${f((b[0] - a[0]) * 0.5)} -10 ${f(b[0] - a[0])} 2" fill="none" stroke="${shade(H.color, 0.28)}" stroke-width="3" stroke-linecap="round"/>`;
      }
    }
    return s;
  }

  // face: an expression; talk: a mouth shape that replaces the expression's mouth.
  function head(def, c, turn, face, blink, talk, open) {
    const { rx, ry } = def.head,
      th = rad(turn),
      [cx, cy] = c;
    const X = (phi) => cx + rx * Math.sin(rad(phi) + th),
      V = (phi) => Math.cos(rad(phi) + th);
    const skin = def.skin,
      back = Math.abs(turn) > 140;
    let s = '';
    for (const p of [-92, 92])
      if (V(p) > -0.45)
        s += `<ellipse cx="${f(X(p) + Math.sign(Math.sin(rad(p) + th)) * 3)}" cy="${f(cy + ry * 0.08)}" rx="${f(rx * 0.17 * Math.max(0.55, Math.abs(Math.sin(rad(p) + th))))}" ry="${f(ry * 0.2)}" fill="${shade(skin, -0.08)}" stroke="${OUT}" stroke-width="3"/>`;
    const id = `hd${uid++}`;
    s += `<clipPath id="${id}"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}"/></clipPath>`;
    s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${skin}"/>`;
    const mw = rx * 0.62,
      mx = X(0),
      my = cy + ry * 0.5;
    if (def.beard && !back) {
      const band = `M ${f(cx - rx - 2)} ${f(cy + ry * 0.36)} Q ${f(mx)} ${f(cy + ry * 0.28)} ${f(cx + rx + 2)} ${f(cy + ry * 0.36)} V ${f(cy + ry + 2)} H ${f(cx - rx - 2)} Z`;
      s += `<g clip-path="url(#${id})" opacity="${def.beard.opacity}"><path d="${band}" fill="${def.beard.color}" fill-rule="evenodd"/></g>`;
      s += `<ellipse cx="${f(mx)}" cy="${f(my - ry * 0.09)}" rx="${f(mw * 0.62 * Math.max(0.5, V(0)))}" ry="${f(ry * 0.06)}" fill="${def.beard.color}" opacity="${def.beard.opacity + 0.15}"/>`;
    }
    s += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="none" stroke="${OUT}" stroke-width="3.5"/>`;
    if (!back) {
      for (const [p, side] of [
        [-30, -1],
        [30, 1],
      ]) {
        if (V(p) < 0.12) continue;
        const ex = X(p),
          ey = cy + ry * 0.02,
          k = V(p);
        s += eye(def, ex, ey, k, face, blink, side);
        const br = (face.brows || {})[side < 0 ? 'L' : 'R'] || [0, 0];
        const len = def.eyes.rx * 1.25 * Math.max(0.45, k),
          by = ey - def.eyes.ry * 1.45 - br[0];
        const tilt = rad(br[1]) * -side,
          dx = Math.cos(tilt) * len,
          dy = Math.sin(tilt) * len;
        s += `<path d="M ${f(ex - dx)} ${f(by - dy)} Q ${f(ex)} ${f(by - 4)} ${f(ex + dx)} ${f(by + dy)}" fill="none" stroke="${def.brows.color}" stroke-width="${def.brows.w}" stroke-linecap="round"/>`;
        if (def.glasses)
          s += `<rect x="${f(ex - def.eyes.rx * 1.55 * Math.max(0.4, k))}" y="${f(ey - def.eyes.ry * 1.2)}" width="${f(def.eyes.rx * 3.1 * Math.max(0.4, k))}" height="${f(def.eyes.ry * 2.3)}" rx="5" fill="none" stroke="${def.glasses.color}" stroke-width="4.5"/>`;
      }
      if (def.glasses && V(-30) > 0.12 && V(30) > 0.12)
        s += stroke(
          [
            [X(-12), cy - 2],
            [X(12), cy - 2],
          ],
          4,
          def.glasses.color,
        );
      const nk = Math.sin(th),
        nx = X(0),
        ny = cy + ry * 0.26,
        sg = Math.sign(nk) || 1;
      if (Math.abs(nk) > 0.85)
        s += `<path d="M ${f(nx - sg * 2)} ${f(ny - ry * 0.24)} L ${f(nx + sg * rx * 0.2 * Math.abs(nk))} ${f(ny + 2)} Q ${f(nx + sg * rx * 0.12)} ${f(ny + 8)} ${f(nx - sg * 3)} ${f(ny + 6)}" fill="${skin}" stroke="${OUT}" stroke-width="3" stroke-linejoin="round"/>`;
      else
        s += `<path d="M ${f(nx + nk * 10)} ${f(ny - ry * 0.18)} Q ${f(nx + nk * 16)} ${f(ny)} ${f(nx + nk * 6)} ${f(ny + 5)} M ${f(nx - 6 + nk * 6)} ${f(ny + 3)} Q ${f(nx + nk * 6)} ${f(ny + 8)} ${f(nx + 6 + nk * 6)} ${f(ny + 3)}" fill="none" stroke="${shade(skin, -0.35)}" stroke-width="3" stroke-linecap="round"/>`;
      if (face.blush || def.blush)
        for (const p of [-48, 48])
          if (V(p) > 0.2)
            s += `<ellipse cx="${f(X(p))}" cy="${f(cy + ry * 0.36)}" rx="${f(rx * 0.14 * V(p))}" ry="${f(ry * 0.07)}" fill="#E07A7A" opacity="0.38"/>`;
      if (V(0) > 0.05) s += mouth(talk || face.mouth || 'smile', mx, my, mw, V(0), def, open);
    }
    s += hair(def, cx, cy, turn);
    if (face.sweat)
      s += `<path d="M ${f(cx + rx * 0.95)} ${f(cy - ry * 0.4)} q 8 12 0 18 q -8 -6 0 -18" fill="#BFE3F7" stroke="#1C6FB7" stroke-width="2"/>`;
    return s;
  }

  window.CastHead = { head };
})();
