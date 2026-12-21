// A frequency diagram drawn from its numbers: axes, a scale, and bars that grow. "gaps": counted
// (discrete) data, equal bars with equal gaps, a class label under each bar. "touch": measured
// (continuous) data, the bars touch and the class edges are marked on the axis.
(function (root) {
  const { C, f, text } = Kit;
  function Chart(o) {
    const n = o.n,
      ratio = o.ratio || 0.62,
      slot = o.w / n;
    const barX = (i) =>
      o.mode === 'gaps' ? o.x + slot * i + (slot * (1 - ratio)) / 2 : o.x + slot * i;
    const barW = o.mode === 'gaps' ? slot * ratio : slot;
    const yOf = (v) => o.y - (o.h * v) / o.max;
    const mid = (i) => barX(i) + barW / 2;
    const edgeX = (i) => o.x + slot * i; // touch mode: the i-th class edge
    function draw(st = {}) {
      const k = (v) => (v === undefined ? 1 : v);
      let s = '';
      const ax = k(st.axes);
      if (ax > 0) {
        for (let v = o.tick; v <= o.max; v += o.tick)
          s += `<path d="M ${f(o.x)} ${f(yOf(v))} H ${f(o.x + o.w + 20)}" stroke="${C.line}" stroke-width="1.5" opacity="${(ax * k(st.grid)).toFixed(3)}"/>`;
        s += `<path d="M ${f(o.x)} ${f(o.y - o.h - 24)} V ${f(o.y)} H ${f(o.x + o.w + 30)}" fill="none" stroke="${C.ink}" stroke-width="3" opacity="${ax.toFixed(3)}"/>`;
        for (let v = 0; v <= o.max; v += o.tick) {
          s += `<path d="M ${f(o.x - 10)} ${f(yOf(v))} H ${f(o.x)}" stroke="${C.ink}" stroke-width="2.5" opacity="${ax.toFixed(3)}"/>`;
          s += text(o.x - 20, yOf(v) + 9, String(v), {
            size: o.tickSize || 26,
            fam: 'Inter',
            anchor: 'end',
            fill: st.scaleHi ? C.brassDeep : C.ink2,
            op: ax * k(st.ticks),
          });
        }
      }
      (st.freq || []).forEach((v, i) => {
        const g = st.grow ? (st.grow[i] ?? 0) : 1;
        if (g <= 0) return;
        const hgt = (o.h * v * g) / o.max;
        const fill = (st.fill && st.fill[i]) || C.bar;
        const bop = st.barOp ? (st.barOp[i] ?? 1) : 1;
        s += `<rect x="${f(barX(i))}" y="${f(o.y - hgt)}" width="${f(barW)}" height="${f(hgt)}" fill="${fill}" opacity="${bop.toFixed(3)}"${o.mode === 'touch' ? ` stroke="${C.paper}" stroke-width="2"` : ''}/>`;
        if (st.outline && st.outline[i])
          s += `<rect x="${f(barX(i) + 2)}" y="${f(o.y - hgt + 2)}" width="${f(barW - 4)}" height="${f(hgt - 4)}" fill="none" stroke="${st.outline[i]}" stroke-width="5"/>`;
        const vk = st.values ? (st.values[i] ?? 0) : 0;
        if (vk > 0)
          s += text(mid(i), o.y - hgt - 16, String(Math.round(v * g)), {
            size: o.valueSize || 34,
            weight: 600,
            fill: (st.valueFill && st.valueFill[i]) || C.ink,
            op: vk,
          });
      });
      const lk = k(st.labels);
      if (lk > 0) {
        if (o.mode === 'gaps')
          o.labels.forEach(
            (l, i) =>
              (s += text(mid(i), o.y + 44, l, {
                size: o.labelSize || 28,
                fam: 'Inter',
                fill: (st.labelFill && st.labelFill[i]) || C.ink,
                op: lk,
              })),
          );
        else
          o.edges.forEach((e, i) => {
            s += `<path d="M ${f(edgeX(i))} ${f(o.y)} V ${f(o.y + 10)}" stroke="${C.ink}" stroke-width="2.5" opacity="${lk.toFixed(3)}"/>`;
            s += text(edgeX(i), o.y + 44, String(e), {
              size: o.labelSize || 28,
              fam: 'Inter',
              fill: (st.edgeFill && st.edgeFill[i]) || C.ink,
              op: lk,
            });
          });
      }
      if (o.xTitle)
        s += text(o.x + o.w / 2, o.y + 96, o.xTitle, {
          size: 28,
          fam: 'Inter',
          fill: C.ink2,
          op: k(st.xTitle),
        });
      if (o.yTitle) {
        const yk = k(st.yTitle);
        if (yk > 0)
          s += `<g transform="translate(${f(o.x - 86)} ${f(o.y - o.h / 2)}) rotate(-90)">${text(0, 0, o.yTitle, { size: 28, fam: 'Inter', fill: C.ink2, op: yk })}</g>`;
      }
      if (o.title)
        s += text(o.x + o.w / 2, o.y - o.h - 56, o.title, {
          size: 32,
          weight: 600,
          op: k(st.title),
        });
      return s;
    }
    return { draw, barX, barW, yOf, mid, edgeX, o };
  }
  root.Chart = Chart;
})(typeof window !== 'undefined' ? window : globalThis);
