// The setting of the opening and closing shots, in the shared flat style with depth: the pavement
// where the kids wait, the road behind them, houses and trees across the road, the bus-stop sign
// and the yellow school bus. Units: metres.
window.Pl = (() => {
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);

  // The school bus, side on: its front end faces left, its near side is at z = 2.4.
  function bus(C, x0) {
    const x1 = x0 + 7.6,
      z0 = 2.4,
      z1 = 4.6,
      y0 = 0.45;
    const face = (a, b, c, d, attrs) =>
      C.poly(
        [
          [a, c, z0 - 0.01],
          [b, c, z0 - 0.01],
          [b, d, z0 - 0.01],
          [a, d, z0 - 0.01],
        ],
        attrs,
      );
    const body = C.box(x0, z0, x1, z1, 2.45, '#F2B632', y0, { sw: 3 });
    let s = Sc.shadow(C, (x0 + x1) / 2, z0 + 0.6, 4.2, 1.2, 0.35) + body.svg;
    s += face(x0, x1, 1.32, 1.44, `fill="${OUT}"`);
    for (let i = 0; i < 6; i++) {
      const a = x0 + 1.5 + i * 1.0;
      s += face(a, a + 0.82, 1.75, 2.55, `fill="#BFE3F7" stroke="${OUT}" stroke-width="3"`);
    }
    // the door near the front, and the head lamp
    s += face(x0 + 0.35, x0 + 1.2, 0.6, 2.55, `fill="#DCEBF5" stroke="${OUT}" stroke-width="3"`);
    s += face(x0 + 0.76, x0 + 0.79, 0.6, 2.55, `fill="${OUT}"`);
    const tx = C.P((x0 + x1) / 2 + 0.6, 2.72, z0);
    s += HUD.T(tx.x, tx.y + 10, 'SCHOOL BUS', { size: f(C.k((x0 + x1) / 2, 1, z0) * 0.26) });
    for (const wx of [x0 + 1.75, x1 - 1.4]) {
      const p = C.P(wx, 0.45, z0 - 0.02),
        r = 0.45 * C.k(wx, 0.45, z0);
      s += `<circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(r)}" fill="#26323F" stroke="${OUT}" stroke-width="3"/><circle cx="${f(p.x)}" cy="${f(p.y)}" r="${f(r * 0.45)}" fill="#B9C6D8" stroke="${OUT}" stroke-width="2"/>`;
    }
    return { z: body.z, svg: s };
  }

  // The bus-stop sign on its pole.
  function sign(C, x, z) {
    const b = C.P(x, 0, z),
      top = C.P(x, 2.3, z),
      k = C.k(x, 2.3, z);
    const w = 0.95 * k,
      h = 0.62 * k;
    return {
      z: b.z,
      svg: `${Sc.shadow(C, x, z, 0.25, 0.12, 0.3)}<path d="M ${f(b.x)} ${f(b.y)} V ${f(top.y)}" stroke="#5B6F8C" stroke-width="${f(0.07 * k)}"/><rect x="${f(top.x - w / 2)}" y="${f(top.y - h)}" width="${f(w)}" height="${f(h)}" rx="10" fill="#1C6FB7" stroke="${OUT}" stroke-width="3"/>${HUD.T(top.x, top.y - h * 0.54, 'Bus', { size: f(h * 0.4), fill: '#FFFFFF' })}${HUD.T(top.x, top.y - h * 0.16, 'stop', { size: f(h * 0.36), fill: '#FFFFFF' })}`,
    };
  }

  // The street in the morning. o.busX: the bus's front end (metres), or null for an empty road.
  function street(C, t, o = {}) {
    const items = [];
    let s = Sc.sky(C, t, { ground: '#5E8F6B' });
    s += C.quad(-22, 7, 22, 9, 'fill="#CDD5DE" stroke="#A9B5C2" stroke-width="2"');
    s += C.quad(-22, 1.9, 22, 7, 'fill="#59636F"');
    for (let x = -21; x < 22; x += 2.4)
      s += C.quad(x, 4.75, x + 1.3, 4.9, 'fill="#FFFFFF" opacity="0.9"', 0.005);
    s += C.quad(-22, -6, 22, 1.6, 'fill="#D8DEE6"');
    for (let x = -21; x < 22; x += 1.2)
      s += C.line(
        [
          [x, 0.002, -6],
          [x, 0.002, 1.6],
        ],
        'stroke="#C2CBD6" stroke-width="2"',
      );
    s += C.quad(-22, 1.6, 22, 1.9, 'fill="#AEB9C6" stroke="#8C99A8" stroke-width="2"');
    [
      [-11.5, -7.2, '#F2E6D0', '#C25A3C'],
      [-5.6, -1.4, '#E3EAF2', '#5B6F8C'],
      [2.2, 6.4, '#F5DDC4', '#A9573A'],
      [8, 12.2, '#E8EEE2', '#C25A3C'],
    ].forEach(([a, b, w, r]) => items.push(Sc.house(C, a, 10, b, 13, 2.9, w, r)));
    items.push(
      Sc.tree(C, -6.4, 9.6, 4, 0),
      Sc.tree(C, 0.4, 9.6, 3.6, 1),
      Sc.tree(C, 7.2, 9.6, 4.2, 0),
    );
    items.push(sign(C, o.signX ?? 3.3, 1.25));
    if (o.busX != null) items.push(bus(C, o.busX));
    return { bg: s, items };
  }
  return { street };
})();
