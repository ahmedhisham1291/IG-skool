// Mishmish, the shop cat: a ginger street cat of Cairo with opinions. Drawn side-on, feet at
// (0, 0), about 100 units tall when sitting; faces +x (flip for -x).
// States: sit, sleep (curled up, Zzz), walk, puff (startled, fur up), stretch.
window.Cat = (() => {
  const OUT = '#0A1A30',
    FUR = '#E8964A',
    FUR2 = '#C9732E',
    BELLY = '#F7D9B5';
  const f = (n) => n.toFixed(1);
  const st = (d, w, col, extra = '') =>
    `<path d="${d}" stroke="${OUT}" stroke-width="${w + 5}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"${extra}/>`;

  function eyes(o, t, x, y) {
    const bl = Cast.blink(t, 3.7, 1.1) > 0.8;
    if (o.sleep || bl)
      return `<path d="M ${x - 15} ${y} q 6 5 12 0 M ${x + 4} ${y} q 6 5 12 0" stroke="${OUT}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    const r = o.wide ? 9 : 7.5;
    const pupil = o.wide ? 2.2 : 3.2;
    const lk = o.look || 0;
    return [x - 9, x + 10]
      .map(
        (ex) =>
          `<ellipse cx="${ex}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="#B8E06A" stroke="${OUT}" stroke-width="3"/><ellipse cx="${ex + 1.5 + lk * 3}" cy="${y}" rx="${pupil}" ry="${r * 0.85}" fill="${OUT}"/><circle cx="${ex - 2}" cy="${y - 3}" r="1.8" fill="#fff"/>`,
      )
      .join('');
  }
  function head(o, t, x, y) {
    const tilt = o.tilt || 0;
    const ear = o.puff ? -6 : 0;
    return `<g transform="rotate(${tilt} ${x} ${y})">
      <path d="M ${x - 30} ${y - 12} L ${x - 26} ${y - 46 + ear} L ${x - 6} ${y - 30} Z" fill="${FUR}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M ${x + 6} ${y - 30} L ${x + 26} ${y - 46 + ear} L ${x + 30} ${y - 12} Z" fill="${FUR}" stroke="${OUT}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M ${x - 24} ${y - 22} L ${x - 23} ${y - 38 + ear} L ${x - 12} ${y - 29} Z" fill="#F2A9A0"/>
      <path d="M ${x + 12} ${y - 29} L ${x + 23} ${y - 38 + ear} L ${x + 24} ${y - 22} Z" fill="#F2A9A0"/>
      <ellipse cx="${x}" cy="${y}" rx="36" ry="31" fill="${FUR}" stroke="${OUT}" stroke-width="4"/>
      <path d="M ${x - 8} ${y - 30} l 3 10 M ${x} ${y - 31} l 0 11 M ${x + 8} ${y - 30} l -3 10" stroke="${FUR2}" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="${x}" cy="${y + 14}" rx="17" ry="11" fill="${BELLY}"/>
      ${eyes(o, t, x, y - 2)}
      <path d="M ${x - 4} ${y + 8} L ${x + 4} ${y + 8} L ${x} ${y + 13} Z" fill="#D9707A" stroke="${OUT}" stroke-width="2"/>
      ${o.mouth === 'O' ? `<ellipse cx="${x}" cy="${y + 20}" rx="5" ry="6" fill="#7A2A2A" stroke="${OUT}" stroke-width="2"/>` : `<path d="M ${x - 8} ${y + 17} q 4 5 8 0 q 4 5 8 0" stroke="${OUT}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`}
      <path d="M ${x - 20} ${y + 10} l -26 -4 M ${x - 20} ${y + 15} l -26 4 M ${x + 20} ${y + 10} l 26 -4 M ${x + 20} ${y + 15} l 26 4" stroke="${OUT}" stroke-width="1.6"/></g>`;
  }
  function svg(t, o = {}) {
    const state = o.state || 'sit';
    const sw = Math.sin(t * 2.2 + (o.seed || 0));
    let s = '';
    if (state === 'sleep') {
      const br = Math.sin(t * 2.4) * 2.5;
      s += `<ellipse cx="0" cy="${-30 - br / 2}" rx="${62 + br}" ry="${32 + br / 2}" fill="${FUR}" stroke="${OUT}" stroke-width="4"/>`;
      s += `<path d="M -40 -40 q 10 -16 24 -18 M -10 -58 q 8 -6 18 -4" stroke="${FUR2}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      s += st('M 50 -12 Q 74 -4 50 6 Q 10 14 -30 4', 13, FUR);
      s += head({ ...o, sleep: true }, t, -40, -34);
      const zz = (t * 0.6) % 1;
      s += `<g opacity="${f(1 - zz)}"><text x="${f(-20 + zz * 30)}" y="${f(-80 - zz * 50)}" font-family="Jost" font-weight="700" font-size="${f(26 + zz * 14)}" fill="#fff" stroke="${OUT}" stroke-width="2">z</text></g>`;
      s += `<g opacity="${f(1 - ((zz + 0.5) % 1))}"><text x="${f(-20 + ((zz + 0.5) % 1) * 30)}" y="${f(-80 - ((zz + 0.5) % 1) * 50)}" font-family="Jost" font-weight="700" font-size="${f(26 + ((zz + 0.5) % 1) * 14)}" fill="#fff" stroke="${OUT}" stroke-width="2">z</text></g>`;
    } else if (state === 'walk') {
      const ph = t * 2 * Math.PI * 1.6;
      const leg = (x, p, far) => {
        const a = Math.sin(ph + p) * 0.45;
        const fx = x + Math.sin(a) * 28,
          fy = -Math.max(0, Math.sin(ph + p)) * 6;
        return st(`M ${x} -40 L ${f(fx)} ${f(fy)}`, 11, far ? FUR2 : FUR);
      };
      s += leg(-30, Math.PI, true) + leg(34, 0, true);
      s += st(`M -52 -52 Q -84 ${f(-70 + sw * 10)} -74 ${f(-108 + sw * 8)}`, 12, FUR);
      s += `<ellipse cx="0" cy="-52" rx="58" ry="24" fill="${FUR}" stroke="${OUT}" stroke-width="4"/>`;
      s += `<path d="M -26 -72 l 6 14 M -8 -75 l 4 14 M 10 -75 l 2 14" stroke="${FUR2}" stroke-width="5" stroke-linecap="round"/>`;
      s += leg(-38, 0, false) + leg(40, Math.PI, false);
      s += head(o, t, 58, -78);
    } else {
      // sit (also puff and stretch)
      const puff = o.puff ? 1.12 : 1;
      s += st(
        `M -26 -8 Q -78 -10 -70 ${f(-46 + sw * 8)} Q -66 ${f(-70 + sw * 6)} -50 ${f(-74 + sw * 4)}`,
        13,
        FUR,
      );
      s += `<path d="M -36 0 Q -44 -60 -6 -78 Q 30 -80 34 -40 Q 36 -6 30 0 Z" fill="${FUR}" stroke="${OUT}" stroke-width="4" transform="scale(${puff})"/>`;
      if (o.puff)
        s += `<path d="M -44 -30 l -10 -4 M -42 -50 l -10 -8 M -30 -70 l -6 -10 M 34 -20 l 10 -2 M 36 -44 l 10 -6" stroke="${OUT}" stroke-width="3" stroke-linecap="round"/>`;
      s += `<path d="M -4 -64 Q 10 -40 4 -6" stroke="${BELLY}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
      s += `<ellipse cx="-2" cy="-4" rx="11" ry="7" fill="${FUR}" stroke="${OUT}" stroke-width="3.5"/><ellipse cx="20" cy="-4" rx="11" ry="7" fill="${FUR}" stroke="${OUT}" stroke-width="3.5"/>`;
      s += head(o, t, 8, -104);
    }
    return `<g transform="scale(${o.flip ? -1 : 1},1)">${s}</g>`;
  }
  // The cat standing at (x, z) on a surface y, H world units tall (sitting height).
  function at(C, x, z, H, t, o = {}) {
    const foot = C.P(x, o.y || 0, z),
      k = (C.F * H) / foot.z / 140;
    const sh = `<ellipse cx="${f(foot.x)}" cy="${f(foot.y)}" rx="${f(k * 70)}" ry="${f(k * 12)}" fill="${OUT}" opacity="0.25" filter="url(#soft)"/>`;
    const hop = o.hop ? -Math.abs(o.hop) : 0;
    return {
      z: foot.z - (o.front || 0),
      svg: `${sh}<g transform="translate(${f(foot.x)},${f(foot.y + hop * k)}) scale(${k.toFixed(4)})">${svg(t, o)}</g>`,
      head: { x: foot.x + (o.flip ? -1 : 1) * 10 * k, y: foot.y - 130 * k },
      k,
    };
  }
  return { svg, at };
})();
