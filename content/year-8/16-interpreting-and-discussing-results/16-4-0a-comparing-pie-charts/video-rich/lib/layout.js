// The teaching board that fills the frame (docs/RICH_VIDEO_LAYOUT.md): the board covers the
// whole width and the full height above the caption band; a kid appears only while doing
// something, as one small figure at an edge, over empty board space, and fades out after.
// Lesson-level: copy this file into a lesson's video-rich/lib/ and load it after lib/kids.js.
window.Board = (() => {
  const { ease, prog } = K;
  const f = (n) => n.toFixed(1);
  // The board's edges: 40 px margins, and the caption band (124 px) kept clear at the bottom.
  const B = { x0: 40, y0: 24, x1: 1880, y1: 944 };
  B.w = B.x1 - B.x0;
  B.h = B.y1 - B.y0;
  const fi = (t, a, d = 0.5) => (a == null ? 0 : ease.out(prog(t, a, d)));

  // The board: a cool paper wall with the white board on it; `label` is a small muted heading
  // at its top left, `k` fades the board in (1: shown).
  function board(t, o = {}) {
    const k = o.k ?? 1;
    let s = `<rect width="1920" height="1080" fill="#DDE4EC"/>`;
    s += `<g opacity="${k.toFixed(3)}"><rect x="${B.x0 + 5}" y="${B.y0 + 9}" width="${B.w}" height="${B.h}" rx="24" fill="#0A1A30" opacity="0.14"/>`;
    s += `<rect x="${B.x0}" y="${B.y0}" width="${B.w}" height="${B.h}" rx="24" fill="#FFFFFF" stroke="#C9D3DF" stroke-width="2"/>`;
    if (o.label)
      s += HUD.T(B.x0 + 48, B.y0 + 58, o.label, {
        anchor: 'start',
        fam: 'Inter',
        weight: 500,
        size: 32,
        fill: '#4A5D78',
      });
    return s + '</g>';
  }

  // One kid as a small figure: feet at (x, y), `h` px tall (default 230: about 7% of the frame
  // width, well under the 12-15% limit), shown from `a` to `out` with a short fade, so a kid is
  // only on the board while speaking, pointing, writing or reacting.
  function kid(t, id, pose, o) {
    const k = fi(t, o.a, 0.4) * (o.out == null ? 1 : 1 - fi(t, o.out, 0.4));
    if (k <= 0.001) return '';
    // The same kid moves the same way in a single still and in the whole video.
    const seed = Kids.ids.indexOf(id) + 1;
    const p = {
      ...(pose.gait ? {} : Cast.idle(t, seed)),
      blink: Cast.blink(t, 3.3 + seed * 0.4, seed * 0.7),
      ...pose,
      noShadow: true,
    };
    const h = o.h ?? 230,
      x = o.x,
      y = o.y ?? B.y1 - 6;
    const sc = h / Cast.get(id).height;
    const rise = (1 - k) * 24;
    return `<g opacity="${k.toFixed(3)}"><ellipse cx="${f(x)}" cy="${f(y - 4)}" rx="${f(h * 0.26)}" ry="${f(h * 0.05)}" fill="#0A1A30" opacity="0.16"/><g transform="translate(${f(x)},${f(y + rise)}) scale(${sc.toFixed(4)})">${Cast.draw(id, p)}</g></g>`;
  }
  return { B, board, kid, fi };
})();
