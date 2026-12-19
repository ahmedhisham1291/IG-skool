// The cast of the lesson: Omar (from the shared cast rig), the ant and the goat.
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

  // The ant: a body lying on the ground plane (projected), with upright cartoon eyes.
  // dir is the ground heading [dx, dz]; len is its length in world units.
  function ant(C, x, z, dir, len, t, o = {}) {
    const u = len / 100,
      O = C.P(x, 0, z);
    const ex = C.P(x + dir[0] * u, 0, z + dir[1] * u),
      ey = C.P(x + dir[1] * u, 0, z - dir[0] * u);
    const m = `matrix(${(ex.x - O.x).toFixed(4)},${(ex.y - O.y).toFixed(4)},${(ey.x - O.x).toFixed(4)},${(ey.y - O.y).toFixed(4)},${f(O.x)},${f(O.y)})`;
    const ph = o.moving ? t * 2 * Math.PI * 3.2 : 0;
    const body = '#5B2C1E',
      hi = '#8A4A33';
    let legs = '';
    for (let i = 0; i < 3; i++) {
      for (const s of [-1, 1]) {
        const swing = Math.sin(ph + (i % 2 === (s > 0 ? 0 : 1) ? 0 : Math.PI)) * 16;
        const bx = 10 - i * 12,
          ang = ((-40 + i * 40 + swing) * Math.PI) / 180;
        const kx = bx + Math.sin(ang) * 26,
          ky = s * Math.cos(ang) * 26;
        const fx = kx + Math.sin(ang) * 12 - 6 * (i - 1),
          fy = ky + s * 18;
        legs += `<path d="M ${bx} 0 L ${f(kx)} ${f(ky)} L ${f(fx)} ${f(fy)}" fill="none" stroke="${OUT}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
    }
    const flat = `<g transform="${m}">
      <ellipse cx="-34" cy="4" rx="34" ry="26" fill="${OUT}" opacity="0.25"/>${legs}
      <ellipse cx="-34" cy="0" rx="30" ry="22" fill="${body}" stroke="${OUT}" stroke-width="4"/>
      <ellipse cx="-40" cy="-7" rx="12" ry="6" fill="${hi}"/>
      <ellipse cx="2" cy="0" rx="14" ry="10" fill="${body}" stroke="${OUT}" stroke-width="4"/>
      <circle cx="30" cy="0" r="17" fill="${body}" stroke="${OUT}" stroke-width="4"/></g>`;
    // upright part: eyes and feelers above the projected head
    const hp = C.P(x + dir[0] * u * 30, 0, z + dir[1] * u * 30);
    const px = Math.hypot(ex.x - O.x, ex.y - O.y) * 100; // ant length on screen
    const s = px / 100;
    const look = Math.sign(ex.x - O.x || 1);
    const bl = o.blink > 0.85;
    const eye = (dx) =>
      bl
        ? `<path d="M ${dx - 7} -22 q 7 5 14 0" stroke="${OUT}" stroke-width="3" fill="none"/>`
        : o.happy
          ? `<path d="M ${dx - 7} -20 q 7 -9 14 0" stroke="${OUT}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`
          : `<circle cx="${dx}" cy="-22" r="9" fill="#fff" stroke="${OUT}" stroke-width="3"/><circle cx="${dx + look * 3}" cy="-21" r="4.5" fill="${OUT}"/>`;
    const bob = Math.sin(t * 7) * 4;
    const up = `<g transform="translate(${f(hp.x)},${f(hp.y)}) scale(${s.toFixed(3)})">
      <path d="M -6 -26 Q -14 ${-52 + bob} ${-26 + look * 6} ${-60 + bob}" stroke="${OUT}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M 6 -26 Q 14 ${-54 - bob} ${24 + look * 6} ${-60 - bob}" stroke="${OUT}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="${-26 + look * 6}" cy="${-60 + bob}" r="4" fill="${body}"/><circle cx="${24 + look * 6}" cy="${-60 - bob}" r="4" fill="${body}"/>
      ${eye(-9)}${eye(9)}${o.sweat ? `<path d="M 24 -40 q 5 8 0 12 q -5 -4 0 -12" fill="#BFE3F7" stroke="${OUT}" stroke-width="2"/>` : ''}</g>`;
    return { z: O.z, svg: flat + up, head: hp, px };
  }

  // The goat, seen from the side, feet at (0, 0), about 120 units tall; faces +x (or -x).
  function goatSvg(t, o = {}) {
    const ph = o.walking ? t * 2 * Math.PI * 1.8 : 0;
    const leg = (x, p, far) => {
      const a = Math.sin(ph + p) * 22,
        r = (a * Math.PI) / 180;
      const kx = x + Math.sin(r) * 24,
        ky = -36 + Math.cos(r) * 24;
      const fx = kx + Math.sin(r * 0.4) * 20,
        fy = ky + 20 - Math.max(0, Math.sin(ph + p)) * 4;
      const c = far ? '#D9D0C2' : '#F4EFE6';
      return `<path d="M ${x} -50 L ${f(kx)} ${f(ky)} L ${f(fx)} ${f(fy)}" stroke="${OUT}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M ${x} -50 L ${f(kx)} ${f(ky)} L ${f(fx)} ${f(fy)}" stroke="${c}" stroke-width="8" stroke-linecap="round" fill="none"/><rect x="${f(fx - 6)}" y="${f(fy - 3)}" width="12" height="7" rx="2" fill="#3B3B3B"/>`;
    };
    const chew = o.chew ? Math.sin(t * 9) * 2.5 : 0;
    const nod = (o.walking ? Math.sin(ph * 2) * 2 : Math.sin(t * 1.3) * 1.5) + (o.headDown || 0);
    const blink = Cast.blink(t, 2.7, 0.4) > 0.85;
    const ear = Math.sin(t * 3.1) > 0.92 ? -14 : 0;
    const eye = blink
      ? `<path d="M 66 -113 q 6 4 12 0" stroke="${OUT}" stroke-width="3" fill="none"/>`
      : `<ellipse cx="72" cy="-114" rx="8" ry="7" fill="#F2D27A" stroke="${OUT}" stroke-width="2.5"/><rect x="67" y="-116" width="10" height="3.6" rx="1.5" fill="${OUT}"/>${o.lid ? `<path d="M 63 -117 h 18" stroke="${OUT}" stroke-width="3.5"/>` : ''}`;
    const head = `<g transform="rotate(${f(nod)} 48 -96)">
      <path d="M 40 -82 L 52 -110 L 60 -100 Z" fill="#E9E1D3" stroke="${OUT}" stroke-width="3"/>
      <path d="M 58 -126 q -10 -26 -30 -28 q 16 10 18 30" fill="#8C7A64" stroke="${OUT}" stroke-width="3"/>
      <path d="M 66 -126 q -4 -24 -20 -32 q 10 14 8 32" fill="#A08C74" stroke="${OUT}" stroke-width="3"/>
      <path d="M 52 -122 Q 76 -132 96 -110 Q 104 -96 96 ${-90 + chew} Q 80 ${-86 + chew} 62 -94 Q 48 -104 52 -122 Z" fill="#F4EFE6" stroke="${OUT}" stroke-width="3.5"/>
      <path d="M 82 ${-90 + chew} q 4 18 -2 24 q -6 -10 -8 -22" fill="#E9E1D3" stroke="${OUT}" stroke-width="3"/>
      <ellipse cx="98" cy="-104" rx="3" ry="2.4" fill="${OUT}"/>
      <path d="M 88 ${-94 + chew} q 6 2 10 -2" stroke="${OUT}" stroke-width="2.5" fill="none"/>
      <path d="M 54 -118 q -18 ${4 + ear} -26 ${18 + ear}" stroke="${OUT}" stroke-width="12" stroke-linecap="round" fill="none"/>
      <path d="M 54 -118 q -18 ${4 + ear} -26 ${18 + ear}" stroke="#E9E1D3" stroke-width="7" stroke-linecap="round" fill="none"/>${eye}</g>`;
    const tail = `<path d="M -58 -76 q -10 -14 -4 -22" stroke="${OUT}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M -58 -76 q -10 -14 -4 -22" stroke="#F4EFE6" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    const bob = o.walking ? -Math.abs(Math.sin(ph)) * 3 : 0;
    const body = `<g transform="translate(0 ${f(bob)})">${leg(-34, Math.PI, true)}${leg(30, 0, true)}${tail}
      <ellipse cx="-2" cy="-72" rx="60" ry="30" fill="#F4EFE6" stroke="${OUT}" stroke-width="4"/>
      <path d="M -40 -64 q 20 14 60 4" stroke="#E2D8C8" stroke-width="6" fill="none" stroke-linecap="round"/>
      ${leg(-42, 0, false)}${leg(38, Math.PI, false)}${head}</g>`;
    return `<g transform="scale(${o.flip ? -1 : 1},1)">${body}</g>`;
  }
  function goat(C, x, z, H, t, o = {}) {
    const foot = C.P(x, 0, z),
      k = (C.F * H) / foot.z / 130;
    const sh = `<ellipse cx="${f(foot.x)}" cy="${f(foot.y)}" rx="${f(k * 80)}" ry="${f(k * 14)}" fill="${OUT}" opacity="0.25" filter="url(#soft)"/>`;
    return {
      z: foot.z,
      svg: `${sh}<g transform="translate(${f(foot.x)},${f(foot.y)}) scale(${k.toFixed(4)})">${goatSvg(t, o)}</g>`,
      head: { x: foot.x + (o.flip ? -1 : 1) * 80 * k, y: foot.y - 130 * k },
      k,
    };
  }
  return { omar, travel, ant, goat, goatSvg };
})();
