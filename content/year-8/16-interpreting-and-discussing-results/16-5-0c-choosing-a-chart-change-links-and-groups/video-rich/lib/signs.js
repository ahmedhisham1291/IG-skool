// A class written sign by sign, centred at x: parts [[text, time, box], ...], where box is
// [from, to, tint, colour] and puts a frame round that sign.
window.Signs = (t, x, y, size, col, parts) => {
  const W = Work;
  const ws = parts.map(([txt]) => HUD.tw(txt, size) + size * (/[<≤]/.test(txt) ? 0.54 : 0.18));
  let cx = x - ws.reduce((p, w) => p + w, 0) / 2;
  return parts
    .map(([txt, at, box], i) => {
      const mx = cx + ws[i] / 2;
      cx += ws[i];
      const frame = box
        ? St.g(
            W.fadeIn(t, box[0]) * (1 - W.fadeIn(t, box[1])),
            `<rect x="${(mx - size * 0.47).toFixed(1)}" y="${(y - size * 0.86).toFixed(1)}" width="${(size * 0.94).toFixed(1)}" height="${(size * 1.1).toFixed(1)}" rx="${(size * 0.2).toFixed(1)}" fill="${box[2]}" stroke="${box[3]}" stroke-width="6"/>`,
          )
        : '';
      return frame + St.g(W.fadeIn(t, at), HUD.T(mx, y, txt, { size, fill: col }));
    })
    .join('');
};
