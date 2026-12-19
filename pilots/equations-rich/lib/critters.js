// The cast of the lesson: Omar (from the shared cast rig) and the market cat.
window.Critters = (() => {
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);

  // Omar standing at (x, z) on the ground, H world units tall, in a rig pose.
  function omar(C, x, z, pose, H, o = {}) {
    const foot = C.P(x, o.y || 0, z);
    const k = (C.F * H) / foot.z / Cast.get('omar').height;
    const sh = `<ellipse cx="${f(foot.x + k * 20)}" cy="${f(foot.y + k * 4)}" rx="${f(k * 70)}" ry="${f(k * 16)}" fill="${OUT}" opacity="0.28" filter="url(#soft)"/>`;
    const body = `<g transform="translate(${f(foot.x)},${f(foot.y)}) scale(${k.toFixed(4)})">${Cast.draw('omar', { ...pose, noShadow: true })}</g>`;
    return {
      z: foot.z - (o.front || 0),
      svg: sh + body,
      head: { x: foot.x, y: foot.y - 250 * k },
      k,
      foot,
    };
  }
  // A run or walk pose heading along a ground direction, facing the way he goes on screen.
  function travel(C, x, z, dir, t, o = {}) {
    const a = C.P(x, 0, z),
      b = C.P(x + dir[0] * 2, 0, z + dir[1] * 2);
    let dx = b.x - a.x;
    if (Math.abs(dx) < 6) dx = o.prefer || 1;
    const p = o.walk ? Cast.walk(2 * Math.PI * 1.7 * t) : Cast.run(2 * Math.PI * 2.4 * t);
    return { ...p, turn: dx > 0 ? 90 : -90, face: o.face || 'happy', blink: Cast.blink(t, 3.1) };
  }

  // The market cat, ginger with a white chest. catSvg draws it in local units, about 100 tall,
  // paws at (0, 0), facing screen right (flip for left). mode: sleep | sit | startle.
  function catSvg(t, o = {}) {
    const mode = o.mode || 'sit',
      fur = '#E39A4B',
      dark = '#B8672A',
      chest = '#FFF4E4';
    const tail = Math.sin(t * 2.2) * (mode === 'sleep' ? 4 : 14);
    if (mode === 'sleep') {
      const br = 1 + 0.03 * Math.sin(t * 2.4);
      const z = (i) => {
        const u = (t * 0.5 + i / 3) % 1;
        return `<text x="${f(40 + u * 30)}" y="${f(-70 - u * 50)}" font-family="Jost" font-weight="600" font-size="${f(20 + u * 14)}" fill="#0F2542" opacity="${f(Math.sin(u * Math.PI))}">z</text>`;
      };
      return `<g transform="scale(1,${br.toFixed(3)})">
        <path d="M -60 0 Q -70 -26 -40 -40 Q -20 -50 20 -44 Q 52 -38 56 -10 L 56 0 Z" fill="${fur}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M -60 -4 Q -86 -8 -80 -26" fill="none" stroke="${OUT}" stroke-width="11" stroke-linecap="round"/>
        <path d="M -60 -4 Q -86 -8 -80 -26" fill="none" stroke="${fur}" stroke-width="5" stroke-linecap="round"/>
        <path d="M -20 -44 Q -14 -30 -24 -14 M 0 -46 Q 6 -32 -2 -16" stroke="${dark}" stroke-width="4" fill="none"/>
        <circle cx="40" cy="-30" r="22" fill="${fur}" stroke="${OUT}" stroke-width="4"/>
        <path d="M 26 -46 L 28 -64 L 40 -50 Z M 46 -50 L 58 -62 L 58 -42 Z" fill="${fur}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M 32 -30 q 5 4 10 0 M 48 -32 q 5 4 10 0" stroke="${OUT}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <ellipse cx="46" cy="-22" rx="3.5" ry="2.5" fill="#D66A7A"/></g>${z(0)}${z(1)}${z(2)}`;
    }
    const wide = mode === 'startle';
    const eye = (x) =>
      wide
        ? `<circle cx="${x}" cy="-96" r="8" fill="#fff" stroke="${OUT}" stroke-width="3"/><circle cx="${x + 1}" cy="-96" r="3.5" fill="${OUT}"/>`
        : `<ellipse cx="${x}" cy="-96" rx="5" ry="${f(6.5 * (1 - (o.blink || 0)) + 0.6)}" fill="${OUT}"/><circle cx="${x + 1.5}" cy="-98" r="1.6" fill="#fff"/>`;
    const hop = wide ? -Math.abs(Math.sin(t * 9)) * 6 : 0;
    return `<g transform="translate(0,${f(hop)})">
      <path d="M -26 -8 Q -66 ${f(-30 - tail)} -52 ${f(-74 - tail)}" fill="none" stroke="${OUT}" stroke-width="13" stroke-linecap="round"/>
      <path d="M -26 -8 Q -66 ${f(-30 - tail)} -52 ${f(-74 - tail)}" fill="none" stroke="${fur}" stroke-width="7" stroke-linecap="round"/>
      <path d="M -34 0 Q -40 -50 -6 -70 Q 24 -76 30 -40 L 34 0 Z" fill="${fur}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 6 -66 Q 26 -50 22 -8 L 8 -8 Q 0 -40 6 -66 Z" fill="${chest}"/>
      <path d="M -24 -40 q 10 -4 16 2 M -28 -26 q 10 -4 16 2" stroke="${dark}" stroke-width="4" fill="none"/>
      <ellipse cx="10" cy="-3" rx="11" ry="6" fill="${chest}" stroke="${OUT}" stroke-width="3.5"/>
      <ellipse cx="28" cy="-3" rx="11" ry="6" fill="${chest}" stroke="${OUT}" stroke-width="3.5"/>
      <circle cx="12" cy="-92" r="30" fill="${fur}" stroke="${OUT}" stroke-width="4"/>
      <path d="M -10 -110 L -14 -138 L 6 -120 Z M 20 -120 L 40 -138 L 38 -108 Z" fill="${fur}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M -8 -116 L -10 -128 L 0 -120 Z M 26 -120 L 34 -128 L 34 -114 Z" fill="#F2B8C0"/>
      ${eye(2)}${eye(24)}
      <path d="M 10 -84 l 3 3 l 3 -3 Z" fill="#D66A7A"/>
      <path d="M 13 -81 q -5 6 -10 3 M 13 -81 q 5 6 10 3" stroke="${OUT}" stroke-width="2.5" fill="none"/>
      ${wide ? `<ellipse cx="13" cy="-72" rx="4" ry="5" fill="${OUT}"/>` : ''}
      <path d="M -10 -84 L -32 -88 M -10 -80 L -32 -78 M 36 -84 L 58 -88 M 36 -80 L 58 -78" stroke="${OUT}" stroke-width="2" opacity="0.7"/></g>`;
  }
  // The cat at ground point (x, y, z), H world units tall.
  function cat(C, x, y, z, H, t, o = {}) {
    const p = C.P(x, y, z),
      k = (C.F * H) / p.z / 140;
    const sh = o.noShadow
      ? ''
      : `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(k * 62)}" ry="${f(k * 10)}" fill="${OUT}" opacity="0.22"/>`;
    return {
      z: p.z,
      svg: `${sh}<g transform="translate(${f(p.x)},${f(p.y)}) scale(${o.flip ? -k : k},${k})">${catSvg(t, o)}</g>`,
      head: { x: p.x + (o.flip ? -1 : 1) * 12 * k, y: p.y - (o.mode === 'sleep' ? 40 : 100) * k },
      k,
    };
  }

  return { omar, travel, cat, catSvg };
})();
