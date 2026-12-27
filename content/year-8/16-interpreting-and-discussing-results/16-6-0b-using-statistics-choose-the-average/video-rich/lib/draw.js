// The lesson's small pictures, in the shared flat style: a friend, a shoe on its box, the
// kitchen, an envelope, a piece of cake and the cat.
window.Draw = (() => {
  const OUT = '#0A1A30';
  const st = `stroke="${OUT}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const place = (x, y, z, s, r = 0) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${z.toFixed(3)})">${s}</g>`;
  // A friend seen from the front, 150 wide and 230 high, standing on y; no face, the money matters.
  const TOPS = ['#E07A5F', '#3E8FC7', '#6BAA75', '#C9A35B', '#8E7CC3', '#D2584A', '#4FA3A5'];
  const SKIN = ['#B97A4B', '#E0B08A', '#8A5A3A', '#C98F62', '#A66B42', '#DDA77B', '#9A6540'];
  const friend = (x, y, z, i, o = {}) =>
    place(
      x,
      y,
      z,
      (i % 2
        ? `<path d="M -58 -176 Q -78 -100 -62 -84 H 62 Q 78 -100 58 -176 Z" fill="#2B2320" ${st}/>`
        : '') +
        `<path d="M -66 0 V -70 Q -66 -118 0 -118 Q 66 -118 66 -70 V 0 Z" fill="${TOPS[i % 7]}" ${st}/><circle cy="-164" r="52" fill="${SKIN[i % 7]}" ${st}/>` +
        `<path d="M -52 -168 Q -54 -226 0 -224 Q 54 -226 52 -168 Q 26 -200 -52 -168 Z" fill="#2B2320" ${st}/>` +
        `<circle cx="-18" cy="-158" r="5" fill="${OUT}"/><circle cx="18" cy="-158" r="5" fill="${OUT}"/><path d="M -14 -136 q 14 ${o.sad ? -10 : 12} 28 0" fill="none" ${st}/>`,
    );
  // A shoe on its box; the size is on the box. on: a colour for the box.
  const shoe = (x, y, z, n, on) =>
    place(
      x,
      y,
      z,
      `<rect x="-90" y="-110" width="180" height="110" rx="10" fill="${on || '#E9DFC8'}" ${st}/>${HUD.T(0, -32, String(n), { size: 76 })}` +
        `<path d="M -74 -118 V -176 Q -52 -166 -34 -182 Q -8 -148 40 -144 Q 78 -140 78 -118 Z" fill="#3E8FC7" ${st}/><path d="M -80 -118 H 84" ${st} stroke-width="12"/><path d="M -28 -168 l 14 -12 M -12 -156 l 14 -12" ${st}/>`,
    );
  // The kitchen: tiles, a shelf and a table.
  const kitchen = () => {
    let s = `<rect x="42" y="26" width="1836" height="916" fill="#F4EFE6"/>`;
    for (let i = 0; i < 9; i++)
      s += `<path d="M ${42 + i * 230} 26 V 700" stroke="#E6DDCC" stroke-width="4"/>`;
    for (let j = 0; j < 3; j++)
      s += `<path d="M 42 ${230 + j * 230} H 1878" stroke="#E6DDCC" stroke-width="4"/>`;
    return s + `<rect x="42" y="760" width="1836" height="182" fill="#D9BC8F"/>`;
  };
  const envelope = (x, y, z, txt) =>
    place(
      x,
      y,
      z,
      `<rect x="-130" y="-80" width="260" height="160" rx="12" fill="#FFFDF5" ${st}/><path d="M -130 -74 L 0 20 L 130 -74" fill="none" ${st}/><circle cy="26" r="46" fill="#F0D48F" ${st}/>${HUD.T(0, 44, txt, { size: 52 })}`,
    );
  const cake = (x, y, z) =>
    place(
      x,
      y,
      z,
      `<ellipse cy="6" rx="150" ry="22" fill="#FFFFFF" ${st}/><path d="M -104 0 V -84 L 104 -84 V 0 Z" fill="#F0D48F" ${st}/><path d="M -104 -44 H 104" stroke="#D2584A" stroke-width="14"/><path d="M -110 -84 Q -110 -118 -70 -116 Q 0 -140 76 -114 Q 112 -112 110 -84 Q 84 -64 62 -84 Q 34 -60 8 -84 Q -20 -62 -46 -84 Q -76 -62 -110 -84 Z" fill="#FFF6EE" ${st}/><circle cy="-134" r="20" fill="#D2584A" ${st}/>`,
    );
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
  return { friend, shoe, kitchen, envelope, cake, cat, place };
})();
