// The lesson's small pictures, in the shared flat style: a pizza in quarters and the school cat.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const place = (x, y, z, s, r = 0) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${z.toFixed(3)})">${s}</g>`;
  // One quarter of a pizza of radius r, from angle a (0 is the top, clockwise).
  const TOP = [
    [0.38, 26, 'r'],
    [0.72, 20, 'g'],
    [0.7, 62, 'r'],
    [0.45, 68, 'g'],
    [0.86, 42, 'b'],
  ];
  function quarter(cx, cy, r, a) {
    let s =
      Pie.wedge(cx, cy, r, a, a + 90, '#D99A4E') +
      Pie.wedge(cx, cy, r * 0.87, a, a + 90, '#F6CE6B', 3);
    for (const [d, g, c] of TOP) {
      const [x, y] = Pie.at(cx, cy, r * d * 0.86, a + g);
      const z = r / 150;
      s +=
        c === 'r'
          ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(14 * z).toFixed(1)}" fill="#D2584A" stroke="${OUT}" stroke-width="3"/>`
          : `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(9 * z).toFixed(1)}" ry="${(5 * z).toFixed(1)}" fill="${c === 'g' ? '#5FA05A' : '#4A3B57'}" stroke="${OUT}" stroke-width="2.5"/>`;
    }
    return s;
  }
  // A whole pizza; cut 0 to 1 opens thin gaps, pull moves the top right quarter out by px.
  const pizza = (cx, cy, r, o = {}) =>
    [90, 180, 270, 0]
      .map((a) => {
        const out = a === 0 ? o.pull || 0 : 0;
        const [dx, dy] = Pie.at(0, 0, 6 * (o.cut || 0) + out, a + 45);
        const q = quarter(cx + dx, cy + dy, r, a);
        return o.only != null && a !== 0 ? `<g opacity="${o.only.toFixed(2)}">${q}</g>` : q;
      })
      .join('');
  // The school cat, sitting, its paws on (x, y); chew 0 to 1 moves the mouth, sleep closes the eyes.
  function cat(x, y, z, o = {}) {
    const F = '#8D7A6B',
      L = '#F3E6D3';
    const eyes = o.sleep
      ? `<path d="M -46 -262 q 14 12 28 0 M 18 -262 q 14 12 28 0" fill="none" ${st}/>`
      : `<ellipse cx="-32" cy="-264" rx="16" ry="18" fill="#D7E24A" ${st}/><ellipse cx="32" cy="-264" rx="16" ry="18" fill="#D7E24A" ${st}/><ellipse cx="${-32 + (o.look || 0)}" cy="-264" rx="5" ry="13" fill="${OUT}"/><ellipse cx="${32 + (o.look || 0)}" cy="-264" rx="5" ry="13" fill="${OUT}"/>`;
    const m = 5 + 9 * (o.chew || 0);
    return place(
      x,
      y,
      z,
      `<path d="M 84 -20 q 92 6 84 -78 q -6 -40 -34 -26 q 10 58 -50 52 Z" fill="${F}" ${st}/>` +
        `<path d="M -92 0 Q -112 -150 -44 -196 H 44 Q 112 -150 92 0 Z" fill="${F}" ${st}/><path d="M -40 0 Q -52 -110 0 -150 Q 52 -110 40 0 Z" fill="${L}"/>` +
        `<ellipse cx="-44" cy="-6" rx="34" ry="18" fill="${L}" ${st}/><ellipse cx="44" cy="-6" rx="34" ry="18" fill="${L}" ${st}/>` +
        `<path d="M -84 -290 L -78 -368 L -28 -330 Z M 84 -290 L 78 -368 L 28 -330 Z" fill="${F}" ${st}/><ellipse cy="-262" rx="92" ry="80" fill="${F}" ${st}/>` +
        `<path d="M -22 -338 V -312 M 0 -342 V -314 M 22 -338 V -312" ${st}/><ellipse cy="-228" rx="42" ry="30" fill="${L}"/>${eyes}` +
        `<path d="M -9 -244 H 9 L 0 -234 Z" fill="#C97B7B" ${st}/><ellipse cy="-216" rx="13" ry="${m.toFixed(1)}" fill="#7A3B3B" ${st}/>` +
        `<path d="M -56 -234 H -118 M -56 -224 L -114 -210 M 56 -234 H 118 M 56 -224 L 114 -210" fill="none" stroke="${OUT}" stroke-width="3.5" stroke-linecap="round"/>`,
    );
  }
  return { pizza, cat, place };
})();
