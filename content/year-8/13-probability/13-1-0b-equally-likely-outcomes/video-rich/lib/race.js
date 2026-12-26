// The camel race, full screen: eleven lanes on the sand, numbered 2 to 12, one camel in each.
window.Race = (() => {
  const O = '#0A1A30';
  const X0 = 560,
    X1 = 1740,
    Y0 = 40,
    LANE = 80,
    GOAL = 8;
  const laneY = (n) => Y0 + (n - 2) * LANE;
  // a camel, its feet at (x, y), `h` high; asleep: lying down with its eye shut
  function camel(x, y, h, o = {}) {
    const k = h / 200;
    const col = o.col || '#E3A95F';
    const body = o.asleep
      ? `<path d="M -82 0 V -50 q 0 -26 22 -32 q 14 -56 44 -56 q 30 0 40 56 q 26 8 40 34 l 30 10 h 30 q 8 0 8 12 v 26 Z" fill="${col}" stroke="${O}" stroke-width="7" stroke-linejoin="round"/><path d="M 92 -18 h 18" stroke="${O}" stroke-width="6" stroke-linecap="round"/>`
      : `<path d="M -82 0 V -78 q 0 -26 22 -32 q 14 -56 44 -56 q 30 0 40 56 q 26 8 34 -18 v -50 q 0 -24 26 -28 h 34 q 8 0 8 12 v 14 h -36 q 6 80 -32 98 V 0 h -22 V -50 h -72 V 0 Z" fill="${col}" stroke="${O}" stroke-width="7" stroke-linejoin="round"/><circle cx="98" cy="-184" r="5" fill="${O}"/>`;
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${k.toFixed(3)})">${body}</g>`;
  }
  // o: { steps(n), lit(n) colour or null, asleep(n), t }
  function draw(o) {
    let s = `<rect width="1920" height="1080" fill="#F0DCB6"/>`;
    for (let n = 2; n <= 12; n++) {
      const y = laneY(n),
        lit = o.lit && o.lit(n);
      s += `<rect x="440" y="${y}" width="1440" height="${LANE - 5}" rx="10" fill="${lit || (n % 2 ? '#E7CD9C' : '#EDD8AE')}"/>`;
      s += HUD.T(490, y + 54, n, { size: 50 });
      const x = X0 + ((X1 - X0) * o.steps(n)) / GOAL;
      const run = o.run && o.run(n) ? Math.abs(Math.sin(o.t * 9)) * 7 : 0;
      s += camel(x, y + LANE - 12 - run, 74, {
        col: lit ? '#D98F3A' : undefined,
        asleep: o.asleep && o.asleep(n),
      });
      if (o.asleep && o.asleep(n))
        s += HUD.T(x + 78, y + 40, 'z z z', { size: 32, fill: '#51607A' });
    }
    s += `<path d="M ${X1 + 66} ${Y0} V ${Y0 + 11 * LANE - 5}" stroke="${O}" stroke-width="12" stroke-dasharray="20 16"/>`;
    return s;
  }
  return { draw, camel, laneY, X0, X1, GOAL };
})();
