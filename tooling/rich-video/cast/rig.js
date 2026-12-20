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
    // sitting: the hips sit at knee height (side view) or a little above it (front view, where
    // the thighs come toward the viewer and are drawn short)
    const sitY = Math.abs(pose.turn || 0) >= 60 ? 2 : B.thigh * 0.36;
    const hipY = pose.sit
      ? -(B.foot + B.shin + sitY) + (pose.bob || 0)
      : -(B.foot + B.shin + B.thigh) + crouch * B.thigh * 0.55 + (pose.bob || 0);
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
    if (kind === 'card' || kind === 'item') s += window.CastProps.inHand(kind, c, b, r, props);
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
    // a.k, a.kb: the upper arm and forearm drawn shorter (foreshortened toward the viewer)
    const UA = B.upperArm * (a.k ?? 1),
      FA = B.foreArm * (a.kb ?? 1);
    const el = at(sh, a.a, UA),
      wr = at(el, a.b, FA);
    let s = outlined([sh, el, wr], B.arm, skin);
    if (o.top.kind === 'hoodie') s += outlined([sh, el, at(el, a.b, FA * 0.9)], B.arm + 6, top);
    else if (o.top.sleeves === 'long')
      s +=
        outlined([sh, el, at(el, a.b, FA * 0.86)], B.arm + 5, top) +
        stroke(
          [at(el, a.b, FA * 0.74), at(el, a.b, FA * 0.86)],
          B.arm + 3,
          shade(top, -0.12),
          'butt',
        );
    else s += outlined([at(sh, a.a, 4), at(sh, a.a, UA * 0.46)], B.arm + 5, top);
    return s + hand(def, wr, a.b, a.hand || 'fist', skin, pose.props || {});
  }
  function leg(def, hip, l, far, side) {
    const B = def.body,
      o = def.outfit,
      dk = far ? -0.14 : 0;
    const skin = shade(o.legs || def.skin, dk),
      kind = o.bottom.kind;
    // l.k, l.kb: the thigh and shin drawn shorter (foreshortened toward the viewer)
    const TH = B.thigh * (l.k ?? 1),
      SH = B.shin * (l.kb ?? 1);
    const kn = at(hip, l.a, TH),
      an = at(kn, l.b, SH);
    let s = outlined([hip, kn, an], B.leg, skin);
    if (kind === 'trousers')
      s +=
        outlined(
          [at(hip, l.a, -4), kn, at(kn, l.b, SH * 0.97)],
          B.leg + 7,
          shade(o.bottom.color, dk),
        ) +
        stroke(
          [at(kn, l.b, SH * 0.82), at(kn, l.b, SH * 0.97)],
          B.leg + 5,
          shade(o.bottom.color, dk - 0.14),
          'butt',
        );
    else if (kind === 'shorts')
      s += outlined(
        [at(hip, l.a, -4), at(hip, l.a, TH * 0.72)],
        B.leg + 9,
        shade(o.bottom.color, dk),
      );
    if ((l.k ?? 1) < 0.6) {
      const kc = kind === 'trousers' ? shade(o.bottom.color, dk) : skin;
      s += `<ellipse cx="${f(kn[0])}" cy="${f(kn[1] - 2)}" rx="${f(B.leg * 0.66 + (kind === 'trousers' ? 3 : 0))}" ry="${f(B.leg * 0.56)}" fill="${kc}" stroke="${OUT}" stroke-width="3"/>`;
    }
    if (o.socks && kind !== 'trousers')
      s += outlined([at(an, l.b + 180, SH * 0.14), an], B.leg - 1, shade(o.socks, dk));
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
    const front = Math.abs(turn) < 100,
      cx = sw * 0.25 * Math.sin(rad(turn));
    if (top.kind === 'dress' || top.kind === 'tunic') {
      if (top.belt)
        s += `<path d="M ${f(-hw / 2 - 1)} ${f(y1 - 14)} L ${f(hw / 2 + 1)} ${f(y1 - 14)} L ${f(hw / 2 + 1)} ${f(y1 - 4)} L ${f(-hw / 2 - 1)} ${f(y1 - 4)} Z" fill="${top.belt}" stroke="${OUT}" stroke-width="2.5"/>`;
    } else
      s += `<path d="M ${f(-hw / 2 - 2)} ${f(y1 - 2)} L ${f(hw / 2 + 2)} ${f(y1 - 2)} L ${f(hw / 2 + 2)} ${f(y1 + 14)} L ${f(-hw / 2 - 2)} ${f(y1 + 14)} Z" fill="${def.outfit.bottom.color}" stroke="${OUT}" stroke-width="3"/>`;
    if (front && (top.kind === 'polo' || top.collar)) s += collar(def, cx, y0, B, top);
    if (front && top.stripe)
      s += `<path d="M ${f(-sw / 2 + 3)} ${f(y0 + (y1 - y0) * 0.36)} L ${f(sw / 2 - 3)} ${f(y0 + (y1 - y0) * 0.36)}" stroke="${top.stripe}" stroke-width="${f((y1 - y0) * 0.1)}"/>`;
    if (front && (top.kind === 'tee' || top.kind === 'dress' || top.kind === 'tunic'))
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

  // A polo collar: two flaps and a short placket with two buttons.
  function collar(def, cx, y0, B, top) {
    const c = top.trim || '#FFFFFF',
      n = B.neckW;
    const flap = (s) =>
      `<path d="M ${f(cx + s * 2)} ${f(y0 + 2)} L ${f(cx + s * n * 0.95)} ${f(y0 - 3)} L ${f(cx + s * n * 0.7)} ${f(y0 + 13)} Z" fill="${c}" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"/>`;
    let s = `<path d="M ${f(cx)} ${f(y0 + 4)} V ${f(y0 + 26)}" stroke="${shade(top.color, -0.3)}" stroke-width="2.5"/>`;
    for (const y of [y0 + 14, y0 + 22])
      s += `<circle cx="${f(cx + 3.5)}" cy="${f(y)}" r="1.8" fill="${c}"/>`;
    return s + flap(-1) + flap(1);
  }

  // A skirt or the lower part of a dress: from the waist over both thighs, wherever the legs are.
  function skirt(def, F, hipL, hipR, legs, turn, pose = {}) {
    const B = def.body,
      o = def.outfit,
      w = Math.abs(Math.cos(rad(turn)));
    const piece = o.top.kind === 'dress' || o.top.kind === 'tunic' ? o.top : o.bottom;
    if (!piece.length) return '';
    const hw = B.hips * (0.7 + 0.3 * w),
      y1 = F.hipY + 8,
      len = B.thigh * piece.length;
    const ends = [
      [hipL, legs.L],
      [hipR, legs.R],
    ].map(([h, l]) => at(h, l.a, len * (l.k ?? 1)));
    const flare = 10 + 8 * w;
    ends.sort((p, q) => p[0] - q[0]);
    const lo = Math.min(ends[0][0], -hw / 2) - flare,
      hi = Math.max(ends[1][0], hw / 2) + flare;
    const yb = Math.max(ends[0][1], ends[1][1], y1 + 8);
    const top = piece === o.top ? y1 - 16 : y1 - 3;
    const sw = (pose.hemSwing || 0) * 7;
    const d = `M ${f(-hw / 2 - 1)} ${f(top)} L ${f(hw / 2 + 1)} ${f(top)} L ${f(hi - sw)} ${f(yb + sw * 0.3)} Q ${f((lo + hi) / 2 - sw)} ${f(yb + 7)} ${f(lo - sw)} ${f(yb - sw * 0.3)} Z`;
    let s = `<path d="${d}" fill="${piece.color}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>`;
    if (piece.pleats)
      for (const k of [-0.5, 0, 0.5])
        s += stroke(
          [
            [k * hw * 0.5, top + 8],
            [k * (hi - lo) * 0.42 + (lo + hi) / 2, yb - 2],
          ],
          2.5,
          shade(piece.color, -0.22),
        );
    return s;
  }

  window.CastRig = {
    skirt,
    collar,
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
