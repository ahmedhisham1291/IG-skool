// The three kids of this lesson, from the shared cast, chosen by the rotation: the lesson's place
// in the course map (L8-16.6a is lesson 194, counting from 0) gives Cast.choose(194, 3). Drawn standing in the 3-D world at the same
// world scale as Omar in the approved pilots, so heights follow each kid's own height.
window.Kids = (() => {
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  const LESSON_INDEX = 194;
  const ids = Cast.choose(LESSON_INDEX, 3);
  if (ids.join(',') !== 'hadeer,eslam,aya') throw new Error('kids: rotation changed: ' + ids);
  const OMAR_H = 1.45; // Omar's height in world units in the approved pilots
  const SEED = { hadeer: 1, eslam: 2, aya: 3 };

  // Kid `id` standing at (x, z) on the ground in `pose`; idle breath and sway added, plus a blink.
  function at(C, id, x, z, t, pose, o = {}) {
    const foot = C.P(x, o.y || 0, z);
    const k = (C.F * OMAR_H) / foot.z / Cast.get('omar').height;
    const p = {
      ...(pose.gait ? {} : Cast.idle(t, SEED[id])),
      blink: Cast.blink(t, 3.3 + SEED[id] * 0.4, SEED[id] * 0.7),
      ...pose,
      noShadow: true,
    };
    const sh = `<ellipse cx="${f(foot.x + k * 16)}" cy="${f(foot.y + k * 4)}" rx="${f(k * 66)}" ry="${f(k * 14)}" fill="${OUT}" opacity="0.26" filter="url(#soft)"/>`;
    const body = `<g transform="translate(${f(foot.x)},${f(foot.y)}) scale(${k.toFixed(4)})">${Cast.draw(id, p)}</g>`;
    const H = Cast.get(id).height;
    return {
      z: foot.z - (o.front || 0),
      svg: sh + body,
      head: { x: foot.x, y: foot.y - H * 0.86 * k },
      k,
      foot,
    };
  }
  // A walk from x0 to x1 (world units) starting at t0, feet planted: the phase follows distance.
  function walk(id, t, t0, x0, x1, speed = 0.9) {
    const D = Math.abs(x1 - x0),
      T = D / speed;
    const u = Math.min(1, Math.max(0, (t - t0) / T));
    const e = u < 0.15 ? (u * u) / 0.3 : u > 0.85 ? 1 - ((1 - u) * (1 - u)) / 0.3 : u - 0.075;
    const d = (D * e) / 0.85;
    const strideW = (Cast.stride(id, 'walk') * OMAR_H) / Cast.get('omar').height;
    const moving = u > 0 && u < 1;
    const x = x0 + Math.sign(x1 - x0) * Math.min(D, d);
    const pose = moving
      ? { ...Cast.walk((d / strideW) * 2 * Math.PI), turn: x1 > x0 ? 90 : -90, face: 'listening' }
      : null;
    return { x, pose, moving };
  }
  // Props drawn as hand items (centred, about 40 units across): a phone, a clipboard, a marker,
  // a basketball (orange with its black seams).
  const PROPS = {
    phone: `<rect x="-11" y="-20" width="22" height="40" rx="5" fill="#1B2A3F" stroke="${OUT}" stroke-width="3"/><rect x="-7" y="-15" width="14" height="28" rx="2" fill="#3E6A9A"/>`,
    clipboard: `<rect x="-20" y="-26" width="40" height="52" rx="4" fill="#B9814B" stroke="${OUT}" stroke-width="3"/><rect x="-15" y="-18" width="30" height="40" rx="2" fill="#FFFFFF"/><rect x="-8" y="-29" width="16" height="8" rx="2" fill="#8C96A3" stroke="${OUT}" stroke-width="2"/><path d="M -10 -8 H 10 M -10 0 H 10 M -10 8 H 6" stroke="#9AA6B5" stroke-width="2.5"/>`,
    marker: `<rect x="-5" y="-22" width="10" height="40" rx="3" fill="#1C3D66" stroke="${OUT}" stroke-width="2.5"/><rect x="-5" y="-22" width="10" height="10" rx="3" fill="#C9A35B"/>`,
    ball: `<circle r="20" fill="#E8692E" stroke="${OUT}" stroke-width="3"/><path d="M -20 0 H 20 M 0 -20 V 20 M -13 -15 Q -4 0 -13 15 M 13 -15 Q 4 0 13 15" fill="none" stroke="${OUT}" stroke-width="2.5"/>`,
  };
  const holding = (item, base = 'holdItem') => ({
    ...Cast.pose(base),
    props: { svg: PROPS[item] },
  });
  return { ids, at, walk, holding, PROPS, LESSON_INDEX };
})();
