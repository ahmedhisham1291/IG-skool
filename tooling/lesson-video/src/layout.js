/* Lesson video layout check. Runs inside the capture page, never in an app.
 *
 * window.__layoutSteps() answers the scene seconds at which each step has fully appeared;
 * window.__layoutFindings() measures what is on screen now and answers what is wrong with it:
 * text over text, text partly over a filled shape, text under a filled shape painted above it,
 * a stroke through text, anything past the frame or under the caption band, and text smaller than
 * MIN_TEXT_PX. An item made with { allow: 'reason' } may overlap on purpose; its overlaps are
 * answered as allowed, with the reason.
 */
(function () {
  'use strict';
  const kit = window.__lessonVideoKit;
  const { colourAlpha, hiddenShare } = kit.cover;
  // Smallest text, in canvas pixels (1080 high): 26 px is 2.4% of the frame height, about 8 pt
  // when the video fills a phone held across.
  const MIN_TEXT_PX = 26;
  const VISIBLE = 0.2;

  function opacity(el) {
    let o = 1;
    for (let e = el; e && e.id !== 'stage'; e = e.parentElement || e.parentNode) {
      if (e.nodeType !== 1) break;
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
      o *= parseFloat(cs.opacity || '1');
    }
    return o;
  }

  const rectOf = (r) => ({ x: r.left, y: r.top, x2: r.right, y2: r.bottom });
  const union = (a, b) =>
    a
      ? {
          x: Math.min(a.x, b.x),
          y: Math.min(a.y, b.y),
          x2: Math.max(a.x2, b.x2),
          y2: Math.max(a.y2, b.y2),
        }
      : b;
  const shrink = (r, d) => ({ x: r.x + d, y: r.y + d, x2: r.x2 - d, y2: r.y2 - d });
  const meets = (a, b) => a.x < b.x2 && b.x < a.x2 && a.y < b.y2 && b.y < a.y2;
  const inside = (a, b) => a.x >= b.x - 1 && a.y >= b.y - 1 && a.x2 <= b.x2 + 1 && a.y2 <= b.y2 + 1;
  const name = (it) => {
    const shown = it.el.querySelectorAll ? it.el.querySelectorAll('.katex-html') : [];
    const raw = shown.length ? [...shown].map((k) => k.textContent).join(' ') : it.el.textContent;
    const t = (raw || '').replace(/\s+/g, ' ').trim();
    return t
      ? `"${t.slice(0, 40)}"`
      : `${it.el.tagName.toLowerCase()} at ${Math.round(it.x)},${Math.round(it.y)}`;
  };

  // Points along a drawn stroke, in page pixels, as far as it is drawn.
  function strokePoints(el) {
    if (typeof el.getTotalLength !== 'function') return [];
    const len = el.getTotalLength();
    const off = parseFloat(el.getAttribute('stroke-dashoffset') || '0');
    const drawn = el.__len ? Math.max(0, 1 - off / el.__len) : 1;
    const m = el.getScreenCTM();
    const pts = [];
    const n = Math.max(8, Math.ceil((len * drawn) / 6));
    for (let i = 0; i <= n; i++) {
      const p = el.getPointAtLength((len * drawn * i) / n);
      pts.push({ x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f });
    }
    return pts;
  }

  // What is on screen: texts (their visible parts), filled shapes and strokes.
  function shapes(sc, stageScale) {
    const texts = [];
    const solids = [];
    const strokes = [];
    // A box's own label, checked only for being hidden under a shape.
    const labels = [];
    for (const it of sc.items) {
      const { el, kind } = it.els[0];
      if (kind === 'part' || kind.startsWith('group')) continue;
      if (opacity(el) < VISIBLE) continue;
      // A wipe not yet half done (clip-path inset from the right) is not on screen yet.
      const clip = /inset\(\S+ ([\d.]+)%/.exec(el.style.clipPath || '');
      if (clip && Number(clip[1]) >= 50) continue;
      if (kind === 'html' && el.classList.contains('txt')) {
        let r = null;
        for (const p of it.parts)
          if (opacity(p.el) >= VISIBLE) r = union(r, rectOf(p.el.getBoundingClientRect()));
        if (!r || r.x2 - r.x < 1) continue;
        const scale = el.getBoundingClientRect().height / Math.max(1, el.offsetHeight);
        const math = el.classList.contains('math');
        const font = parseFloat(getComputedStyle(el).fontSize) * (math ? 1.21 : 1);
        // A line of text is 1.25 of its size high; the glyphs sit in the middle of it.
        const pad = math ? 0 : font * scale * 0.12;
        texts.push({
          it,
          r: { ...r, y: r.y + pad, y2: r.y2 - pad },
          size: (font * scale) / stageScale,
        });
      } else if (kind === 'html') {
        const alpha = opacity(el) * colourAlpha(getComputedStyle(el).backgroundColor);
        solids.push({ it, el, level: 'html', alpha, r: rectOf(el.getBoundingClientRect()) });
        if (el.textContent.trim()) {
          const range = document.createRange();
          range.selectNodeContents(el);
          labels.push({ it, r: rectOf(range.getBoundingClientRect()) });
        }
      } else {
        const els = it.paintEls || it.drawEls || [el];
        for (const d of els) {
          const cs = getComputedStyle(d);
          if (cs.visibility === 'hidden') continue;
          const filled = (d.getAttribute('fill') || 'none') !== 'none';
          if (filled)
            solids.push({
              it,
              el: d,
              level: sc.under.contains(d) ? 'under' : 'over',
              alpha:
                opacity(d) *
                parseFloat(d.getAttribute('fill-opacity') || '1') *
                colourAlpha(cs.fill),
              r: rectOf(d.getBoundingClientRect()),
            });
          if ((d.getAttribute('stroke') || 'none') !== 'none')
            strokes.push({ it, pts: strokePoints(d) });
        }
      }
    }
    return { texts, solids, strokes, labels };
  }

  window.__layoutFindings = () => {
    const sc = kit.scene;
    const frame = rectOf(document.getElementById('stage').getBoundingClientRect());
    // The stage ends where the caption band begins.
    const band = frame.y2;
    const scale = (frame.x2 - frame.x) / 1920;
    const { texts, solids, strokes, labels } = shapes(sc, scale);
    const found = [];
    const add = (rule, a, b, detail) => {
      const why = a.it.allow || (b && b.it.allow);
      found.push({
        rule,
        what: name(a.it) + (b ? ` / ${name(b.it)}` : ''),
        detail,
        allowed: why || null,
      });
    };
    // Text (or a box's label) under a fill painted above it: reported once, as hidden.
    // Only the covering shape's own reason allows this, such as a card meant to hide an answer.
    const under = (a, s) => {
      const share = hiddenShare(s, a.it.el, shrink(a.r, 2));
      if (!share) return false;
      found.push({
        rule: 'text_under_shape',
        what: `${name(a.it)} / ${name(s.it)}`,
        detail: `${Math.round(share * 100)}% covered`,
        allowed: s.it.allow || null,
      });
      return true;
    };
    for (const a of labels)
      for (const s of solids) if (s.it !== a.it && meets(shrink(a.r, 2), s.r)) under(a, s);
    texts.forEach((a, i) => {
      if (a.size < MIN_TEXT_PX - 0.5)
        found.push({
          rule: 'text_too_small',
          what: name(a.it),
          detail: `${a.size.toFixed(1)} px`,
          allowed: null,
        });
      for (const b of texts.slice(i + 1))
        if (meets(shrink(a.r, 2), shrink(b.r, 2))) add('text_over_text', a, b);
      for (const s of solids)
        if (s.it !== a.it && meets(shrink(a.r, 2), s.r) && !under(a, s) && !inside(a.r, s.r))
          add('text_over_shape', a, s);
      const core = shrink(a.r, 3);
      for (const s of strokes)
        if (s.pts.some((p) => p.x > core.x && p.x < core.x2 && p.y > core.y && p.y < core.y2))
          add('line_through_text', a, s);
    });
    const all = [
      ...texts,
      ...solids,
      ...strokes
        .filter((s) => s.pts.length)
        .map((s) => ({
          it: s.it,
          r: s.pts.reduce((r, p) => union(r, { x: p.x, y: p.y, x2: p.x, y2: p.y }), null),
        })),
    ];
    for (const a of all) {
      if (a.r.x < frame.x - 1 || a.r.x2 > frame.x2 + 1 || a.r.y < frame.y - 1)
        add('past_the_frame', a, null);
      else if (a.r.y2 > band + 1)
        add('under_the_caption_band', a, null, `${Math.round(a.r.y2 - band)} px`);
    }
    const seen = new Set();
    return found.filter((f) => {
      const k = `${f.rule}|${f.what}`;
      return seen.has(k) ? false : (seen.add(k), true);
    });
  };

  // Scene seconds at which each step has fully appeared (after its animation), in order.
  // Steps timed in plain seconds: a step that starts after the scene's opening set-up (its first
  // SETUP_S seconds, where a grid or a number line may build) and is
  // not within a moment of an s.said time (from WORDS_BEFORE_S before it to WORDS_AFTER_S after
  // it, which covers a step's own parts and a hide just before the next words). In script seconds.
  const SETUP_S = 3;
  const WORDS_BEFORE_S = 1;
  const WORDS_AFTER_S = 3;
  window.__plainSteps = () => {
    const sc = kit.scene;
    const found = [];
    for (const it of sc.items) {
      const tracks = [
        it.op,
        it.dx,
        it.dy,
        it.sc_,
        it.rot,
        it.dr,
        it.wp,
        ...Object.values(it.colors),
      ];
      for (const tr of tracks)
        if (tr)
          for (const g of tr.segs)
            if (
              g.t > SETUP_S &&
              !sc.saidTimes.some((v) => g.t >= v - WORDS_BEFORE_S && g.t <= v + WORDS_AFTER_S)
            )
              found.push({
                rule: 'plain_seconds_step',
                what: name(it),
                detail: `${g.t} s in the script`,
                allowed: it.allow,
              });
    }
    const seen = new Set();
    return found.filter((f) => (seen.has(f.what) ? false : (seen.add(f.what), true)));
  };

  // Each moment is moved past any animation still running then, so nothing is caught mid-way.
  window.__layoutSteps = () => {
    const sc = kit.scene;
    const spans = [];
    for (const it of sc.items) {
      const tracks = [
        it.op,
        it.dx,
        it.dy,
        it.sc_,
        it.rot,
        it.dr,
        it.wp,
        ...Object.values(it.colors),
      ];
      for (const tr of tracks)
        if (tr) for (const g of tr.segs) spans.push([sc.time(g.t), sc.time(g.t) + g.dur]);
    }
    const settle = (t) => {
      for (let moved = true; moved;) {
        moved = false;
        for (const [a, b] of spans)
          if (a <= t && t < b + 0.04) {
            t = b + 0.05;
            moved = true;
          }
      }
      return Math.round(t * 100) / 100;
    };
    const last = sc.L - 0.45;
    const times = [0.4, ...spans.map(([, b]) => b + 0.05), last].map(settle);
    return [...new Set(times)]
      .filter((t) => t >= 0.4 && t <= last)
      .sort((a, b) => a - b)
      .filter((t, i, a) => i === 0 || t - a[i - 1] >= 0.1);
  };
})();
