/* The teen head for look C: the same kids (their data in pilots/cast/characters) drawn as 12 to
 * 14 year olds. Native size: half-height NRY 42, so the shared hair and scarf styles fit it.
 * Small almond eyes with an iris and a lid line, a crease, a defined nose, a jaw and a chin,
 * brows that carry the expression, natural mouths. Each kid keeps their own eye shape and
 * colour, nose style, mouth width, brows, freckles and dimple (def.face). */
/* global window */
(function () {
  'use strict';
  const { f, rad, shade, OUT } = window.CastRig;
  const Hair = window.CastHair;
  const NRY = 42,
    NRX = 32.5;
  let uid = 0;

  // brows: [raise, tilt] per side; lid 0 open .. 1 shut; low: lower lid raised; look: gaze.
  const b = (l, lt, r, rt) => ({ L: [l, lt], R: [r, rt] });
  const FACES = {
    listening: { mouth: 'rest', brows: b(1, 0, 1, 0), lid: 0.08 },
    focused: { mouth: 'press', brows: b(-2, -7, -2, -7), lid: 0.22, look: [-0.4, 0.2] },
    unimpressed: { mouth: 'flat', brows: b(0, 0, 6, 2), lid: 0.42, look: [-0.2, 0] },
    amused: { mouth: 'smirk', brows: b(2, 0, 4, 0), lid: 0.18, low: 0.35 },
    determined: { mouth: 'press', brows: b(-3, -12, -3, -12), lid: 0.14, look: [-0.2, 0] },
    surprised: { mouth: 'o', brows: b(8, 0, 8, 0), lid: -0.12 },
    pleased: { mouth: 'smile', brows: b(2, 0, 2, 0), lid: 0.12, low: 0.4 },
    explaining: { mouth: 'A', brows: b(2, 0, 6, -3), lid: 0.06, look: [-0.3, 0] },
    thinking: { mouth: 'side', brows: b(-1, 0, 6, 5), lid: 0.12, look: [0.55, -0.6] },
  };

  function outline(F, rx, ry, sh) {
    const jx = rx * (0.84 + 0.1 * (F.jaw || 0)),
      jy = ry * (0.58 + 0.06 * (F.jaw || 0)),
      cw = rx * (0.36 - 0.14 * (F.chin || 0)),
      s = sh * rx * 0.16;
    const L = (x, y, k = 1) => `${f(x + s * k)} ${f(y)}`;
    return (
      `M ${L(-rx, 0, 0)} C ${L(-rx, -ry * 0.56, 0)} ${L(-rx * 0.56, -ry, 0)} ${L(0, -ry, 0)} ` +
      `C ${L(rx * 0.56, -ry, 0)} ${L(rx, -ry * 0.56, 0)} ${L(rx, 0, 0)} ` +
      `C ${L(rx, ry * 0.3, 0.3)} ${L(jx, jy - ry * 0.1, 0.6)} ${L(jx * 0.9, jy + ry * 0.08, 0.7)} ` +
      `C ${L(jx * 0.62, ry * 0.92, 1)} ${L(cw, ry, 1)} ${L(0, ry, 1)} ` +
      `C ${L(-cw, ry, 1)} ${L(-jx * 0.62, ry * 0.92, 1)} ${L(-jx * 0.9, jy + ry * 0.08, 0.7)} ` +
      `C ${L(-jx, jy - ry * 0.1, 0.6)} ${L(-rx, ry * 0.3, 0.3)} ${L(-rx, 0, 0)} Z`
    );
  }

  function eye(def, ex, ey, k, fc, blink, side) {
    const F = def.face || {},
      E = def.eyes;
    const ew = 5.9 * Math.sqrt(E.rx / 9.5) * Math.max(0.4, k);
    const shape = F.eyeShape || 'almond';
    const tall = { round: 0.6, almond: 0.48, upturned: 0.46, droopy: 0.5 }[shape] || 0.5;
    const lift = { round: 0, almond: 0.6, upturned: 1.4, droopy: -1.3 }[shape] || 0;
    const lid = Math.min(1, Math.max(-0.2, (fc.lid || 0) + blink * (1 - (fc.lid || 0))));
    const eh = ew * tall,
      up = eh * 1.15 * (1 - lid * 1.05),
      low = eh * 0.85 * (1 - (fc.low || 0) * 0.6);
    const ix = ex - side * ew,
      ox = ex + side * ew,
      iy = ey + 0.4,
      oy = ey - lift;
    const top = `M ${f(ix)} ${f(iy)} C ${f(ex - side * ew * 0.5)} ${f(ey - up)} ${f(ex + side * ew * 0.45)} ${f(ey - up - lift * 0.3)} ${f(ox)} ${f(oy)}`;
    const bot = `C ${f(ex + side * ew * 0.5)} ${f(ey + low)} ${f(ex - side * ew * 0.5)} ${f(ey + low)} ${f(ix)} ${f(iy)}`;
    let s = `<path d="M ${f(ex - side * ew * 0.7)} ${f(ey - eh * 1.55)} Q ${f(ex + side * ew * 0.1)} ${f(ey - eh * 2.05 - lift * 0.2)} ${f(ex + side * ew * 0.95)} ${f(oy - eh * 0.9)}" fill="none" stroke="${shade(def.skin, -0.3)}" stroke-width="1.1" stroke-linecap="round" opacity="0.8"/>`;
    if (lid > 0.92)
      return (
        s +
        `<path d="M ${f(ix)} ${f(iy)} Q ${f(ex)} ${f(ey + eh * 0.35)} ${f(ox)} ${f(oy)}" fill="none" stroke="${OUT}" stroke-width="2" stroke-linecap="round"/>`
      );
    const id = `te${uid++}`;
    const [lx, ly] = fc.look || [0, 0];
    const px = ex + lx * ew * 0.45,
      py = ey + ly * eh * 0.35 + 0.2,
      ir = eh * 1.08;
    s += `<clipPath id="${id}"><path d="${top} ${bot} Z"/></clipPath><path d="${top} ${bot} Z" fill="#FBFAF7"/>`;
    s += `<g clip-path="url(#${id})"><circle cx="${f(px)}" cy="${f(py)}" r="${f(ir)}" fill="${E.color}"/><circle cx="${f(px)}" cy="${f(py)}" r="${f(ir * 0.46)}" fill="#120C0A"/><circle cx="${f(px + ir * 0.35)}" cy="${f(py - ir * 0.38)}" r="${f(ir * 0.18)}" fill="#fff" opacity="0.85"/></g>`;
    s += `<path d="${top}" fill="none" stroke="${OUT}" stroke-width="2.1" stroke-linecap="round"/>`;
    if (def.kind === 'girl' && F.lashes)
      s += `<path d="M ${f(ox - side)} ${f(oy - 0.2)} l ${f(side * 2.6)} -1.6" stroke="${OUT}" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<path d="M ${f(ox)} ${f(oy)} ${bot}" fill="none" stroke="${shade(def.skin, -0.35)}" stroke-width="0.9" opacity="0.8"/>`;
    return s;
  }

  function brow(def, ex, by, k, br, side, ew) {
    const F = def.face || {},
      len = ew * 1.15 * (F.browLen ?? 1) * Math.max(0.45, k);
    const y = by - br[0] * 0.55,
      tilt = rad(br[1]) * -side;
    const dx = Math.cos(tilt) * len,
      dy = Math.sin(tilt) * len;
    const w = Math.max(1.8, def.brows.w * 0.42),
      arch = (F.browArch ?? 4) * 0.45;
    const p0 = [ex - dx, y - dy],
      p1 = [ex + dx, y + dy];
    const inner = side < 0 ? p1 : p0,
      outer = side < 0 ? p0 : p1;
    return `<path d="M ${f(inner[0])} ${f(inner[1] + w * 0.5)} Q ${f(ex)} ${f(y - arch + w * 0.4)} ${f(outer[0])} ${f(outer[1] + 0.3)} Q ${f(ex)} ${f(y - arch - w * 0.6)} ${f(inner[0])} ${f(inner[1] - w * 0.5)} Z" fill="${def.brows.color}" stroke="${def.brows.color}" stroke-width="0.6" stroke-linejoin="round"/>`;
  }

  function nose(def, nx, ry, nk, ey) {
    const N = (def.face && def.face.nose) || {};
    const st = N.style || 'hook',
      w = (N.w ?? 6) * 0.62;
    const tip =
      ry * ({ long: 0.44, hook: 0.42, button: 0.36, small: 0.37, round: 0.39 }[st] || 0.4);
    const c = shade(def.skin, -0.32),
      ln = shade(def.skin, -0.5),
      tx = nx + nk * 4;
    const bridge = st === 'button' || st === 'small' ? 0.45 : 0.85;
    let s = `<path d="M ${f(nx + 2.2 + nk)} ${f(ey + 3 + (1 - bridge) * tip * 0.5)} Q ${f(tx + 3.6 + (st === 'hook' ? 1.6 : 0))} ${f(tip * 0.7)} ${f(tx + w * 0.55)} ${f(tip - 1.2)}" fill="none" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`;
    const nw = w * (st === 'round' ? 1.25 : 1);
    s += `<path d="M ${f(tx - nw)} ${f(tip - 0.6)} Q ${f(tx - nw - 0.8)} ${f(tip + 2.6)} ${f(tx - nw * 0.4)} ${f(tip + 2.4)} Q ${f(tx)} ${f(tip + 3.6)} ${f(tx + nw * 0.4)} ${f(tip + 2.4)} Q ${f(tx + nw + 0.8)} ${f(tip + 2.6)} ${f(tx + nw)} ${f(tip - 0.6)}" fill="none" stroke="${ln}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    return s;
  }

  function mouth(kind, x, y, w, k, def) {
    const hw = w * Math.max(0.5, k),
      lip = (def.face && def.face.lip) || shade(def.skin, -0.22),
      dark = '#4A1C24',
      o = `stroke="${OUT}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
    const under = (yy, a = 0.55) =>
      `<path d="M ${f(x - hw * 0.42)} ${f(yy)} Q ${f(x)} ${f(yy + 2.6)} ${f(x + hw * 0.42)} ${f(yy)}" fill="none" stroke="${lip}" stroke-width="2.2" stroke-linecap="round" opacity="${a}"/>`;
    switch (kind) {
      case 'smile':
        return `<path d="M ${f(x - hw)} ${f(y - 1.8)} Q ${f(x)} ${f(y + 3.2)} ${f(x + hw)} ${f(y - 1.8)}" fill="none" ${o}/>${under(y + 4)}`;
      case 'smirk':
        return `<path d="M ${f(x - hw * 0.8)} ${f(y + 0.6)} Q ${f(x + hw * 0.1)} ${f(y + 1.8)} ${f(x + hw * 0.95)} ${f(y - 2.4)}" fill="none" ${o}/>${under(y + 3.4, 0.45)}`;
      case 'flat':
        return `<path d="M ${f(x - hw * 0.8)} ${f(y + 0.4)} Q ${f(x)} ${f(y - 0.4)} ${f(x + hw * 0.8)} ${f(y + 0.8)}" fill="none" ${o}/>${under(y + 3.4, 0.4)}`;
      case 'press':
        return `<path d="M ${f(x - hw * 0.72)} ${f(y)} H ${f(x + hw * 0.72)}" fill="none" ${o}/>${under(y + 2.8, 0.35)}`;
      case 'side':
        return `<path d="M ${f(x - hw * 0.5)} ${f(y + 0.6)} Q ${f(x + hw * 0.3)} ${f(y + 1)} ${f(x + hw * 0.8)} ${f(y - 0.6)}" fill="none" ${o}/>`;
      case 'o':
        return `<ellipse cx="${f(x)}" cy="${f(y + 1)}" rx="${f(hw * 0.28)}" ry="2.6" fill="${dark}" ${o}/>`;
      case 'A':
        return `<path d="M ${f(x - hw * 0.62)} ${f(y - 0.6)} Q ${f(x)} ${f(y - 1.2)} ${f(x + hw * 0.62)} ${f(y - 0.6)} Q ${f(x)} ${f(y + 5.4)} ${f(x - hw * 0.62)} ${f(y - 0.6)} Z" fill="${dark}" ${o}/><path d="M ${f(x - hw * 0.42)} ${f(y - 0.3)} H ${f(x + hw * 0.42)}" stroke="#FBFAF7" stroke-width="1.4"/>`;
      case 'E':
        return `<path d="M ${f(x - hw * 0.72)} ${f(y - 0.4)} Q ${f(x)} ${f(y - 0.8)} ${f(x + hw * 0.72)} ${f(y - 0.4)} Q ${f(x)} ${f(y + 2.6)} ${f(x - hw * 0.72)} ${f(y - 0.4)} Z" fill="${dark}" ${o}/>`;
      default:
        return `<path d="M ${f(x - hw * 0.66)} ${f(y)} Q ${f(x)} ${f(y + 1)} ${f(x + hw * 0.66)} ${f(y)}" fill="none" ${o}/>${under(y + 3.2, 0.5)}`;
    }
  }

  // The head at native size, centred on (0, 0). nd: the kid's data with head { rx, ry } native.
  function head(nd, turn, fc, blink = 0, talk = null) {
    const rx = NRX,
      ry = NRY,
      th = rad(turn),
      F = nd.face || {};
    const X = (phi) => rx * Math.sin(rad(phi) + th),
      V = (phi) => Math.cos(rad(phi) + th);
    const skin = nd.skin;
    const covered = nd.hijab || (nd.hair && nd.hair.coversEars);
    let s = nd.hijab ? Hair.hijabBack(nd, 0, 0, turn) : '';
    for (const p of [-94, 94])
      if (!covered && V(p) > -0.45) {
        const ex = X(p) + Math.sign(Math.sin(rad(p) + th)) * 1.5,
          kk = Math.max(0.5, Math.abs(Math.sin(rad(p) + th)));
        s += `<ellipse cx="${f(ex)}" cy="${f(ry * 0.14)}" rx="${f(4.6 * kk)}" ry="8" fill="${shade(skin, -0.06)}" stroke="${OUT}" stroke-width="1.8"/>`;
      }
    s += `<path d="${outline(F, rx, ry, Math.sin(th))}" fill="${skin}" stroke="${OUT}" stroke-width="2"/>`;
    const es = (F.eyeSpread ?? 30) * 0.9,
      ey = ry * (F.eyeY ?? 0.02) * 0.5;
    const ew = 5.9 * Math.sqrt(nd.eyes.rx / 9.5);
    for (const [p, side] of [
      [-es, -1],
      [es, 1],
    ]) {
      if (V(p) < 0.15) continue;
      const ex = X(p),
        k = V(p);
      s += eye(nd, ex, ey, k, fc, blink, side);
      s += brow(
        nd,
        ex,
        ey - ew * 1.65 + (F.browY ?? 0) * 0.5,
        k,
        (fc.brows || {})[side < 0 ? 'L' : 'R'] || [0, 0],
        side,
        ew,
      );
    }
    const nk = Math.sin(th);
    s += nose(nd, X(0), ry, nk, ey);
    if (F.freckles)
      for (const p of [-44, 44])
        if (V(p) > 0.3)
          for (const [dx, dy] of [
            [-3, -1],
            [1.5, 1.5],
            [4, -1.5],
          ])
            s += `<circle cx="${f(X(p) + dx * V(p))}" cy="${f(ry * 0.3 + dy)}" r="0.9" fill="${shade(skin, -0.3)}"/>`;
    const mk = talk || fc.mouth || 'rest';
    const mw = rx * (F.mouthW ?? 0.6) * 0.58,
      mx = X(0) + nk * 2,
      my = ry * (0.62 + ((F.mouthY ?? 0.52) - 0.52) * 0.4);
    s += mouth(mk, mx, my, mw, V(0), nd);
    if (F.dimple && ['smile', 'smirk'].includes(mk)) {
      const x = mx + F.dimple * mw * 1.15;
      s += `<path d="M ${f(x)} ${f(my - 2.5)} q ${f(F.dimple * 1.6)} 2 0 4.5" fill="none" stroke="${shade(skin, -0.28)}" stroke-width="1.2" stroke-linecap="round"/>`;
    }
    if ((F.jaw || 0) > 0.3)
      s += `<path d="M ${f(mx - 3.5)} ${f(ry * 0.88)} Q ${f(mx)} ${f(ry * 0.92)} ${f(mx + 3.5)} ${f(ry * 0.88)}" fill="none" stroke="${shade(skin, -0.22)}" stroke-width="1.2" stroke-linecap="round"/>`;
    s += nd.hijab ? Hair.hijabFront(nd, 0, 0, turn) : Hair.front(nd, 0, 0, turn);
    return s;
  }

  window.TeenHead = { head, FACES, NRX, NRY };
})();
