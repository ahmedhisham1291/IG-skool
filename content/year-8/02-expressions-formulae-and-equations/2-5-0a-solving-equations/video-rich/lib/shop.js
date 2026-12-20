// The juice shop of scene 4: a tiled wall, a doorway with a curtain, the juice counter with
// glasses and sugar cane, crates and a rug; and the chalk pieces of the number machine, drawn in
// board units (1000 by 440).
window.Shop = (() => {
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  const CH = '#F5F7FA';
  function draw(C, t) {
    let s = Sc.sky(C, t, { ground: '#CDB487' });
    s += C.quad(-9, -6, 9, 1, 'fill="#CDB487"');
    for (let x = -8; x <= 8; x += 0.6)
      s += C.line(
        [
          [x, 0.001, -6],
          [x, 0.001, 1],
        ],
        'stroke="#B39A6E" stroke-width="1.5"',
      );
    for (let z = -6; z <= 1; z += 0.6)
      s += C.line(
        [
          [-8, 0.001, z],
          [8, 0.001, z],
        ],
        'stroke="#B39A6E" stroke-width="1.5"',
      );
    // the wall, its tiled lower half and a cornice
    s += C.poly(
      [
        [-9, 0, 1],
        [9, 0, 1],
        [9, 8, 1],
        [-9, 4.2, 1],
      ],
      `fill="#EBDDC4" stroke="${OUT}" stroke-width="2"`,
    );
    for (let i = -15; i < 15; i++)
      for (let j = 0; j < 5; j++) {
        const x = i * 0.3,
          y = j * 0.3;
        const col = (i + j) % 2 ? '#7DB9E8' : '#F5F7FA';
        s += C.poly(
          [
            [x, y, 0.995],
            [x + 0.3, y, 0.995],
            [x + 0.3, y + 0.3, 0.995],
            [x, y + 0.3, 0.995],
          ],
          `fill="${col}" stroke="#5F8FB8" stroke-width="1"`,
        );
        const c = C.P(x + 0.15, y + 0.15, 0.99),
          k = C.k(x, y, 0.99) * 0.07;
        s += `<path d="M ${f(c.x)} ${f(c.y - k)} L ${f(c.x + k)} ${f(c.y)} L ${f(c.x)} ${f(c.y + k)} L ${f(c.x - k)} ${f(c.y)} Z" fill="${(i + j) % 2 ? '#F5F7FA' : '#7DB9E8'}"/>`;
      }
    s += C.poly(
      [
        [-9, 1.5, 0.99],
        [9, 1.5, 0.99],
        [9, 1.57, 0.99],
        [-9, 1.57, 0.99],
      ],
      `fill="#8A6A24" stroke="${OUT}" stroke-width="1.5"`,
    );
    s += C.poly(
      [
        [-9, 4.7, 0.98],
        [9, 4.7, 0.98],
        [9, 5.0, 0.98],
        [-9, 5.0, 0.98],
      ],
      `fill="#C98F56" stroke="${OUT}" stroke-width="2"`,
    );
    // a doorway with a curtain on the left
    s += C.poly(
      [
        [-4.6, 0, 0.98],
        [-3.3, 0, 0.98],
        [-3.3, 2.7, 0.98],
        [-4.6, 2.7, 0.98],
      ],
      `fill="#7A2E2E" stroke="${OUT}" stroke-width="2"`,
    );
    for (let i = 0; i < 6; i++) {
      const x = -4.5 + i * 0.2;
      s += C.line(
        [
          [x, 2.45, 0.975],
          [x + 0.05, 0.05, 0.975],
        ],
        'stroke="#5A1F1F" stroke-width="3"',
      );
    }
    // the juice counter on the right with glasses and sugar cane
    const items = [C.box(2.4, 0.35, 5.2, 0.95, 1.05, '#2E8064', 0, { top: '#C9A35B' })];
    let cane = '';
    for (let i = 0; i < 9; i++) {
      const x = 4.5 + i * 0.05;
      cane += C.line(
        [
          [x, 1.05, 0.6],
          [x - 0.25 + i * 0.03, 2.6, 0.85],
        ],
        `stroke="#8DBF5A" stroke-width="7" stroke-linecap="round"`,
      );
      cane += C.line(
        [
          [x, 1.05, 0.6],
          [x - 0.25 + i * 0.03, 2.6, 0.85],
        ],
        `stroke="${OUT}" stroke-width="1" opacity="0.4"`,
      );
    }
    let glasses = '';
    for (let i = 0; i < 4; i++) {
      const x = 2.7 + i * 0.32;
      const a = C.P(x - 0.06, 1.05, 0.55),
        b = C.P(x + 0.06, 1.3, 0.55);
      glasses += `<rect x="${f(a.x)}" y="${f(b.y)}" width="${f(b.x - a.x)}" height="${f(a.y - b.y)}" rx="3" fill="#C9E39A" stroke="${OUT}" stroke-width="2" opacity="0.95"/><rect x="${f(a.x)}" y="${f(b.y)}" width="${f(b.x - a.x)}" height="${f((a.y - b.y) * 0.25)}" fill="#F5F7FA" opacity="0.9"/>`;
    }
    items.push({ z: items[0].z - 0.1, svg: glasses + cane });
    // a striped rug, crates of oranges in front of the counter, a sack and a stool
    const rug = [
      ['#C23B3B', 0],
      ['#F2C94C', 0.35],
      ['#1C6FB7', 0.5],
      ['#F2C94C', 0.65],
      ['#C23B3B', 0.8],
    ];
    s += C.quad(-1.4, -1.9, 1.2, -0.2, 'fill="#C23B3B" stroke="#0A1A30" stroke-width="2"', 0.004);
    for (const [col, u] of rug.slice(1))
      s += C.quad(-1.4 + 2.6 * u, -1.9, -1.4 + 2.6 * u + 0.12, -0.2, `fill="${col}"`, 0.006);
    items.push(
      Market.crate(C, 2.2, -0.6, 'oranges', 0, 21),
      Market.crate(C, 2.85, -0.9, 'lemons', 0, 22),
      Market.crate(C, 2.5, -0.75, 'dates', 0.32, 23),
    );
    s += W3.paint(items);
    return s;
  }

  // Chalk pieces in board units (1000 by 440).
  const node = (x, y, txt, k, col = CH, fill = 'none') =>
    k <= 0.01
      ? ''
      : `<g transform="translate(${x},${y}) scale(${k.toFixed(3)})"><circle r="56" fill="${fill}" stroke="${col}" stroke-width="5"/><text y="18" text-anchor="middle" font-family="Jost" font-weight="600" font-size="52" fill="${col}">${txt}</text></g>`;
  const machine = (x, y, txt, k, col = CH) =>
    k <= 0.01
      ? ''
      : `<g transform="translate(${x},${y}) scale(${k.toFixed(3)})"><rect x="-82" y="-50" width="164" height="100" rx="18" fill="#1E3B33" stroke="${col}" stroke-width="5"/>
        <circle cx="-58" cy="-34" r="7" fill="none" stroke="${col}" stroke-width="3"/><circle cx="58" cy="-34" r="7" fill="none" stroke="${col}" stroke-width="3"/>
        <text y="18" text-anchor="middle" font-family="Jost" font-weight="600" font-size="54" fill="${col}">${txt}</text></g>`;
  const arrow = (xa, xb, y, k, col = CH) => {
    if (k <= 0.01) return '';
    const xe = xa + (xb - xa) * k,
      dir = Math.sign(xb - xa);
    return `<path d="M ${xa} ${y} L ${f(xe)} ${y}" stroke="${col}" stroke-width="6" stroke-linecap="round"/>
      <path d="M ${f(xe - dir * 18)} ${y - 14} L ${f(xe)} ${y} L ${f(xe - dir * 18)} ${y + 14}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
  };

  return { draw, node, machine, arrow };
})();
