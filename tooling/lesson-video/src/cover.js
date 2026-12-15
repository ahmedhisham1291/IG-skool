/* Lesson video layout check: is a text hidden under a filled shape? Runs inside the capture page.
 *
 * Paint order on the stage: the 'under' SVG layer, then the HTML layer (texts and boxes, an element
 * made later on top of one made earlier), then the 'over' SVG layer, where shapes go by default.
 * So a filled shape on the default layer hides any label inside it. layout.js reports it as
 * text_under_shape.
 */
(function () {
  'use strict';
  // A fill painted above text at this opacity or more hides it; a fill over this share of the
  // text's glyph box is reported.
  const COVERING = 0.5;
  const COVERED_SHARE = 0.05;

  // The alpha of a computed colour: 1 for a plain colour, a for rgba(..., a), 0 for none.
  function colourAlpha(c) {
    if (!c || c === 'none' || c === 'transparent') return 0;
    const m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(c);
    return m ? parseFloat(m[1]) : 1;
  }

  // s: { el, level: 'under' | 'html' | 'over' }; textEl: the text's (or box label's) element.
  function paintedAbove(s, textEl) {
    if (s.level !== 'html') return s.level === 'over';
    return (
      !s.el.contains(textEl) &&
      Boolean(textEl.compareDocumentPosition(s.el) & Node.DOCUMENT_POSITION_FOLLOWING)
    );
  }

  // The share of a glyph box r that a fill covers, sampled on a grid. An SVG shape is tested
  // against its real outline, so a label near a circle's edge is not caught by its box.
  function coveredShare(s, r) {
    const inv = s.level === 'html' ? null : s.el.getScreenCTM().inverse();
    const NX = 24;
    const NY = 6;
    let n = 0;
    for (let i = 0; i < NX; i++)
      for (let j = 0; j < NY; j++) {
        const x = r.x + ((i + 0.5) * (r.x2 - r.x)) / NX;
        const y = r.y + ((j + 0.5) * (r.y2 - r.y)) / NY;
        if (inv) {
          if (s.el.isPointInFill(new DOMPoint(x, y).matrixTransform(inv))) n++;
        } else if (x > s.r.x && x < s.r.x2 && y > s.r.y && y < s.r.y2) n++;
      }
    return n / (NX * NY);
  }

  // The share of glyph box r hidden by solid s ({ el, level, alpha, r }), or 0 when s is
  // see-through, painted below the text, or covers too little of it.
  function hiddenShare(s, textEl, r) {
    if (s.alpha < COVERING || !paintedAbove(s, textEl)) return 0;
    const share = coveredShare(s, r);
    return share >= COVERED_SHARE ? share : 0;
  }

  window.__lessonVideoKit.cover = { colourAlpha, hiddenShare };
})();
