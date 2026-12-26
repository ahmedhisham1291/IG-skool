// The one picture of this lesson: things packed into identical party bags. Party.pack moves every
// thing from the pile into its bag (what does not fit waits on the "left over" tray), Party.grid
// draws many small bags with their counts, and Party.ladder writes the ratio with the simpler one
// underneath and the same division at the arrow of every number.
window.Party = (() => {
  const { ease, prog } = K;
  const { T } = HUD;
  const W = Work;
  const OUT = '#0A1A30';
  const f = (n) => n.toFixed(1);
  const fi = W.fadeIn;

  const COLOUR = {
    chocolates: '#7A4B2F',
    toffees: '#E0B04C',
    balloons: '#C23B3B',
    stickers: '#C9A35B',
    sweets: '#1C6FB7',
    pens: '#1C6FB7',
    pencils: '#E0B04C',
    rubbers: '#E58FA3',
    red: '#C23B3B',
    blue: '#1C6FB7',
    green: '#0E7A5B',
    redRoses: '#C23B3B',
    whiteRoses: '#FFFFFF',
  };
  const line = `stroke="${OUT}" stroke-width="0.12" stroke-linejoin="round" stroke-linecap="round"`;
  const bead = (c) =>
    `<circle r="0.86" fill="${c}" ${line}/><circle cx="-0.28" cy="-0.3" r="0.2" fill="#fff" opacity="0.7"/>`;
  const rose = (c) =>
    `<path d="M 0 0.4 V 1.1" stroke="#0E7A5B" stroke-width="0.2"/><circle cy="-0.15" r="0.75" fill="${c}" ${line}/><path d="M -0.35 -0.2 q 0.35 -0.5 0.7 0 q -0.3 0.5 -0.6 0.15" fill="none" ${line}/>`;
  // Each thing in a box of about -1..1, so it scales to any size.
  const SHAPE = {
    chocolates: `<rect x="-0.85" y="-0.7" width="1.7" height="1.4" rx="0.18" fill="#7A4B2F" ${line}/><path d="M 0 -0.7 V 0.7 M -0.85 0 H 0.85" stroke="#4E2D1A" stroke-width="0.12"/>`,
    toffees: `<path d="M -0.55 0 L -1.05 -0.5 V 0.5 Z M 0.55 0 L 1.05 -0.5 V 0.5 Z" fill="#F2D28A" ${line}/><circle r="0.62" fill="#E0B04C" ${line}/>`,
    balloons: `<path d="M 0 0.55 q 0.25 0.3 0 0.6" fill="none" ${line}/><ellipse cy="-0.25" rx="0.68" ry="0.82" fill="#C23B3B" ${line}/><ellipse cx="-0.22" cy="-0.5" rx="0.14" ry="0.24" fill="#fff" opacity="0.6"/>`,
    stickers: `<path d="M 0 -0.95 L 0.28 -0.3 L 0.95 -0.25 L 0.43 0.2 L 0.6 0.88 L 0 0.5 L -0.6 0.88 L -0.43 0.2 L -0.95 -0.25 L -0.28 -0.3 Z" fill="#C9A35B" ${line}/>`,
    sweets: `<path d="M -0.55 0 L -1.05 -0.5 V 0.5 Z M 0.55 0 L 1.05 -0.5 V 0.5 Z" fill="#9CCBEF" ${line}/><circle r="0.62" fill="#1C6FB7" ${line}/>`,
    pens: `<path d="M -0.2 -0.95 H 0.2 V 0.6 L 0 1 L -0.2 0.6 Z" fill="#1C6FB7" ${line}/><path d="M -0.2 -0.4 H 0.2" stroke="#fff" stroke-width="0.12"/>`,
    pencils: `<path d="M -0.2 -0.95 H 0.2 V 0.5 L 0 1 L -0.2 0.5 Z" fill="#E0B04C" ${line}/><path d="M -0.2 -0.7 H 0.2" stroke="#C23B3B" stroke-width="0.2"/>`,
    rubbers: `<path d="M -0.8 -0.4 H 0.55 L 0.8 0.4 H -0.55 Z" fill="#E58FA3" ${line}/><path d="M -0.1 -0.4 L 0.15 0.4" stroke="#fff" stroke-width="0.16"/>`,
    red: bead(COLOUR.red),
    blue: bead(COLOUR.blue),
    green: bead(COLOUR.green),
    redRoses: rose(COLOUR.redRoses),
    whiteRoses: rose(COLOUR.whiteRoses),
  };
  const thing = (kind, x, y, r, op = 1) =>
    `<g transform="translate(${f(x)},${f(y)}) scale(${f(r)})" opacity="${op.toFixed(3)}">${SHAPE[kind]}</g>`;

  // A paper bag, its top edge at y: white, a fold line and a handle; a ribbon when closed.
  function bag(x, y, w, h, o = {}) {
    const hx = Math.min(46, w * 0.2);
    return `<g opacity="${(o.op ?? 1).toFixed(3)}"><path d="M ${f(x - hx)} ${f(y)} q ${f(hx)} ${f(-hx * 1.5)} ${f(2 * hx)} 0" fill="none" stroke="${o.stroke || OUT}" stroke-width="5"/>
      <path d="M ${f(x - w / 2 + 6)} ${f(y)} H ${f(x + w / 2 - 6)} L ${f(x + w / 2)} ${f(y + h)} H ${f(x - w / 2)} Z" fill="${o.fill || '#FFFDF7'}" stroke="${o.stroke || OUT}" stroke-width="${o.sw || 4}" stroke-linejoin="round"/>${
        o.ribbon
          ? `<path d="M ${f(x)} ${f(y)} q -34 -26 -34 0 q 0 22 34 0 q 34 -26 34 0 q 0 22 -34 0" fill="#C23B3B" stroke="${OUT}" stroke-width="3"/>`
          : ''
      }</g>`;
  }
  // Places of n bags in a region: one row up to `per`, then more rows.
  // `tall(w)` is the height a bag of width w needs: a bag is never taller, and sits in the middle.
  function places(n, R, per = 5, tall = null) {
    const rows = Math.ceil(n / per),
      cols = Math.ceil(n / rows);
    const gap = 26,
      w = Math.min(R.maxW || 470, (R.w - gap * (cols - 1)) / cols);
    const top = 46, // room for the handles
      room = R.h / rows - top - 10,
      h = tall ? Math.min(room, tall(w)) : room;
    return Array.from({ length: n }, (_, i) => {
      const r = Math.floor(i / cols),
        inRow = Math.min(cols, n - r * cols);
      return {
        x: R.x + R.w / 2 + ((i % cols) - (inRow - 1) / 2) * (w + gap),
        y: R.y + r * (R.h / rows) + top + (room - h) / 2,
        w,
        h,
      };
    });
  }
  // Where every thing is when there are `b` bags (0: the pile). aside: kinds that stay on the tray.
  function layout(o, b, aside = []) {
    const { names, n, R, r } = o;
    const out = [];
    const per = n.map((v, k) => (b && !aside.includes(names[k]) ? Math.floor(v / b) : 0));
    const step = r * 2.45;
    const tall = (w) => {
      const cols = Math.max(1, Math.floor((w - 24) / step));
      const rows = per.reduce((a, p) => a + Math.ceil(p / cols), 0);
      return r * 1.5 + rows * step + (o.size || 58) * 1.25;
    };
    const spots = b ? places(b, R, o.per, tall) : [];
    let ty = 0,
      left = 0;
    n.forEach((v, k) => {
      for (let i = 0; i < v; i++) {
        if (!b) {
          const cols = o.cols || 12;
          out.push([
            R.x + R.w / 2 + ((i % cols) - (cols - 1) / 2) * step,
            R.y + 50 + ty + Math.floor(i / cols) * step,
          ]);
        } else if (i < per[k] * b) {
          const s = spots[Math.floor(i / per[k])],
            j = i % per[k];
          const cols = Math.max(1, Math.floor((s.w - 24) / step));
          const before = per.slice(0, k).reduce((a, p) => a + Math.ceil(p / cols), 0);
          const row = Math.floor(j / cols),
            inRow = Math.min(cols, per[k] - row * cols);
          out.push([
            s.x + ((j % cols) - (inRow - 1) / 2) * step,
            s.y + r * 1.5 + 8 + (before + row) * step,
          ]);
        } else {
          const cols = 14;
          out.push([
            R.x + 330 + (left % cols) * step,
            R.y + R.h + 52 + Math.floor(left / cols) * step,
          ]);
          left += 1;
        }
      }
      ty += Math.ceil(v / (o.cols || 12)) * step + r * 0.9;
    });
    return { pts: out, spots, per, left };
  }
  // The things dealt into bags. steps: [[time, bags, aside], ...] in order; between two steps every
  // thing travels from its old place to its new one.
  function pack(t, o) {
    let i = 0;
    o.steps.forEach((s, k) => {
      if (t >= s[0]) i = k;
    });
    const [a, b, aside] = o.steps[i];
    const to = layout(o, b, aside),
      from = i ? layout(o, o.steps[i - 1][1], o.steps[i - 1][2]) : to;
    const d = o.d || 1.1;
    let s = '';
    const kb = i ? fi(t, a, 0.4) : 1;
    to.spots.forEach((p, j) => {
      s += bag(p.x, p.y, p.w, p.h, { op: kb, ribbon: o.ribbon != null && t >= o.ribbon });
      if (o.counts !== false) {
        const kc = i ? fi(t, a + d, 0.4) : 1;
        const shown = o.names.map((nm, k) => [nm, to.per[k]]).filter(([, v]) => v);
        const gap = Math.min(110, (p.w - 20) / shown.length);
        const size = Math.min(o.size || 58, gap * 0.62);
        s += `<g opacity="${(kb * kc).toFixed(3)}">`;
        shown.forEach(([nm, v], k) => {
          const x = p.x + (k - (shown.length - 1) / 2) * gap;
          const half = HUD.tw(String(v), size) / 2;
          s += thing(
            nm,
            x + size * 0.24 - half - size * 0.36,
            p.y + p.h - size * 0.55,
            size * 0.27,
          );
          s += T(x + size * 0.24, p.y + p.h - size * 0.24, String(v), { size, fill: W.INK });
        });
        s += '</g>';
      }
      void j;
    });
    if (to.left) {
      const kl = fi(t, a + d * 0.6, 0.4);
      const y = o.R.y + o.R.h + 14;
      s += `<g opacity="${kl.toFixed(3)}"><rect x="${o.R.x}" y="${y}" width="${o.R.w}" height="${o.trayH || 82}" rx="18" fill="#FBEAEA" stroke="#C23B3B" stroke-width="3"/>${T(o.R.x + 28, y + 53, 'Left over: ' + to.left, { anchor: 'start', size: 40, fill: W.RED_D })}</g>`;
    }
    let idx = 0;
    o.names.forEach((nm, k) => {
      for (let j = 0; j < o.n[k]; j++, idx++) {
        const u = i ? ease.io(prog(t, a + 0.15 + (j / o.n[k]) * 0.5, d - 0.5)) : 1;
        const p = from.pts[idx],
          q = to.pts[idx];
        const show = o.show ? fi(t, o.show[k] + (j / o.n[k]) * 0.6, 0.25) : 1;
        if (show > 0) s += thing(nm, p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, o.r, show);
      }
    });
    return s;
  }
  // Many bags shown by their counts only, for the big numbers.
  function grid(t, a, R, count, names, vals, o = {}) {
    const k = fi(t, a, 0.6) * (o.out == null ? 1 : 1 - fi(t, o.out, 0.4));
    if (k <= 0) return '';
    let s = `<g opacity="${k.toFixed(3)}">`;
    for (const p of places(count, R, o.per || 6, (w) => w * 0.95)) {
      const size = Math.min(o.size || 64, p.w * 0.27, p.h * 0.62);
      const mid = p.y + p.h / 2;
      s += bag(p.x, p.y, p.w, p.h, { sw: 3, ribbon: false });
      vals.forEach((v, i) => {
        const x = p.x + (i ? 1 : -1) * p.w * 0.24;
        if (p.h > size * 2) s += thing(names[i], x, mid - size * 0.55, size * 0.34);
        s += T(x, p.h > size * 2 ? mid + size * 0.75 : mid + size * 0.36, String(v), {
          size,
          fill: W.INK,
        });
      });
    }
    return s + '</g>';
  }

  // The ratio and the simpler one under it. rows: [{ a, v: [..], red, ok }]; divs[i]: { a, text,
  // skip } is the division from row i to row i + 1, written at the curved arrow of every number.
  function ladder(t, o) {
    const size = o.size || 92,
      gx = o.gap || 210,
      rh = o.rh || 170;
    const n = o.rows[0].v.length;
    const cx = (k) => o.x + (k - (n - 1) / 2) * gx;
    let s = '';
    if (o.names)
      o.names.forEach((nm, k) => {
        const kk = fi(t, o.namesAt ?? o.rows[0].a, 0.4);
        s += `<g opacity="${kk.toFixed(3)}">${T(cx(k), o.y - size * 1.08, nm, { fam: 'Inter', weight: 600, size: o.nameSize || 34, fill: W.INK2 })}</g>`;
      });
    o.rows.forEach((row, i) => {
      if (t < row.a) return;
      const y = o.y + i * rh,
        k = fi(t, row.a, 0.4) * (row.out == null ? 1 : 1 - fi(t, row.out, 0.4));
      const size2 = size;
      s += `<g opacity="${k.toFixed(3)}">`;
      if (row.ok != null && t >= row.ok) {
        const w = (n - 1) * gx + 190;
        s += `<rect x="${f(o.x - w / 2)}" y="${f(y - size * 0.93)}" width="${f(w)}" height="${f(size * 1.24)}" rx="26" fill="#E3F6EF" stroke="${W.GREEN_D}" stroke-width="5" opacity="${fi(t, row.ok).toFixed(3)}"/>`;
      }
      row.v.forEach((v, j) => {
        const vk = row.each ? fi(t, row.each[j], 0.35) : 1;
        const col = row.bad?.includes(j)
          ? W.RED_D
          : row.ok != null && t >= row.ok
            ? W.GREEN_D
            : W.INK;
        s += `<g opacity="${vk.toFixed(3)}">${T(cx(j), y, String(v), { size: size2, fill: col })}</g>`;
        if (j)
          s += T(cx(j) - gx * (n === 3 ? 0.57 : 0.5), y - 4, ':', {
            size: size2 * 0.9,
            fill: W.INK2,
          });
      });
      s += '</g>';
    });
    (o.divs || []).forEach((d, i) => {
      if (t < d.a) return;
      const k = fi(t, d.a, 0.5);
      const y0 = o.y + i * rh - size * 0.36,
        y1 = o.y + (i + 1) * rh - size * 0.4;
      for (let j = 0; j < n; j++) {
        if (d.skip === j) continue;
        // on the outside of the first and the last number, and to the left of a middle one
        const side = j === n - 1 ? 1 : -1;
        const x = cx(j) + side * size * 0.66,
          out = side * (j > 0 && j < n - 1 ? 28 : 46);
        s += `<g opacity="${k.toFixed(3)}"><path d="M ${f(x)} ${f(y0)} C ${f(x + out)} ${f(y0 + 14)} ${f(x + out)} ${f(y1 - 14)} ${f(x + side * 6)} ${f(y1)}" fill="none" stroke="#C23B3B" stroke-width="5"/><path d="M ${f(x + side * 24)} ${f(y1 - 18)} L ${f(x + side * 4)} ${f(y1)} L ${f(x + side * 28)} ${f(y1 + 10)}" fill="none" stroke="#C23B3B" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
        const mid = j > 0 && j < n - 1;
        s += T(x + out + side * (mid ? 2 : 6), (y0 + y1) / 2 + 13, '÷' + d.k, {
          anchor: side < 0 ? 'end' : 'start',
          size: o.divSize || 42,
          fill: '#B23434',
        });
        s += '</g>';
      }
    });
    return s;
  }

  // The party room behind the hook and the last scene.
  function room(t) {
    let s = `<rect width="1920" height="1080" fill="#F3E8D6"/><rect y="690" width="1920" height="390" fill="#D9B98A"/><rect y="684" width="1920" height="12" fill="#B98A4A"/>`;
    let flags = '';
    for (let i = 0; i < 16; i++) {
      const x = i * 125 + 20,
        y = 28 + Math.sin(((i % 5) / 4) * Math.PI) * 34;
      flags += `<path d="M ${x} ${f(y)} h 84 l -42 74 Z" fill="${['#C23B3B', '#1C6FB7', '#0E7A5B', '#E0B04C'][i % 4]}" stroke="${OUT}" stroke-width="3"/>`;
    }
    s +=
      `<path d="M 0 24 Q 312 100 625 24 T 1250 24 T 1920 40" fill="none" stroke="#8A6A24" stroke-width="5"/>` +
      flags;
    void t;
    return s;
  }
  function table(y, h = 400) {
    return `<rect x="60" y="${y}" width="1800" height="${h}" rx="22" fill="#B8793F" stroke="${OUT}" stroke-width="4"/><rect x="60" y="${y}" width="1800" height="34" rx="16" fill="#CC8E52" stroke="${OUT}" stroke-width="4"/>`;
  }
  function cake(x, y) {
    let s = `<g transform="translate(${x},${y})"><rect x="-120" y="-110" width="240" height="110" rx="16" fill="#F6C7D0" stroke="${OUT}" stroke-width="4"/><path d="M -120 -78 q 30 34 60 0 t 60 0 t 60 0 t 60 0 V -100 q 0 -12 -14 -12 H -106 q -14 0 -14 12 Z" fill="#FFFDF7" stroke="${OUT}" stroke-width="4"/>`;
    for (const c of [-60, 0, 60])
      s += `<rect x="${c - 6}" y="-160" width="12" height="50" fill="#1C6FB7" stroke="${OUT}" stroke-width="3"/><path d="M ${c} -184 q 12 16 0 24 q -12 -8 0 -24" fill="#E0B04C" stroke="${OUT}" stroke-width="2"/>`;
    return s + '</g>';
  }
  const by = (t, list) => list.reduce((p, [a, q]) => (t >= a ? q : p), list[0][1]);
  const P = (name, face, turn, extra = {}) => ({ ...Cast.pose(name), face, turn, ...extra });
  const ink = (t, a, x, y, text, o = {}) => {
    const k = fi(t, a, 0.4) * (o.out == null ? 1 : 1 - fi(t, o.out, 0.35));
    return k <= 0
      ? ''
      : `<g opacity="${k.toFixed(3)}">${T(x, y, text, { anchor: 'start', size: 56, fill: W.INK, ...o })}</g>`;
  };
  return { thing, bag, pack, grid, ladder, room, table, cake, by, P, ink, COLOUR };
})();
