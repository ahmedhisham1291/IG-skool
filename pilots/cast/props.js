/* Cast rig, the things the kids hold and use: an answer card (in one hand or held with both at
 * the chest), a few small objects, a school chair and a desk. Drawn in the same ink line as the
 * kids, with the design colours. All sizes follow the character's own body. */
/* global window */
(function () {
  'use strict';
  const { f, at, shade, OUT } = window.CastRig;
  const INK = '#0F2542',
    CARD = '#FFFFFF',
    BRASS = '#C9A35B';

  const label = (text, x, y, size, color = INK) =>
    `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" dominant-baseline="central" font-family="Jost" font-weight="700" font-size="${f(size)}" fill="${color}">${String(
      text,
    )
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')}</text>`;
  const cardSvg = (x, y, w, h, text, tone) =>
    `<rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(h * 0.16)}" fill="${CARD}" stroke="${OUT}" stroke-width="3.5"/>` +
    `<rect x="${f(x - w / 2 + 6)}" y="${f(y + h / 2 - 9)}" width="${f(w - 12)}" height="3" rx="1.5" fill="${tone || BRASS}"/>` +
    label(text, x, y - 2, Math.min(h * 0.56, (w * 1.5) / Math.max(1, String(text).length)));

  // Small objects for a hand of kind 'item': props.item names one, props.svg draws your own
  // (centred on 0,0, about 40 units across).
  const ITEMS = {
    box: () =>
      `<rect x="-26" y="-20" width="52" height="40" rx="4" fill="#D9A55E" stroke="${OUT}" stroke-width="3"/><path d="M -26 -6 H 26 M 0 -20 V 20" stroke="#B07E3C" stroke-width="3"/><rect x="-8" y="-20" width="16" height="40" fill="#E9C48A" opacity="0.6"/>`,
    ball: () =>
      `<circle r="17" fill="#FFFFFF" stroke="${OUT}" stroke-width="3"/><path d="M 0 -6 l 6 4 l -2 7 h -8 l -2 -7 Z" fill="${INK}"/><path d="M 0 -6 V -16 M 6 -2 L 15 -6 M 4 5 L 9 13 M -4 5 L -9 13 M -6 -2 L -15 -6" stroke="${INK}" stroke-width="2"/>`,
    book: () =>
      `<rect x="-17" y="-22" width="34" height="44" rx="3" fill="#1C6FB7" stroke="${OUT}" stroke-width="3"/><rect x="-11" y="-14" width="22" height="9" rx="2" fill="#FFFFFF"/><path d="M -13 18 H 15" stroke="#FFFFFF" stroke-width="3"/>`,
    apple: () =>
      `<circle r="14" fill="#D64541" stroke="${OUT}" stroke-width="3"/><path d="M 0 -13 q 2 -8 7 -10" stroke="${OUT}" stroke-width="3" fill="none"/><ellipse cx="8" cy="-19" rx="6" ry="3" fill="#2E9E5B" stroke="${OUT}" stroke-width="2"/>`,
    ruler: () =>
      `<rect x="-30" y="-6" width="60" height="12" rx="2" fill="${BRASS}" stroke="${OUT}" stroke-width="3"/><path d="M -22 -6 v 5 M -12 -6 v 7 M -2 -6 v 5 M 8 -6 v 7 M 18 -6 v 5" stroke="${OUT}" stroke-width="2"/>`,
  };

  function inHand(kind, c, b, r, props) {
    if (kind === 'card') {
      const w = props.cardW || 86,
        h = w * 0.66;
      const p = at(c, b, r + h * 0.42);
      return cardSvg(p[0], p[1], w, h, props.card ?? '?', props.cardTone);
    }
    const draw = props.svg ? () => props.svg : ITEMS[props.item] || ITEMS.ball;
    const p = at(c, b, r * 1.6);
    return `<g transform="translate(${f(p[0])} ${f(p[1])})">${draw()}</g>`;
  }

  // A card held with both hands in front of the chest (pose.card: text, or { text, tone }).
  function chest(def, F, card, turn) {
    const B = def.body,
      w = B.shoulders * 1.18,
      h = w * 0.64;
    const x = Math.sin((turn * Math.PI) / 180) * B.shoulders * 0.28,
      y = F.shoulderY + B.torso * 0.5;
    const o = typeof card === 'object' ? card : { text: card };
    return cardSvg(x, y, w, h, o.text, o.tone);
  }

  // A school chair under a sitting character: front view (turn 0) or side view (turn 90).
  function chair(def, turn) {
    const B = def.body,
      seat = -(B.foot + B.shin) + 2,
      shell = '#5B7BA6',
      metal = '#8C99AB';
    const leg = (x0, x1) =>
      `<path d="M ${f(x0)} ${f(seat + 6)} L ${f(x1)} 0" stroke="${OUT}" stroke-width="8" stroke-linecap="round"/><path d="M ${f(x0)} ${f(seat + 6)} L ${f(x1)} 0" stroke="${metal}" stroke-width="4" stroke-linecap="round"/>`;
    if (Math.abs(turn) >= 60) {
      const s = Math.sign(turn),
        back = -s * B.thigh * 0.35,
        front = s * B.thigh * 0.95;
      return (
        leg(back, back - s * 6) +
        leg(front, front + s * 6) +
        `<path d="M ${f(back)} ${f(seat)} L ${f(front)} ${f(seat)}" stroke="${OUT}" stroke-width="13" stroke-linecap="round"/><path d="M ${f(back)} ${f(seat)} L ${f(front)} ${f(seat)}" stroke="${shell}" stroke-width="8" stroke-linecap="round"/>` +
        `<path d="M ${f(back)} ${f(seat)} L ${f(back - s * 8)} ${f(seat - B.torso * 0.95)}" stroke="${OUT}" stroke-width="15" stroke-linecap="round"/><path d="M ${f(back)} ${f(seat)} L ${f(back - s * 8)} ${f(seat - B.torso * 0.95)}" stroke="${shell}" stroke-width="10" stroke-linecap="round"/>`
      );
    }
    const w = B.shoulders * 1.55;
    return (
      `<rect x="${f(-w / 2)}" y="${f(seat - B.torso * 1.05)}" width="${f(w)}" height="${f(B.torso * 0.7)}" rx="12" fill="${shell}" stroke="${OUT}" stroke-width="3.5"/>` +
      `<path d="M ${f(-w * 0.3)} ${f(seat - B.torso * 0.36)} V ${f(seat)} M ${f(w * 0.3)} ${f(seat - B.torso * 0.36)} V ${f(seat)}" stroke="${metal}" stroke-width="6"/>` +
      leg(-w * 0.44, -w * 0.52) +
      leg(w * 0.44, w * 0.52) +
      `<rect x="${f(-w * 0.56)}" y="${f(seat - 4)}" width="${f(w * 1.12)}" height="12" rx="6" fill="${shade(shell, -0.15)}" stroke="${OUT}" stroke-width="3"/>`
    );
  }

  // A desk in front of a sitting character (front view) or beside it (side view, toward +x).
  function desk(def, o = {}) {
    const B = def.body,
      seat = -(B.foot + B.shin),
      top = seat - B.torso * 0.42,
      wood = '#C99A5E',
      edge = '#8A6A24';
    if (o.side) {
      const x0 = B.thigh * 0.75,
        x1 = x0 + (o.width || 150);
      return (
        `<path d="M ${f(x0 + 10)} ${f(top)} V 0 M ${f(x1 - 10)} ${f(top)} V 0" stroke="${OUT}" stroke-width="9"/><path d="M ${f(x0 + 10)} ${f(top)} V 0 M ${f(x1 - 10)} ${f(top)} V 0" stroke="#8C99AB" stroke-width="5"/>` +
        `<rect x="${f(x0)}" y="${f(top - 6)}" width="${f(x1 - x0)}" height="14" rx="4" fill="${wood}" stroke="${OUT}" stroke-width="3.5"/>`
      );
    }
    const w = o.width || B.shoulders * 2.3,
      d = 22;
    return (
      `<path d="M ${f(-w / 2 + 12)} ${f(top - d)} H ${f(w / 2 - 12)} L ${f(w / 2)} ${f(top)} H ${f(-w / 2)} Z" fill="${shade(wood, 0.18)}" stroke="${OUT}" stroke-width="3.5" stroke-linejoin="round"/>` +
      `<rect x="${f(-w / 2)}" y="${f(top)}" width="${f(w)}" height="${f(-top + 2)}" rx="6" fill="${wood}" stroke="${OUT}" stroke-width="3.5"/>` +
      `<path d="M ${f(-w / 2 + 14)} ${f(top + 16)} H ${f(w / 2 - 14)}" stroke="${edge}" stroke-width="3" stroke-linecap="round" opacity="0.6"/>`
    );
  }

  // An object held in both hands (pose.hold: { item, x, y, size }), drawn between body and arms.
  function held(h) {
    const draw = h.svg ? () => h.svg : ITEMS[h.item] || ITEMS.ball;
    return `<g transform="translate(${f(h.x)} ${f(h.y)}) scale(${f(h.size || 1)})">${draw()}</g>`;
  }

  window.CastProps = { inHand, chest, held, chair, desk, items: Object.keys(ITEMS) };
})();
