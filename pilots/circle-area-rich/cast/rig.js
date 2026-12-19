/* Cast rig: one shared skeleton for every character of the lesson videos.
 *
 * Cast.draw(def, pose) returns an SVG string with the character's feet at (0, 0), facing the
 * viewer, `def.height` units tall at scale 1. A character is only data (a def from
 * cast/characters/*.js); poses and expressions are only data (cast/library.js). So every video
 * draws the same person the same way, and a new character is a new def, not new code.
 *
 * pose: { turn: 0 front | 35 three-quarter | 90 side | 180 back (negative: to screen left),
 *   arms: { L, R: { a, b, hand } }, legs: { L, R: { a, b } }   absolute screen angles in degrees,
 *   0 = straight down, positive = toward +x; L is the screen-left limb (the far one in side view)
 *   face: an expression (library.js), mouth: a talking shape that overrides the expression's,
 *   blink: 0..1, bob, lean, crouch, headTilt, props }
 */
/* global window */
(function () {
  'use strict';
  const OUT = '#0A1A30';
  const f = (n) => (Math.round(n * 10) / 10).toString();
  const rad = (d) => (d * Math.PI) / 180;
  const dir = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
  const at = (p, a, len) => {
    const [dx, dy] = dir(a);
    return [p[0] + dx * len, p[1] + dy * len];
  };
  const smooth = (e0, e1, x) => {
    const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };
  const stroke = (pts, w, color, cap = 'round') =>
    `<path d="M ${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ')}" fill="none" stroke="${color}" stroke-width="${f(w)}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
  const outlined = (pts, w, color) => stroke(pts, w + 5, OUT) + stroke(pts, w, color);
  const shade = (hex, k) => {
    // darken (k < 0) or lighten (k > 0) a #rrggbb colour
    const n = parseInt(hex.slice(1), 16),
      c = [n >> 16, (n >> 8) & 255, n & 255];
    return (
      '#' +
      c
        .map((v) =>
          Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    );
  };

  // Body layout from the def's lengths: feet at y = 0.
  function frame(def, pose) {
    const B = def.body;
    const crouch = pose.crouch || 0;
    const hipY = -(B.foot + B.shin + B.thigh) + crouch * B.thigh * 0.55 + (pose.bob || 0);
    const shoulderY = hipY - B.torso * (1 - 0.18 * crouch);
    const headC = [0, shoulderY - B.neck - def.head.ry * 0.88];
    return { hipY, shoulderY, headC };
  }

  // ----- hands ---------------------------------------------------------------------------
  function hand(def, wrist, b, kind, skin, props) {
    const r = def.body.hand;
    const c = at(wrist, b, r * 0.7);
    const fing = (a, len, w = r * 0.55) => outlined([c, at(c, a, len)], w, skin);
    let s = '';
    if (kind === 'point') s += fing(b, r * 2.4);
    if (kind === 'thumb') s += fing(180, r * 1.9, r * 0.62);
    if (kind && kind.startsWith('count')) {
      const n = Number(kind.slice(5));
      for (let i = 0; i < n; i++) s += fing(180 + (i - (n - 1) / 2) * 16, r * 2.1, r * 0.48);
    }
    if (kind === 'open')
      for (let i = 0; i < 4; i++) s += fing(b + (i - 1.5) * 15, r * 1.55, r * 0.5);
    if (kind === 'pen')
      s +=
        stroke([at(c, b + 160, r * 0.6), at(c, b - 20, r * 2.6)], 6, OUT) +
        stroke([at(c, b + 160, r * 0.6), at(c, b - 20, r * 2.6)], 3.5, props.pen || '#C9A35B');
    if (kind === 'pointer') {
      const tip = at(c, b, props.pointer || 150);
      s =
        stroke([c, tip], 9, OUT) +
        stroke([c, tip], 5, '#8A6A24') +
        `<circle cx="${f(tip[0])}" cy="${f(tip[1])}" r="7" fill="#C9A35B" stroke="${OUT}" stroke-width="2.5"/>` +
        s;
    }
    s += `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r)}" fill="${skin}" stroke="${OUT}" stroke-width="2.5"/>`;
    if (
      kind === 'pointer' ||
      kind === 'pen' ||
      kind === 'point' ||
      (kind || '').startsWith('count')
    ) {
      const k = at(c, b + 90, r * 0.6);
      s += `<circle cx="${f(k[0])}" cy="${f(k[1])}" r="${f(r * 0.38)}" fill="${skin}" stroke="${OUT}" stroke-width="2"/>`;
    }
    return s;
  }

  // ----- limbs -----------------------------------------------------------------------------
  function arm(def, sh, a, far, pose) {
    const B = def.body,
      o = def.outfit,
      dk = far ? -0.14 : 0;
    const skin = shade(def.skin, dk),
      top = shade(o.top.color, dk);
    const el = at(sh, a.a, B.upperArm),
      wr = at(el, a.b, B.foreArm);
    let s = outlined([sh, el, wr], B.arm, skin);
    if (o.top.kind === 'hoodie')
      s += outlined([sh, el, at(el, a.b, B.foreArm * 0.9)], B.arm + 6, top);
    else s += outlined([at(sh, a.a, 4), at(sh, a.a, B.upperArm * 0.46)], B.arm + 5, top);
    return s + hand(def, wr, a.b, a.hand || 'fist', skin, pose.props || {});
  }
  function leg(def, hip, l, far, side) {
    const B = def.body,
      o = def.outfit,
      dk = far ? -0.14 : 0;
    const skin = shade(def.skin, dk);
    const kn = at(hip, l.a, B.thigh),
      an = at(kn, l.b, B.shin);
    let s = outlined([hip, kn, an], B.leg, skin);
    s += outlined(
      [at(hip, l.a, -4), at(hip, l.a, B.thigh * 0.72)],
      B.leg + 9,
      shade(o.bottom.color, dk),
    );
    s += outlined([at(an, l.b + 180, B.shin * 0.14), an], B.leg - 1, shade(o.socks, dk));
    const fw = B.foot * 2.6,
      toe = side ? 1 : Math.sign(hip[0] || 1) * 0.35;
    s += `<ellipse cx="${f(an[0] + toe * fw * 0.45)}" cy="${f(an[1] + B.foot * 0.35)}" rx="${f(side ? fw * 0.85 : fw * 0.62)}" ry="${f(B.foot * 0.95)}" fill="${shade(o.shoes.color, dk)}" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M ${f(an[0] + toe * fw * 0.45 - (side ? fw * 0.8 : fw * 0.58))} ${f(an[1] + B.foot * 0.75)} h ${f(side ? fw * 1.6 : fw * 1.16)}" stroke="${o.shoes.sole}" stroke-width="3.5" stroke-linecap="round"/>`;
    return s;
  }

  // ----- torso -----------------------------------------------------------------------------
  function torso(def, F, turn) {
    const B = def.body,
      o = def.outfit,
      w = Math.abs(Math.cos(rad(turn)));
    const sw = B.shoulders * (0.62 + 0.38 * w),
      hw = B.hips * (0.7 + 0.3 * w);
    const y0 = F.shoulderY,
      y1 = F.hipY + 8;
    const top = o.top;
    let s = `<rect x="${f(-B.neckW / 2)}" y="${f(y0 - B.neck - 6)}" width="${f(B.neckW)}" height="${f(B.neck + 14)}" fill="${shade(def.skin, -0.1)}" stroke="${OUT}" stroke-width="3"/>`;
    if (top.kind === 'hoodie' && Math.abs(turn) < 120)
      s += `<path d="M ${f(-sw * 0.36)} ${f(y0 + 2)} q ${f(sw * 0.36)} ${f(-26)} ${f(sw * 0.72)} 0" fill="${shade(top.color, -0.15)}" stroke="${OUT}" stroke-width="3"/>`;
    s += `<path d="M ${f(-sw / 2)} ${f(y0 + 12)} Q ${f(-sw / 2)} ${f(y0)} ${f(-sw / 2 + 14)} ${f(y0)} L ${f(sw / 2 - 14)} ${f(y0)} Q ${f(sw / 2)} ${f(y0)} ${f(sw / 2)} ${f(y0 + 12)} L ${f(hw / 2)} ${f(y1)} L ${f(-hw / 2)} ${f(y1)} Z" fill="${top.color}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
    s += `<path d="M ${f(-hw / 2 - 2)} ${f(y1 - 2)} L ${f(hw / 2 + 2)} ${f(y1 - 2)} L ${f(hw / 2 + 2)} ${f(y1 + 14)} L ${f(-hw / 2 - 2)} ${f(y1 + 14)} Z" fill="${def.outfit.bottom.color}" stroke="${OUT}" stroke-width="3"/>`;
    const front = Math.abs(turn) < 100,
      cx = sw * 0.25 * Math.sin(rad(turn));
    if (front && top.kind === 'tee')
      s += `<path d="M ${f(cx - B.neckW * 0.62)} ${f(y0 + 1)} q ${f(B.neckW * 0.62)} ${f(16)} ${f(B.neckW * 1.24)} 0" fill="${shade(def.skin, -0.1)}" stroke="${OUT}" stroke-width="3"/>`;
    if (front && top.kind === 'hoodie')
      s +=
        stroke(
          [
            [cx, y0 + 8],
            [cx, y1 - 4],
          ],
          3,
          shade(top.color, -0.4),
        ) +
        `<path d="M ${f(cx - hw * 0.3)} ${f(y1 - 30)} h ${f(hw * 0.6)} l 6 26 h ${f(-hw * 0.6 - 12)} Z" fill="none" stroke="${shade(top.color, -0.3)}" stroke-width="3"/>` +
        stroke(
          [
            [cx - 8, y0 + 4],
            [cx - 10, y0 + 26],
          ],
          2.5,
          '#F5F7FA',
        ) +
        stroke(
          [
            [cx + 8, y0 + 4],
            [cx + 10, y0 + 26],
          ],
          2.5,
          '#F5F7FA',
        );
    if (front && top.number)
      s += `<text x="${f(cx)}" y="${f(y0 + (y1 - y0) * 0.62)}" text-anchor="middle" font-family="Jost" font-weight="700" font-size="${f((y1 - y0) * 0.46)}" fill="${top.trim}">${top.number}</text>`;
    return s;
  }

  window.CastRig = {
    frame,
    arm,
    leg,
    torso,
    hand,
    shade,
    stroke,
    outlined,
    f,
    rad,
    at,
    smooth,
    OUT,
  };
})();
