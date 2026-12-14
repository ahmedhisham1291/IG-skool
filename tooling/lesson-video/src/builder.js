/* Lesson video scene builder: the items a scene file draws with, and the clock hooks the
 * renderer calls (window.__loadScene, window.__setTime). Built on runtime.js. */
(function () {
  'use strict';
  const kit = window.__lessonVideoKit;
  const { W, H, COLORS, col, EASE, clamp01, r2, put, svgEl, html, rich, Item } = kit;

  class SceneBuilder {
    constructor(root, duration, length, anchors, scripted) {
      this.root = root;
      this.D = duration;
      this.L = length;
      // Script seconds to scene seconds (timing.mjs, timeMap; inlined by page.mjs).
      this.scripted = scripted || [];
      // Every time s.said answered: steps near one of them are timed by words (layout.js).
      this.saidTimes = [];
      this.time = window.__timeMap(
        anchors || [
          [0, 0],
          [duration, length],
        ],
      );
      this.items = [];
      this.frameHooks = [];
      this.under = svgEl('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: 'layer' });
      this.layer = html('div', 'layer');
      this.over = svgEl('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, class: 'layer' });
      root.append(this.under, this.layer, this.over);
      this.C = COLORS;
    }
    // The script second at which the narration says `phrase` (its n-th time), for a step that
    // belongs with those words: .show(s.said('two goes in')). Unknown words stop the render.
    said(phrase, n = 1) {
      const t = window.__saidAt(this.scripted, phrase, n);
      this.saidTimes.push(t);
      return t;
    }
    // Progress of an animation that starts at cue t (script seconds) and lasts dur seconds.
    prog(now, t, dur, ease = 'inOut') {
      return EASE[ease](clamp01((now - this.time(t)) / dur));
    }
    // Sets a style ('left') or an attribute ('@cx') from a frame hook.
    set(el, prop, val) {
      put(el, prop, String(val));
    }
    onFrame(fn) {
      this.frameHooks.push(fn);
    }
    _htmlParent(o) {
      return o.parent ? o.parent.els[0].el : this.layer;
    }
    _svgParent(o) {
      if (o.parent) return o.parent.els[o.layer === 'under' ? 1 : 2].el;
      return o.layer === 'under' ? this.under : this.over;
    }
    group(o = {}) {
      const h = html('div', 'layer');
      h.style.transformOrigin = `${o.ox || 0}px ${o.oy || 0}px`;
      const gu = svgEl('g', {});
      const go = svgEl('g', {});
      (o.parent ? o.parent.els[0].el : this.layer).append(h);
      (o.parent ? o.parent.els[1].el : this.under).append(gu);
      (o.parent ? o.parent.els[2].el : this.over).append(go);
      const it = new Item(
        this,
        [
          { el: h, kind: 'group-html' },
          { el: gu, kind: 'group-svg' },
          { el: go, kind: 'group-svg' },
        ],
        { ...o, x: o.ox || 0, y: o.oy || 0, ox: o.ox || 0, oy: o.oy || 0 },
      );
      return it;
    }
    // Text or maths at (x, y). parts: a string or an array of strings shown as separate terms.
    _block(parts, o, math) {
      const list = Array.isArray(parts) ? parts : [parts];
      const font = o.font || (math ? 'math' : 'inter');
      const size = o.size || (math ? 64 : 36);
      const el = html('div', 'txt ' + font, {
        left: o.x + 'px',
        top: o.y + 'px',
        fontSize: (math ? size / 1.21 : size) + 'px',
        fontWeight: String(o.weight || (font === 'jost' ? 500 : 400)),
        color: col(o.color || 'ink'),
        gap: (o.gap ?? 0.28) + 'em',
      });
      if (o.width) {
        el.style.width = o.width + 'px';
        el.style.whiteSpace = 'normal';
      }
      if (o.align) el.style.textAlign = o.align;
      this._htmlParent(o).append(el);
      const a =
        o.anchor === 'left'
          ? 'translate(0,-50%)'
          : o.anchor === 'right'
            ? 'translate(-100%,-50%)'
            : 'translate(-50%,-50%)';
      el.style.transform = a;
      const it = new Item(this, [{ el, kind: 'html' }], o);
      it.baseColors = { color: col(o.color || 'ink') };
      list.forEach((p, i) => {
        const span = html('span', 'part');
        span.innerHTML = rich(p, math);
        const pc = o.colors && o.colors[i];
        if (pc) span.style.color = col(pc);
        el.append(span);
        const pi = new Item(this, [{ el: span, kind: 'part' }], {});
        pi.baseColors = { color: col(pc || o.color || 'ink') };
        it.parts.push(pi);
      });
      return it;
    }
    math(parts, o = {}) {
      return this._block(parts, o, true);
    }
    text(parts, o = {}) {
      return this._block(parts, o, false);
    }
    // A text whose content is computed for each frame.
    live(fn, o = {}) {
      const it = this.text('', o);
      const span = it.parts[0].el;
      it.hooks.push((now, time) => {
        const v = fn(now, time);
        if (span.__c?.html === v) return;
        span.__c = { ...(span.__c || {}), html: v };
        span.innerHTML = rich(v, o.math);
        kit.dirty.mark();
      });
      return it;
    }
    // An integer that counts from a to b, starting at cue t.
    count(a, b, t, dur, o = {}) {
      return this.live((now) => {
        const v = Math.round(a + (b - a) * this.prog(now, t, dur, 'out'));
        return (o.prefix || '') + (v < 0 ? '−' + -v : String(v)) + (o.suffix || '');
      }, o);
    }
    // A rounded box drawn in HTML (factor blocks, cards).
    box(o = {}) {
      const el = html('div', 'box', {
        left: o.x + 'px',
        top: o.y + 'px',
        width: (o.w ?? 96) + 'px',
        height: (o.h ?? 96) + 'px',
        borderRadius: (o.radius ?? 20) + 'px',
        borderWidth: (o.stroke ?? 3) + 'px',
        borderColor: col(o.color || 'ink'),
        background: col(o.fill || 'surface'),
        color: col(o.textColor || o.color || 'ink'),
        fontSize: (o.size || 52) / 1.21 + 'px',
      });
      el.style.transform = 'translate(-50%,-50%)';
      if (o.label !== undefined) el.innerHTML = rich(o.label, o.math !== false);
      this._htmlParent(o).append(el);
      const it = new Item(this, [{ el, kind: 'html' }], o);
      it.colorProps = ['border-color', 'color'];
      it.baseColors = {
        'border-color': col(o.color || 'ink'),
        color: col(o.textColor || o.color || 'ink'),
        'background-color': col(o.fill || 'surface'),
      };
      return it;
    }
    block(label, x, y, o = {}) {
      return this.box({ ...o, label, x, y });
    }
    _svg(tag, attrs, o) {
      const el = svgEl(tag, {
        fill: col(o.fill || 'none'),
        stroke: o.stroke === null ? 'none' : col(o.color || 'ink'),
        'stroke-width': o.width ?? 3,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'stroke-dasharray': o.dash,
        ...attrs,
      });
      this._svgParent(o).append(el);
      const it = new Item(this, [{ el, kind: 'svg' }], o);
      it.drawEls = [el];
      it.colorProps = ['stroke'];
      it.baseColors = { stroke: col(o.color || 'ink'), fill: col(o.fill || '#FFFFFF') };
      return it;
    }
    line(x1, y1, x2, y2, o = {}) {
      return this._svg(
        'line',
        { x1, y1, x2, y2 },
        { x: (x1 + x2) / 2, y: (y1 + y2) / 2, ox: (x1 + x2) / 2, oy: (y1 + y2) / 2, ...o },
      );
    }
    path(d, o = {}) {
      return this._svg('path', { d }, o);
    }
    circle(cx, cy, r, o = {}) {
      return this._svg('circle', { cx, cy, r }, { x: cx, y: cy, ox: cx, oy: cy, ...o });
    }
    ellipse(cx, cy, rx, ry, o = {}) {
      return this._svg(
        'path',
        { d: `M ${cx} ${cy - ry} A ${rx} ${ry} 0 1 1 ${cx - 0.01} ${cy - ry}` },
        { ox: cx, oy: cy, ...o },
      );
    }
    rect(x, y, w, h, o = {}) {
      const rr = o.radius || 0;
      const d =
        `M ${x + rr} ${y} H ${x + w - rr} A ${rr} ${rr} 0 0 1 ${x + w} ${y + rr} V ${y + h - rr} A ${rr} ${rr} 0 0 1 ${x + w - rr} ${y + h}` +
        ` H ${x + rr} A ${rr} ${rr} 0 0 1 ${x} ${y + h - rr} V ${y + rr} A ${rr} ${rr} 0 0 1 ${x + rr} ${y} Z`;
      return this._svg('path', { d }, { ox: x + w / 2, oy: y + h / 2, ...o });
    }
    dot(cx, cy, o = {}) {
      return this.circle(cx, cy, o.r || 9, { fill: o.color || 'ink', stroke: null, ...o });
    }
    // A path with an arrow head that appears when the stroke reaches its end.
    arrow(d, o = {}) {
      const g = svgEl('g', {});
      this._svgParent(o).append(g);
      const c = col(o.color || 'ink');
      const p = svgEl('path', {
        d,
        fill: 'none',
        stroke: c,
        'stroke-width': o.width ?? 3,
        'stroke-linecap': 'round',
      });
      g.append(p);
      const len = p.getTotalLength();
      const end = p.getPointAtLength(len);
      const pre = p.getPointAtLength(Math.max(0, len - 6));
      const ang = Math.atan2(end.y - pre.y, end.x - pre.x);
      const hs = o.head || 16;
      const pt = (a) => `${end.x + hs * Math.cos(ang + a)} ${end.y + hs * Math.sin(ang + a)}`;
      const head = svgEl('path', {
        d: `M ${pt(Math.PI * 0.82)} L ${end.x} ${end.y} L ${pt(-Math.PI * 0.82)}`,
        fill: 'none',
        stroke: c,
        'stroke-width': o.width ?? 3,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      });
      g.append(head);
      const it = new Item(this, [{ el: g, kind: 'svg' }], o);
      it.drawEls = [p];
      it.paintEls = [p, head];
      it.head = head;
      it.colorProps = ['stroke'];
      it.baseColors = { stroke: c };
      return it;
    }
    // Bounds of an item in canvas pixels, as laid out before any animation.
    // sel picks an element inside the item, such as '.msupsub' for the index of a power.
    bounds(item, sel) {
      const st = this.root.getBoundingClientRect();
      const s = st.width / W;
      const r = (sel ? item.el.querySelector(sel) : item.el).getBoundingClientRect();
      const x = (r.left - st.left) / s;
      const y = (r.top - st.top) / s;
      const w = r.width / s;
      const h = r.height / s;
      return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, x2: x + w, y2: y + h };
    }
  }

  // Captions: cues are [{ start, end, text }] in scene seconds.
  let captionEl = null;
  let cues = [];
  let current = null;
  let length = 1;

  // The drawing parts in shapes.js extend this builder.
  kit.SceneBuilder = SceneBuilder;

  window.lessonVideo = (scenes) => {
    window.__scenes = scenes;
  };

  window.__loadScene = (index, duration, len, sceneCues, showCaptions, anchors, scripted) => {
    const stage = document.getElementById('stage');
    stage.innerHTML = '';
    captionEl = document.getElementById('caption');
    captionEl.style.display = showCaptions ? '' : 'none';
    captionEl.__c = {};
    cues = sceneCues || [];
    length = len;
    const sc = new SceneBuilder(stage, duration, len, anchors, scripted);
    window.__scenes[index](sc);
    current = sc;
    kit.scene = sc;
    return sc.items.length;
  };

  window.__setTime = (now) => {
    kit.dirty.take();
    const sc = current;
    const fade = Math.min(1, now / 0.3, (length - now) / 0.4);
    put(document.getElementById('stage'), 'opacity', String(r2(Math.max(0, fade))));
    for (const it of sc.items) it.update(now, sc.time);
    for (const h of sc.frameHooks) h(now, sc.time);
    const cue = cues.find((c) => now >= c.start && now < c.end);
    put(captionEl, 'text', cue ? cue.text : '');
    return kit.dirty.take();
  };
})();
