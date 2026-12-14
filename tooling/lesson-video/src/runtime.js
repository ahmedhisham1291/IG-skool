/* Lesson video runtime. Runs inside the capture page, never in an app.
 *
 * Every frame is a pure function of time: the renderer calls window.__loadScene(i, length)
 * and then window.__setTime(t) for each frame. Nothing reads a real clock, nothing uses CSS
 * transitions, so a frame at a given time always looks the same.
 *
 * Cue times in a scene file are the script's seconds. The scene's time map (timing.mjs, timeMap)
 * takes each cue start to the scene's real seconds, so a step lands while the voice says the line
 * it was drawn with; each animation keeps its own length, so motion stays at the designed speed.
 */
/* global katex */
(function () {
  'use strict';

  const W = 1920;
  const H = 1080;
  const COLORS = {
    ink: '#0F2542',
    inkDeep: '#0A1A30',
    paper: '#F5F7FA',
    surface: '#FFFFFF',
    line: '#DCE2EA',
    muted: '#51607A',
    brass: '#C9A35B',
    brassDeep: '#8A6A24',
    sky: '#3498DB',
    skyDeep: '#1C6FB7',
    success: '#0E7A5B',
    successSoft: '#E3F6EF',
    danger: '#C23B3B',
    dangerSoft: '#FBEAEA',
    tile: '#E8F1FA',
    white: '#FFFFFF',
  };
  const col = (c) => COLORS[c] || c;
  const MACROS = {};
  for (const [name, hex] of Object.entries(COLORS))
    MACROS['\\' + name] = '\\textcolor{' + hex.slice(1) + '}'; // no '#': it would read as a macro argument

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const EASE = {
    out: (p) => 1 - Math.pow(1 - p, 3),
    inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    linear: (p) => p,
  };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function mix(a, b, p) {
    if (p >= 1) return b;
    const A = rgb(a);
    const B = rgb(b);
    return (
      '#' +
      A.map((v, i) =>
        Math.round(v + (B[i] - v) * p)
          .toString(16)
          .padStart(2, '0'),
      ).join('')
    );
  }
  const r2 = (v) => Math.round(v * 100) / 100;

  // A value over time: a start value and segments that each ease towards a target.
  class Track {
    constructor(init) {
      this.init = init;
      this.segs = [];
    }
    add(t, to, dur, ease) {
      this.segs.push({ t, to, dur, ease: ease || 'out' });
      this.segs.sort((a, b) => a.t - b.t);
    }
    at(now, time) {
      let v = this.init;
      for (const s of this.segs) {
        const st = time(s.t);
        if (now < st) break;
        const e = EASE[s.ease](s.dur <= 0 ? 1 : clamp01((now - st) / s.dur));
        v = typeof v === 'string' ? mix(v, s.to, e) : v + (s.to - v) * e;
      }
      return v;
    }
  }

  // Writes a style or attribute only when it changed, and records that the frame changed.
  let dirty = false;
  function put(el, prop, val) {
    const c = el.__c || (el.__c = {});
    if (c[prop] === val) return;
    c[prop] = val;
    dirty = true;
    if (prop[0] === '@') el.setAttribute(prop.slice(1), val);
    else if (prop === 'text') el.textContent = val;
    else el.style.setProperty(prop, val);
  }

  const SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVGNS, tag);
    for (const [a, v] of Object.entries(attrs)) if (v !== undefined) el.setAttribute(a, v);
    return el;
  }
  function html(tag, cls, style) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (style) Object.assign(el.style, style);
    return el;
  }
  // A term such as '\\times 4' or '-3 +' is set on its own, where KaTeX would drop the space
  // around an operator at the edge. An empty group on that side keeps the space.
  const OP = '(?:\\\\times|\\\\div|\\\\cdot|\\\\pm|\\+)';
  const LEAD = new RegExp('^\\s*' + OP);
  const TRAIL = new RegExp(OP + '\\s*$');
  const term = (tex) => (LEAD.test(tex) ? '{}' : '') + tex + (TRAIL.test(tex) ? '{}' : '');
  // Text with $...$ maths in it, as HTML.
  function rich(str, math) {
    if (math) return katex.renderToString(term(str), { throwOnError: true, macros: MACROS });
    return String(str)
      .split(/(\$[^$]+\$)/)
      .map((seg) =>
        seg.startsWith('$') && seg.endsWith('$') && seg.length > 1
          ? katex.renderToString(seg.slice(1, -1), { throwOnError: true, macros: MACROS })
          : seg.replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[ch]),
      )
      .join('');
  }

  // Anything that appears, moves, fades, recolours or draws.
  class Item {
    constructor(sc, els, o) {
      this.sc = sc;
      this.els = els; // [{ el, kind: 'html' | 'svg' | 'group-html' | 'group-svg' | 'part' }]
      this.x = o.x || 0;
      this.y = o.y || 0;
      this.ox = o.ox ?? this.x;
      this.oy = o.oy ?? this.y;
      this.anchor = o.anchor || 'center';
      this.op = new Track(o.opacity ?? 1);
      this.dx = new Track(0);
      this.dy = new Track(0);
      this.sc_ = new Track(o.scale ?? 1);
      this.rot = new Track(0);
      this.dr = null;
      this.colors = {};
      this.parts = [];
      this.hooks = [];
      // Why this item may overlap others on purpose (a strike-through, a highlight behind text);
      // the layout check (layout.js) skips its overlaps and lists the reason. Inherited by a
      // group's children.
      this.allow = o.allow || (o.parent && o.parent.allow) || null;
      sc.items.push(this);
    }
    get el() {
      return this.els[0].el;
    }
    show(t, dur = 0.3, to = 1) {
      if (!this._shown) {
        this.op.init = 0;
        this._shown = true;
      }
      this.op.add(t, to, dur);
      return this;
    }
    hide(t, dur = 0.3) {
      this.op.add(t, 0, dur);
      return this;
    }
    fade(t, to, dur = 0.3) {
      this.op.add(t, to, dur);
      return this;
    }
    // Fades in while sliding from an offset (dx, dy) into place.
    enter(t, { dx = 0, dy = 0 } = {}, dur = 0.26) {
      this.show(t, dur);
      this.dx.init = dx;
      this.dy.init = dy;
      this.dx.add(t, 0, dur, 'out');
      this.dy.add(t, 0, dur, 'out');
      return this;
    }
    pop(t) {
      this.show(t, 0.18);
      if (!this._popped) this.sc_.init = 0.6;
      this._popped = true;
      this.sc_.add(t, 1, 0.26);
      return this;
    }
    // Scales up and back once.
    pulse(t, to = 1.15) {
      this.sc_.add(t, to, 0.15, 'out');
      this.sc_.add(t + 0.15, 1, 0.2, 'inOut');
      return this;
    }
    rotate(t, deg, dur = 0.6, ease = 'inOut') {
      this.rot.add(t, deg, dur, ease);
      return this;
    }
    move(t, to, dur = 0.6, ease = 'inOut') {
      if (to.x !== undefined) this.dx.add(t, to.x - this.x, dur, ease);
      if (to.y !== undefined) this.dy.add(t, to.y - this.y, dur, ease);
      if (to.scale !== undefined) this.sc_.add(t, to.scale, dur, ease);
      return this;
    }
    color(t, c, dur = 0.3, prop) {
      const props = prop ? [prop] : this.colorProps || ['color'];
      for (const p of props) {
        if (!this.colors[p]) this.colors[p] = new Track(this.baseColors?.[p] || COLORS.ink);
        this.colors[p].add(t, col(c), dur);
      }
      return this;
    }
    // Draws a stroke along its length.
    draw(t, dur = 1, ease = 'inOut') {
      if (!this.dr) {
        this.dr = new Track(0);
        for (const d of this.drawEls || []) {
          const len = d.getTotalLength();
          d.__len = len;
          d.setAttribute('stroke-dasharray', len + ' ' + len);
          d.setAttribute('stroke-dashoffset', String(len));
        }
      }
      this.dr.add(t, 1, dur, ease);
      return this;
    }
    // Reveals an HTML item from left to right, like a pen writing it.
    wipe(t, dur = 0.6) {
      if (!this.wp) this.wp = new Track(0);
      this.wp.add(t, 1, dur, 'inOut');
      return this;
    }
    // Shows the parts one after another ("writes" a line term by term).
    write(t, step = 0.5, dur = 0.3) {
      this.parts.forEach((p, i) => p.show(t + i * step, dur));
      return this;
    }
    part(i) {
      return this.parts[i];
    }
    each(fn) {
      fn(this);
      return this;
    }
    update(now, time) {
      const o = r2(this.op.at(now, time));
      const dx = r2(this.dx.at(now, time));
      const dy = r2(this.dy.at(now, time));
      const s = r2(this.sc_.at(now, time));
      const ro = r2(this.rot.at(now, time));
      for (const { el, kind } of this.els) {
        put(el, 'opacity', String(o));
        if (kind === 'html') {
          const a =
            this.anchor === 'left'
              ? 'translate(0,-50%)'
              : this.anchor === 'right'
                ? 'translate(-100%,-50%)'
                : 'translate(-50%,-50%)';
          put(el, 'transform', `translate(${dx}px,${dy}px) ${a} rotate(${ro}deg) scale(${s})`);
        } else if (kind === 'part' || kind === 'group-html') {
          put(el, 'transform', `translate(${dx}px,${dy}px) rotate(${ro}deg) scale(${s})`);
        } else {
          put(
            el,
            '@transform',
            `translate(${dx} ${dy}) translate(${this.ox} ${this.oy}) rotate(${ro}) scale(${s}) translate(${-this.ox} ${-this.oy})`,
          );
        }
      }
      for (const [p, tr] of Object.entries(this.colors)) {
        const v = tr.at(now, time);
        for (const { el, kind } of this.els) {
          if (kind === 'svg' && (p === 'stroke' || p === 'fill')) {
            for (const d of this.paintEls || [el]) put(d, '@' + p, v);
          } else put(el, p, v);
        }
      }
      if (this.dr) {
        const d = this.dr.at(now, time);
        for (const pe of this.drawEls) {
          put(pe, '@stroke-dashoffset', String(r2(pe.__len * (1 - d))));
          // A round cap would show a dot before the stroke starts.
          put(pe, '@visibility', d < 0.002 ? 'hidden' : 'visible');
        }
        if (this.head) put(this.head, '@opacity', d > 0.97 ? '1' : '0');
      }
      if (this.wp) {
        const w = this.wp.at(now, time);
        put(this.el, 'clip-path', w >= 1 ? 'none' : `inset(-20% ${r2((1 - w) * 100)}% -20% -2%)`);
      }
      for (const h of this.hooks) h(now, time);
    }
  }

  // The scene builder (builder.js) and the drawing parts (shapes.js) use these.
  window.__lessonVideoKit = {
    W,
    H,
    COLORS,
    col,
    EASE,
    clamp01,
    r2,
    put,
    svgEl,
    html,
    rich,
    Item,
    dirty: {
      take() {
        const d = dirty;
        dirty = false;
        return d;
      },
      mark() {
        dirty = true;
      },
    },
  };
})();
