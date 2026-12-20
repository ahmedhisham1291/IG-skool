/* Cast rig, the face: each kid's own face shape, eyes, brows, nose and mouth, from the optional
 * `def.face` settings. A kid without them (Omar) is drawn exactly as before; every expression is
 * the same emotion drawn through the kid's own features.
 *
 * def.face: {
 *   jaw 0..1 squarer jaw, chin 0..1 narrower (pointed) chin, chinLine bool
 *   eyeSpread degrees from the middle (30), eyeY (0.02 head heights below the centre),
 *   eyeShape 'round' | 'almond' | 'droopy' | 'upturned', lashes bool, lidLine bool,
 *   browArch (4), browLen (1), browY (0)
 *   nose { style 'hook' | 'button' | 'round' | 'small' | 'long', w, shade, size }
 *   mouthW (0.62 head widths), mouthY (0.5), lip colour (a soft lower lip on the resting mouth)
 *   ear (1, size), blush (1, size), freckles bool, dimple -1 | 1 (side) }
 */
/* global window */
(function () {
  'use strict';
  const { f, shade, OUT } = window.CastRig;

  // The head outline: an ellipse above the middle, a squarer jaw and narrower chin below it.
  function outline(def, cx, cy) {
    const F = def.face || {},
      { rx, ry } = def.head;
    if (!F.jaw && !F.chin) return null;
    const n = 2 + 2.6 * (F.jaw || 0),
      pts = [];
    for (let i = 0; i < 64; i++) {
      const t = (i / 64) * 2 * Math.PI,
        c = Math.cos(t),
        s = Math.sin(t);
      if (s <= 0) pts.push([cx + rx * c, cy + ry * s]);
      else {
        const x = rx * Math.sign(c) * Math.abs(c) ** (2 / n),
          y = ry * s ** (2 / n);
        pts.push([cx + x * (1 - (F.chin || 0) * 0.42 * s ** 3), cy + y]);
      }
    }
    return `M ${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ')} Z`;
  }

  // An eye's white as SVG geometry: an ellipse (Omar) or a path for the other shapes.
  function eyeGeom(F, ex, ey, rx, ry, side) {
    const shape = F.eyeShape || 'round';
    if (shape === 'round')
      return { tag: 'ellipse', a: `cx="${f(ex)}" cy="${f(ey)}" rx="${f(rx)}" ry="${f(ry)}"` };
    // outer corner raised (upturned, almond) or lowered (droopy); side: -1 left eye, 1 right eye
    const lift = { almond: 0.12, upturned: 0.3, droopy: -0.26 }[shape] * ry,
      ox = ex + side * rx,
      ix = ex - side * rx;
    const top = shape === 'droopy' ? 1.26 : 1.36,
      bot = shape === 'droopy' ? 1.2 : 1.24,
      iy = ey + ry * 0.1;
    const d = `M ${f(ix)} ${f(iy)} C ${f(ex - side * rx * 0.55)} ${f(ey - ry * top - lift * 0.3)} ${f(ex + side * rx * 0.55)} ${f(ey - ry * top - lift * 0.7)} ${f(ox)} ${f(ey - lift)} C ${f(ex + side * rx * 0.6)} ${f(ey + ry * bot)} ${f(ex - side * rx * 0.55)} ${f(ey + ry * bot)} ${f(ix)} ${f(iy)} Z`;
    return { tag: 'path', a: `d="${d}"` };
  }

  // Two small lashes at the outer corner of an open eye, and an upper-lid line.
  function lashes(F, ex, ey, rx, ry, side) {
    let s = '';
    if (F.lidLine)
      s += `<path d="M ${f(ex - rx * 0.9)} ${f(ey - ry * 0.75)} Q ${f(ex)} ${f(ey - ry * 1.28)} ${f(ex + rx * 0.9)} ${f(ey - ry * 0.75)}" fill="none" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`;
    if (F.lashes) {
      const bx = ex + side * rx * 0.74,
        by = ey - ry * 0.7;
      s += `<path d="M ${f(bx)} ${f(by)} l ${f(side * 5)} -5 M ${f(bx + side * 3.5)} ${f(by + 4.5)} l ${f(side * 6)} -3" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    return s;
  }

  // The nose seen from the front or three-quarter (the side view keeps the rig's profile nose).
  function nose(def, nx, ny, nk, ry) {
    const N = (def.face && def.face.nose) || def.nose;
    const c = shade(def.skin, N && N.shade !== undefined ? N.shade : -0.35),
      st = `fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"`;
    const style = (N && N.style) || 'hook',
      w = N && N.w !== undefined ? N.w : 6,
      k = (N && N.size) || 1;
    if (style === 'hook')
      return `<path d="M ${f(nx + nk * 10)} ${f(ny - ry * 0.18)} Q ${f(nx + nk * 16)} ${f(ny)} ${f(nx + nk * 6)} ${f(ny + 5)} M ${f(nx - w + nk * 6)} ${f(ny + 3)} Q ${f(nx + nk * 6)} ${f(ny + 8)} ${f(nx + w + nk * 6)} ${f(ny + 3)}" ${st}/>`;
    if (style === 'long')
      return `<path d="M ${f(nx + nk * 8)} ${f(ny - ry * 0.3 * k)} L ${f(nx + nk * 12 + 2)} ${f(ny + 1)} Q ${f(nx + nk * 10)} ${f(ny + 6)} ${f(nx + nk * 4)} ${f(ny + 5)} M ${f(nx - w + nk * 5)} ${f(ny + 4)} Q ${f(nx - w * 0.4 + nk * 5)} ${f(ny + 7)} ${f(nx + nk * 5)} ${f(ny + 6)}" ${st}/>`;
    if (style === 'button')
      return `<path d="M ${f(nx - w + nk * 6)} ${f(ny + 1)} Q ${f(nx + nk * 6)} ${f(ny + 4 + w * 0.9 * k)} ${f(nx + w + nk * 6)} ${f(ny + 1)}" ${st}/>`;
    if (style === 'round')
      return `<path d="M ${f(nx - w * 0.5 + nk * 6)} ${f(ny - ry * 0.12)} Q ${f(nx - w * 1.25 + nk * 6)} ${f(ny + 7)} ${f(nx + nk * 6)} ${f(ny + 7)} Q ${f(nx + w * 1.25 + nk * 6)} ${f(ny + 7)} ${f(nx + w * 0.5 + nk * 6)} ${f(ny - ry * 0.12)}" ${st}/>`;
    // small
    return `<path d="M ${f(nx + nk * 8)} ${f(ny - ry * 0.08)} Q ${f(nx + nk * 12 + 2)} ${f(ny + 2)} ${f(nx + nk * 5)} ${f(ny + 5)} M ${f(nx - w + nk * 6)} ${f(ny + 4)} Q ${f(nx + nk * 6)} ${f(ny + 7)} ${f(nx + w + nk * 6)} ${f(ny + 4)}" ${st}/>`;
  }

  // Freckles, a dimple, a soft lower lip and a chin line.
  function extras(def, X, V, cy, ry, mx, my, mw, kind) {
    const F = def.face || {};
    let s = '';
    if (F.freckles)
      for (const p of [-46, 46])
        if (V(p) > 0.25)
          for (const [dx, dy] of [
            [-5, -2],
            [2, 2],
            [7, -3],
            [-1, -7],
          ])
            s += `<circle cx="${f(X(p) + dx * V(p))}" cy="${f(cy + ry * 0.28 + dy)}" r="1.7" fill="${shade(def.skin, -0.32)}"/>`;
    if (F.dimple && V(0) > 0.4 && ['smile', 'grin', 'laugh'].includes(kind)) {
      const x = mx + F.dimple * mw * 0.56 * V(0);
      s += `<path d="M ${f(x)} ${f(my - 4)} q ${f(F.dimple * 3)} 3 0 7" fill="none" stroke="${shade(def.skin, -0.3)}" stroke-width="2.5" stroke-linecap="round"/>`;
    }
    if (F.lip && V(0) > 0.4 && (kind === 'smile' || kind === 'rest' || kind === 'M'))
      s += `<path d="M ${f(mx - mw * 0.2)} ${f(my + mw * 0.3)} Q ${f(mx)} ${f(my + mw * 0.42)} ${f(mx + mw * 0.2)} ${f(my + mw * 0.3)}" fill="none" stroke="${F.lip}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`;
    if (F.chinLine && V(0) > 0.4)
      s += `<path d="M ${f(mx - 6)} ${f(cy + ry * 0.86)} Q ${f(mx)} ${f(cy + ry * 0.9)} ${f(mx + 6)} ${f(cy + ry * 0.86)}" fill="none" stroke="${shade(def.skin, -0.25)}" stroke-width="2.5" stroke-linecap="round"/>`;
    return s;
  }

  window.CastFace = { outline, eyeGeom, lashes, nose, extras };
})();
