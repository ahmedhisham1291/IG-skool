// The sports club: Noha's bike, its lock with three number wheels, and a code written as tiles.
window.Club = (() => {
  const { n1, tile } = Kit;
  const O = Kit.OUT;
  // The bike, wheels on the ground at y, its middle at x, k times 1 (about 620 px long).
  function bike(x, y, k, o = {}) {
    const wheel = (cx) => {
      let sp = '';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 6 + 0.2;
        sp += `M ${n1(cx - 104 * Math.cos(a))} ${n1(-120 - 104 * Math.sin(a))} L ${n1(cx + 104 * Math.cos(a))} ${n1(-120 + 104 * Math.sin(a))} `;
      }
      return `<circle cx="${cx}" cy="-120" r="114" fill="none" stroke="${O}" stroke-width="17"/><circle cx="${cx}" cy="-120" r="102" fill="none" stroke="#DCE2EA" stroke-width="5"/><path d="${sp}" stroke="#8FA0B5" stroke-width="3"/><circle cx="${cx}" cy="-120" r="13" fill="${O}"/>`;
    };
    const tube = (d, w = 17) =>
      `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#E8705A" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<g transform="translate(${n1(x)},${n1(y)}) scale(${k})"><ellipse cx="0" cy="0" rx="330" ry="18" fill="${O}" opacity="0.22"/>${wheel(-195)}${wheel(195)}${tube('M -195 -120 L -95 -285 L 120 -300 L -25 -120 Z M -95 -285 L -25 -120')}${tube('M 195 -120 L 112 -330', 15)}<path d="M 108 -336 L 92 -378 h 66 q 26 4 22 30" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M -100 -292 L -112 -330" stroke="${O}" stroke-width="14"/><path d="M -166 -338 q 46 -18 100 0 q -10 18 -50 14 q -40 6 -50 -14 Z" fill="${O}"/><circle cx="-25" cy="-120" r="26" fill="#C9A35B" stroke="${O}" stroke-width="6"/><path d="M -25 -120 l 34 46 M 0 -72 h 30" stroke="${O}" stroke-width="10" stroke-linecap="round"/>${o.lock ? `<path d="M -262 -60 q -50 -60 10 -90" fill="none" stroke="#1C6FB7" stroke-width="14" stroke-linecap="round"/><rect x="-288" y="-74" width="52" height="40" rx="8" fill="#1C6FB7" stroke="${O}" stroke-width="5"/>` : ''}</g>`;
  }
  // The lock, large: three wheels showing `digits`; open 0..1 lifts its bar. Centre of the body (x, y).
  function lock(x, y, k, digits, o = {}) {
    const up = (o.open || 0) * 70;
    let s = `<g transform="translate(${n1(x)},${n1(y)}) scale(${k})"><g transform="translate(0,${n1(-up)})"><path d="M -130 -90 V -190 Q -130 -300 0 -300 Q 130 -300 130 -190 V -90" fill="none" stroke="${O}" stroke-width="58"/><path d="M -130 -90 V -190 Q -130 -300 0 -300 Q 130 -300 130 -190 V -90" fill="none" stroke="#B9C6D8" stroke-width="44"/></g>`;
    s += `<rect x="-270" y="-120" width="540" height="270" rx="44" fill="${o.fill || '#1C6FB7'}" stroke="${O}" stroke-width="8"/>`;
    digits.forEach((d, i) => {
      s += tile(-160 + i * 160, 15, 130, 180, d, { size: 120, rx: 20, ring: o.ring });
    });
    return s + '</g>';
  }
  // A code as tiles, its left edge at x, centred on y. o: { s (tile width), ring, fill, k(i) }
  const code = (x, y, digits, o = {}) => {
    const w = o.s || 92;
    return digits
      .map((d, i) =>
        Kit.group(
          o.k ? o.k(i) : 1,
          tile(x + w / 2 + i * (w + 8), y, w, w * 1.2, d, {
            size: w * 0.78,
            ring: o.ring,
            fill: o.fill,
          }),
        ),
      )
      .join('');
  };
  // A glass of juice, its foot at (x, y), h tall.
  const juice = (x, y, h, col) =>
    `<g transform="translate(${x},${y}) scale(${(h / 200).toFixed(3)})"><path d="M -62 -200 L -46 0 H 46 L 62 -200 Z" fill="#FFFFFF" stroke="${O}" stroke-width="7" stroke-linejoin="round"/><path d="M -55 -150 L -43 -5 H 43 L 55 -150 Z" fill="${col}"/><path d="M -62 -200 L -46 0 H 46 L 62 -200" fill="none" stroke="${O}" stroke-width="7" stroke-linejoin="round"/><path d="M 10 -60 L 46 -250 h 36" fill="none" stroke="#C23B3B" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const COIN = (v) => (v === 'H' ? '#E6C25A' : '#DCE2EA');
  const JUICE = { M: '#F6B04A', G: '#A9DDBF', L: '#F7E27A' };
  return { bike, lock, code, juice, COIN, JUICE };
})();
