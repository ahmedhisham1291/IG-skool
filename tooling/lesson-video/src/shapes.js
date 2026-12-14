/* Lesson video drawing parts: brackets, braces, rings, crosses, number lines, tiles and the
 * brass arc. They extend the scene builder of runtime.js and use only its public parts. */
(function () {
  'use strict';
  const { SceneBuilder, put, r2 } = window.__lessonVideoKit;
  const P = SceneBuilder.prototype;

  // A dashed line that draws on from cue t: its dashes appear one after another.
  P.dashed = function (x1, y1, x2, y2, t, dur = 1, o = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const dash = o.dash ?? 16;
    const gap = o.gap ?? 12;
    const n = Math.max(1, Math.floor((len + gap) / (dash + gap)));
    const ux = (x2 - x1) / len;
    const uy = (y2 - y1) / len;
    const segs = [];
    for (let i = 0; i < n; i++) {
      const a = i * (dash + gap);
      const b = Math.min(len, a + dash);
      segs.push(
        this.line(x1 + ux * a, y1 + uy * a, x1 + ux * b, y1 + uy * b, {
          color: 'brass',
          width: 3,
          ...o,
        }).show(t + (dur * i) / n, 0.08),
      );
    }
    return segs;
  };

  // A curly brace under (or over, with o.over) a span, its point towards the label.
  P.brace = function (x1, x2, y, o = {}) {
    const h = (o.depth ?? 22) * (o.over ? -1 : 1);
    const m = (x1 + x2) / 2;
    const a = Math.abs(h) / 2;
    const d = `M ${x1} ${y} q 0 ${h / 2} ${a} ${h / 2} H ${m - a} q ${a} 0 ${a} ${h / 2} q 0 ${-h / 2} ${a} ${-h / 2} H ${x2 - a} q ${a} 0 ${a} ${-h / 2}`;
    return this.path(d, { color: 'skyDeep', width: 3, ...o });
  };

  // A square bracket along a horizontal edge: ticks point towards the edge.
  P.bracket = function (x1, x2, y, o = {}) {
    const h = o.depth ?? 18;
    const dir = o.below ? -1 : 1;
    return this.path(`M ${x1} ${y + h * dir} V ${y} H ${x2} V ${y + h * dir}`, {
      color: 'brass',
      width: 3,
      ...o,
    });
  };

  // A number line with ticks and labels. Returns the parts and xOf(value).
  P.numberLine = function (o) {
    const { x1, x2, y, min, max } = o;
    const step = o.step || 1;
    const xOf = (v) => x1 + ((v - min) / (max - min)) * (x2 - x1);
    const g = this.group({ parent: o.parent, ox: (x1 + x2) / 2, oy: y });
    const axis = this.line(x1 - 30, y, x2 + 30, y, {
      parent: g,
      width: 2,
      color: o.color || 'ink',
      layer: 'under',
    });
    const ticks = [];
    const labels = [];
    if (o.minor) {
      for (let v = min; v <= max + 1e-9; v += o.minor) {
        ticks.push(
          this.line(xOf(v), y - 9, xOf(v), y + 9, {
            parent: g,
            width: 1.5,
            color: o.minorColor || 'muted',
            layer: 'under',
          }),
        );
      }
    }
    for (let v = min; v <= max + 1e-9; v += step) {
      const vv = Math.round(v * 1000) / 1000;
      ticks.push(
        this.line(xOf(vv), y - 16, xOf(vv), y + 16, {
          parent: g,
          width: 2,
          color: o.color || 'ink',
          layer: 'under',
        }),
      );
      if (o.labels !== false) {
        const lab = o.format ? o.format(vv) : vv < 0 ? '−' + -vv : String(vv);
        labels.push(
          this.text(lab, {
            parent: g,
            x: xOf(vv),
            y: y + (o.labelGap ?? 48),
            size: o.labelSize || 30,
            font: 'jost',
            color: o.labelColor || 'ink',
          }),
        );
      }
    }
    return { group: g, axis, ticks, labels, xOf };
  };

  // The signature: a thin arc from 12 o'clock with a dot at its moving end.
  P.compassArc = function (cx, cy, r, t, dur = 0.6, o = {}) {
    const g = this.group({ parent: o.parent, ox: cx, oy: cy }).show(t, 0.3);
    const track = this.circle(cx, cy, r, { parent: g, width: 1, color: o.trackColor || 'line' });
    const arc = this.path(`M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}`, {
      parent: g,
      width: o.width ?? 3,
      color: o.color || 'brass',
    }).draw(t, dur, 'out');
    const d = this.dot(cx, cy - r, { parent: g, r: o.dot ?? 7, color: o.color || 'brass' });
    d.hooks.push((now) => {
      const p = this.prog(now, t, dur, 'out');
      const a = p * Math.PI * 2 - Math.PI / 2;
      put(d.el, '@cx', String(r2(cx + r * Math.cos(a))));
      put(d.el, '@cy', String(r2(cy + r * Math.sin(a))));
    });
    return { group: g, track, arc, dot: d };
  };

  // A grid of square tiles. Rows draw in one after another from cue t over dur seconds.
  P.tiles = function (o) {
    const g = this.group({ parent: o.parent, ox: o.x, oy: o.y });
    const rows = [];
    for (let r = 0; r < o.rows; r++) {
      const row = [];
      for (let c = 0; c < o.cols; c++) {
        row.push(
          this.rect(o.x + c * o.size, o.y + r * o.size, o.size, o.size, {
            parent: g,
            layer: 'under',
            fill: o.fill || 'surface',
            color: o.stroke || 'line',
            width: o.strokeWidth ?? 2,
          }),
        );
      }
      rows.push(row);
    }
    if (o.t !== undefined) {
      const per = (o.dur ?? 3) / o.rows;
      rows.forEach((row, r) => row.forEach((tile) => tile.show(o.t + r * per, per)));
    }
    return { group: g, rows, x: o.x, y: o.y, w: o.cols * o.size, h: o.rows * o.size };
  };

  // A hairline (or thicker) rounded box drawn around items.
  P.boxAround = function (items, o = {}) {
    const list = Array.isArray(items) ? items : [items];
    const bs = list.map((i) => this.bounds(i));
    const pad = o.pad ?? 16;
    const x = Math.min(...bs.map((b) => b.x)) - pad;
    const y = Math.min(...bs.map((b) => b.y)) - pad;
    const w = Math.max(...bs.map((b) => b.x2)) + pad - x;
    const h = Math.max(...bs.map((b) => b.y2)) + pad - y;
    return this.rect(x, y, w, h, {
      allow: 'a box drawn round its items',
      radius: o.radius ?? 14,
      width: o.width ?? 2,
      color: o.color || 'brass',
      ...o,
    });
  };

  P.ringAround = function (item, o = {}) {
    const b = this.bounds(item, o.sel);
    const pad = o.pad ?? 14;
    return this.ellipse(b.cx, b.cy, b.w / 2 + pad, b.h / 2 + pad * 0.7, {
      allow: 'a ring drawn round its item',
      color: o.color || 'brass',
      width: 3,
      ...o,
    });
  };

  P.underline = function (item, o = {}) {
    const b = this.bounds(item);
    const y = b.y2 + (o.gap ?? 8);
    return this.line(b.x - 6, y, b.x2 + 6, y, {
      allow: 'an underline under its item',
      color: o.color || 'brass',
      width: 3,
      ...o,
    });
  };

  // A cross over an item: two strokes, drawn one after the other from cue t.
  P.cross = function (item, t, o = {}) {
    const b = typeof item.cx === 'number' ? item : this.bounds(item);
    const r = o.r || Math.max(b.w, b.h) / 2 + 6;
    const c = { allow: 'a cross drawn over what it marks wrong', color: 'danger', width: 5, ...o };
    const a = this.line(b.cx - r, b.cy - r, b.cx + r, b.cy + r, c).draw(t, 0.25, 'out');
    const z = this.line(b.cx + r, b.cy - r, b.cx - r, b.cy + r, c).draw(t + 0.25, 0.25, 'out');
    return [a, z];
  };
})();
