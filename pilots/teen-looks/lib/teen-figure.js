/* A flat teen figure for look C: head about 1/6.4 of the height, long legs and arms, narrow
 * shoulders, hairline outlines, one shadow side. figure(id, pose) -> SVG, feet at (0, 0),
 * 540 units for a kid of 160 cm. Arms reach hand targets by two-bone IK, so a gesture is a
 * target, and motion is a target that moves. Clothes are the kid's signature colours in teen
 * school wear (hoodie or long tunic, trousers or a long skirt, trainers); no logos. */
/* global window */
(function () {
  'use strict';
  const { f, shade, OUT } = window.CastRig;
  const TH = window.TeenHead;
  const kids = window.Cast.kids;
  // The teen versions: age in this look, height, and clothes in the kid's own colours.
  const TEEN = {
    mohamed: {
      age: 13,
      cm: 157,
      top: { kind: 'hoodie', color: '#17A2A0' },
      bottom: { kind: 'trousers', color: '#4B5563' },
      shoes: { color: '#17A2A0', sole: '#FFFFFF' },
    },
    nadeen: {
      age: 14,
      cm: 163,
      top: { kind: 'hoodie', color: '#3F5BC4' },
      bottom: { kind: 'skirt', color: '#8C99AB', pleats: true },
      shoes: { color: '#2B2B33', sole: '#3F5BC4' },
    },
    hana: {
      age: 12,
      cm: 152,
      top: { kind: 'tunic', color: '#6CC5A0', collar: '#FFFFFF' },
      bottom: { kind: 'trousers', color: '#0F2542' },
      shoes: { color: '#0F2542', sole: '#6CC5A0' },
    },
  };
  const line = (pts, w, color) =>
    `<path d="M ${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L ')}" fill="none" stroke="${color}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const limb = (pts, w, color) => line(pts, w + 3.6, OUT) + line(pts, w, color);

  // Two-bone IK in the picture plane; bend: +1 elbow to the right of the line, -1 to the left.
  function ik(S, W, l1, l2, bend) {
    let dx = W[0] - S[0],
      dy = W[1] - S[1],
      d = Math.hypot(dx, dy);
    const dmax = (l1 + l2) * 0.995;
    if (d > dmax) {
      dx *= dmax / d;
      dy *= dmax / d;
      d = dmax;
    }
    const a = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
    const base = Math.atan2(dy, dx) + bend * a;
    const E = [S[0] + Math.cos(base) * l1, S[1] + Math.sin(base) * l1];
    return { E, W: [S[0] + dx, S[1] + dy] };
  }

  function hand(W, E, kind, skin, r) {
    const ang = Math.atan2(W[1] - E[1], W[0] - E[0]);
    const c = [W[0] + Math.cos(ang) * r * 0.7, W[1] + Math.sin(ang) * r * 0.7];
    const deg = (ang * 180) / Math.PI - 90;
    let s = '';
    if (kind === 'point') {
      const tip = [c[0] + Math.cos(ang) * r * 2.3, c[1] + Math.sin(ang) * r * 2.3];
      s += limb([c, tip], r * 0.5, skin);
    }
    if (kind === 'open')
      for (const o of [-0.45, -0.15, 0.15, 0.42]) {
        const a2 = ang + o * 0.5;
        s += limb(
          [c, [c[0] + Math.cos(a2) * r * 1.6, c[1] + Math.sin(a2) * r * 1.6]],
          r * 0.42,
          skin,
        );
      }
    if (kind === 'pen') {
      const p0 = [c[0] - Math.cos(ang) * r * 0.3, c[1] - Math.sin(ang) * r * 0.3];
      const p1 = [c[0] + Math.cos(ang - 0.5) * r * 2.6, c[1] + Math.sin(ang - 0.5) * r * 2.6];
      s += line([p0, p1], 6, OUT) + line([p0, p1], 3.6, '#1C3D66');
    }
    s += `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(r * 0.82)}" ry="${f(r)}" transform="rotate(${f(deg)} ${f(c[0])} ${f(c[1])})" fill="${skin}" stroke="${OUT}" stroke-width="1.8"/>`;
    return s;
  }

  // pose: { face, blink, talk, turn (head), tilt, nod, shift, hands: { L, R: [x, y, kind] } }
  function figure(id, pose = {}) {
    const kid = kids[id],
      T = TEEN[id],
      girl = kid.kind === 'girl';
    const H = (540 * T.cm) / 160,
      k = H / 540;
    const top = T.top,
      bot = T.bottom,
      skin = kid.skin;
    const shY = -440 * k,
      hipY = -270 * k,
      sw = (girl ? 58 : 66) * k,
      ww = (girl ? 42 : 48) * k,
      hw = (girl ? 54 : 50) * k;
    const shift = pose.shift || 0;
    const ua = 92 * k,
      fa = 82 * k,
      r = 14 * k,
      armW = 30 * k;
    const S = {
      L: [-sw + 15 * k + shift * 0.3, shY + 18 * k],
      R: [sw - 15 * k + shift * 0.3, shY + 18 * k],
    };
    const rest = {
      L: [-sw - 4 * k, hipY + 22 * k, 'fist'],
      R: [sw + 4 * k, hipY + 22 * k, 'fist'],
    };
    const hands = { ...rest, ...(pose.hands || {}) };
    let s = '';
    // legs and trainers (weight on one leg: the hips shift, the feet stay)
    const legW = 30 * k,
      ank = -16 * k;
    for (const side of [-1, 1]) {
      const hp = [side * 22 * k + shift, hipY],
        ft = [side * 26 * k, ank],
        kn = [(hp[0] + ft[0]) / 2 + shift * 0.15, (hipY + ank) / 2];
      const col = bot.kind === 'trousers' ? bot.color : shade(bot.color, -0.35);
      s += limb([hp, kn, ft], legW, shade(col, side > 0 ? -0.08 : 0));
      s += `<path d="M ${f(ft[0] - 20 * k + side * 4 * k)} ${f(ank + 2 * k)} q ${f(2 * k)} ${f(-16 * k)} ${f(22 * k)} ${f(-14 * k)} q ${f(18 * k)} ${f(2 * k)} ${f(20 * k)} ${f(14 * k)} v ${f(8 * k)} h ${f(-42 * k)} Z" fill="${T.shoes.color}" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>`;
      s += `<path d="M ${f(ft[0] - 20 * k + side * 4 * k)} ${f(ank + 8 * k)} h ${f(42 * k)}" stroke="${T.shoes.sole}" stroke-width="${f(5 * k)}"/>`;
    }
    // a long skirt or a tunic hem over the legs
    if (bot.kind === 'skirt') {
      const d = `M ${f(-ww + shift)} ${f(hipY - 30 * k)} L ${f(ww + shift)} ${f(hipY - 30 * k)} L ${f(hw * 1.5)} ${f(ank - 26 * k)} Q 0 ${f(ank - 18 * k)} ${f(-hw * 1.5)} ${f(ank - 26 * k)} Z`;
      s += `<path d="${d}" fill="${bot.color}" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>`;
      if (bot.pleats)
        for (const p of [-0.55, -0.18, 0.18, 0.55])
          s += `<path d="M ${f(p * ww + shift)} ${f(hipY - 10 * k)} L ${f(p * hw * 1.4)} ${f(ank - 26 * k)}" stroke="${shade(bot.color, -0.18)}" stroke-width="1.4"/>`;
    } else
      s += `<path d="M ${f(-hw + shift)} ${f(hipY - 30 * k)} H ${f(hw + shift)} L ${f(hw * 0.7 + shift)} ${f(hipY + 30 * k)} H ${f(-hw * 0.7 + shift)} Z" fill="${bot.color}" stroke="${OUT}" stroke-width="1.8"/>`;
    // neck, with the shadow under the jaw
    const nw = 13 * k,
      chin = shY - 22 * k;
    s += `<path d="M ${f(-nw)} ${f(chin)} V ${f(shY + 8 * k)} H ${f(nw)} V ${f(chin)} Z" fill="${skin}" stroke="${OUT}" stroke-width="1.8"/><path d="M ${f(-nw)} ${f(chin + 2)} Q 0 ${f(chin + 14 * k)} ${f(nw)} ${f(chin + 2)} V ${f(chin)} H ${f(-nw)} Z" fill="${shade(skin, -0.18)}"/>`;
    // torso: sloped shoulders, a waist, the top's hem
    const hem = top.kind === 'tunic' ? hipY + 110 * k : hipY + 14 * k;
    const hemW = top.kind === 'tunic' ? hw * 1.3 : hw + 4 * k;
    const tor = `M ${f(-nw - 4 * k)} ${f(shY - 4 * k)} Q ${f(-sw + 6 * k)} ${f(shY - 2 * k)} ${f(-sw)} ${f(shY + 22 * k)} L ${f(-ww + shift)} ${f(hipY - 40 * k)} L ${f(-hemW + shift)} ${f(hem)} L ${f(hemW + shift)} ${f(hem)} L ${f(ww + shift)} ${f(hipY - 40 * k)} L ${f(sw)} ${f(shY + 22 * k)} Q ${f(sw - 6 * k)} ${f(shY - 2 * k)} ${f(nw + 4 * k)} ${f(shY - 4 * k)} Z`;
    s += `<path d="${tor}" fill="${top.color}" stroke="${OUT}" stroke-width="1.8" stroke-linejoin="round"/>`;
    s += `<path d="M ${f(sw * 0.35)} ${f(shY)} L ${f(sw)} ${f(shY + 22 * k)} L ${f(ww + shift)} ${f(hipY - 40 * k)} L ${f(hemW + shift)} ${f(hem)} L ${f(hemW * 0.55 + shift)} ${f(hem)} Z" fill="#0A1A30" opacity="0.09"/>`;
    if (top.kind === 'hoodie') {
      // hood folded round the neck, drawstrings, a front pocket and a ribbed hem
      s += `<path d="M ${f(-nw - 16 * k)} ${f(shY - 6 * k)} Q 0 ${f(shY + 26 * k)} ${f(nw + 16 * k)} ${f(shY - 6 * k)} Q 0 ${f(shY + 8 * k)} ${f(-nw - 16 * k)} ${f(shY - 6 * k)} Z" fill="${shade(top.color, -0.18)}" stroke="${OUT}" stroke-width="1.6"/>`;
      for (const x of [-7, 7])
        s += line(
          [
            [x * k, shY + 12 * k],
            [x * k * 1.2, shY + 62 * k],
          ],
          2.2,
          '#F5F7FA',
        );
      s += `<path d="M ${f(-ww * 0.75 + shift)} ${f(hipY - 50 * k)} H ${f(ww * 0.75 + shift)} L ${f(ww * 0.95 + shift)} ${f(hipY - 2 * k)} H ${f(-ww * 0.95 + shift)} Z" fill="none" stroke="${shade(top.color, -0.3)}" stroke-width="1.6"/>`;
      s += `<path d="M ${f(-hemW + shift + 1)} ${f(hem - 10 * k)} H ${f(hemW + shift - 1)}" stroke="${shade(top.color, -0.25)}" stroke-width="1.4"/>`;
    }
    if (top.collar)
      for (const sd of [-1, 1])
        s += `<path d="M ${f(sd * 2 * k)} ${f(shY + 4 * k)} L ${f(sd * (nw + 12 * k))} ${f(shY - 3 * k)} L ${f(sd * (nw + 4 * k))} ${f(shY + 18 * k)} Z" fill="${top.collar}" stroke="${OUT}" stroke-width="1.4" stroke-linejoin="round"/>`;
    // arms: sleeves to the wrist, cuffs, hands
    const arms = [];
    for (const side of ['L', 'R']) {
      const [x, y, kind] = hands[side];
      const sg = side === 'L' ? -1 : 1;
      const { E, W } = ik(S[side], [x, y], ua, fa, sg > 0 ? -1 : 1);
      let a = limb([S[side], E, W], armW, shade(top.color, side === 'R' ? -0.06 : 0));
      const cuffA = Math.atan2(W[1] - E[1], W[0] - E[0]);
      const c0 = [W[0] - Math.cos(cuffA) * 8 * k, W[1] - Math.sin(cuffA) * 8 * k];
      a += line([c0, W], armW + 1, shade(top.color, -0.22));
      a += hand(W, E, kind, skin, r);
      arms.push({ a, front: !!pose.front && pose.front.includes(side) });
    }
    s += arms
      .filter((x) => !x.front)
      .map((x) => x.a)
      .join('');
    // the head: native size scaled to the body, tilt about the neck, a nod
    const hs = (H / 6.4 / 2 / TH.NRY) * 1.0;
    const nd = { ...kid, head: { rx: TH.NRX, ry: TH.NRY } };
    const fc = typeof pose.face === 'object' ? pose.face : TH.FACES[pose.face || 'listening'];
    const hc = [shift * 0.4, chin - TH.NRY * hs + 4 * k + (pose.nod || 0) * k];
    let hd = '';
    if (kid.hair && (kid.hair.bun || kid.hair.long || kid.hair.ponytail))
      hd += window.CastHair.back(nd, 0, 0, pose.turn || 0, {});
    hd += TH.head(nd, pose.turn || 0, fc, pose.blink || 0, pose.talk);
    s += `<g transform="rotate(${f(pose.tilt || 0)} ${f(hc[0])} ${f(chin)}) translate(${f(hc[0])} ${f(hc[1])}) scale(${hs.toFixed(4)})">${hd}</g>`;
    s += arms
      .filter((x) => x.front)
      .map((x) => x.a)
      .join('');
    return s;
  }
  // Thinner lines for a close shot: every stroke width times k.
  const thin = (svg, k) =>
    svg.replace(
      /stroke-width="([\d.]+)"/g,
      (m, w) => `stroke-width="${(Number(w) * k).toFixed(2)}"`,
    );
  window.TeenFigure = { figure, thin, TEEN };
})();
