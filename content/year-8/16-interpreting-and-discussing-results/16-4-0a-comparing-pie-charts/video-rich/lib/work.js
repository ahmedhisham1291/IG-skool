// The maths on screen, in an exam-paper style: a white sheet with hairlines and ink text, a
// heading line and the exam question box with its marks.
window.Work = (() => {
  const { ease, prog } = K;
  const { T, esc } = HUD;
  const INK = '#0F2542',
    INK2 = '#4A5D78', // muted ink on white (AA on #FFFFFF)
    LINE = '#DCE2EA',
    BRASS = '#C9A35B',
    BRASS_D = '#8A6A24',
    SKY_D = '#1C6FB7',
    RED_D = '#B23434',
    GREEN_D = '#0E7A5B',
    PAPER = '#FFFFFF';
  const f = (n) => n.toFixed(1);
  const fadeIn = (t, a, d = 0.4) => ease.out(prog(t, a, d));

  // A sheet of paper: white, hairline edge, a soft shadow below.
  function sheet(x, y, w, h, k = 1, o = {}) {
    if (k <= 0) return '';
    return `<g opacity="${k.toFixed(3)}" transform="translate(0,${f((1 - k) * 16)})">
      <rect x="${x + 4}" y="${y + 8}" width="${w}" height="${h}" rx="20" fill="#0A1A30" opacity="0.16"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${o.fill || PAPER}" stroke="${LINE}" stroke-width="2"/></g>`;
  }
  // A heading line on a sheet: small muted label, then the question in ink.
  function head(x, y, label, text, k, o = {}) {
    if (k <= 0) return '';
    return `<g opacity="${k.toFixed(3)}">${label ? T(x, y, label, { anchor: 'start', fam: 'Inter', weight: 500, size: 26, fill: INK2 }) : ''}
      ${T(x, y + (label ? 48 : 0), text, { anchor: 'start', size: o.size || 40, fill: INK })}</g>`;
  }

  // The exam question box: number, question, marks in brackets on the right, answer line.
  function examBox(t, o) {
    const k = fadeIn(t, o.a, 0.5);
    if (k <= 0) return '';
    const { x, y, w } = o;
    let s = `<g opacity="${k.toFixed(3)}">`;
    s += T(x, y, o.num, { anchor: 'start', size: 40, fill: INK });
    s += T(x + 56, y, o.q, { anchor: 'start', fam: 'Inter', weight: 500, size: 36, fill: INK });
    s += T(x + w, y + 64, o.marks, {
      anchor: 'end',
      fam: 'Inter',
      weight: 500,
      size: 30,
      fill: INK2,
    });
    s += `<path d="M ${x + 56} ${y + 70} H ${x + w - 90}" stroke="${LINE}" stroke-width="2" stroke-dasharray="3 7"/>`;
    s += '</g>';
    return s;
  }
  return {
    sheet,
    head,
    examBox,
    INK,
    INK2,
    LINE,
    BRASS,
    BRASS_D,
    SKY_D,
    RED_D,
    GREEN_D,
    fadeIn,
    esc,
  };
})();
