// A tree diagram drawn from its list of paths: every node sits level with the middle of the paths
// that go through it, so the branches never cross. A path can be lit from the start to its end.
window.Tree = (() => {
  const W = Work;
  const { ease, prog } = K;
  const { group, vis, n1 } = Kit;
  // o: { paths, x0, xs (x of each level), y, gap, r, size, at(level, prefix) when a branch grows,
  //      fill(thing), lit(path) colour or null, out: { x, at(path, i), text(path), w, size },
  //      dim(path) 0..1 }
  function draw(t, o) {
    const ys = o.paths.map((_, i) => o.y + i * o.gap);
    const mid = (pre) => {
      const own = ys.filter((_, i) => pre.every((v, j) => o.paths[i][j] === v));
      return own.reduce((a, b) => a + b, 0) / own.length;
    };
    const X = [o.x0, ...o.xs];
    const lines = [],
      dots = [];
    dots.push(`<circle cx="${o.x0}" cy="${n1(mid([]))}" r="14" fill="${W.INK}"/>`);
    o.xs.forEach((x, lv) => {
      const seen = new Set();
      o.paths.forEach((p) => {
        const pre = p.slice(0, lv + 1),
          key = pre.join('/');
        if (seen.has(key)) return;
        seen.add(key);
        const a = o.at(lv, pre);
        if (a == null || t < a) return;
        const u = ease.io(prog(t, a, 0.5));
        const from = [X[lv] + (lv ? o.r : 14), mid(pre.slice(0, -1))],
          to = [x - o.r, mid(pre)];
        const own = o.paths.filter((q) => pre.every((v, j) => q[j] === v));
        const lit = own.map((q) => o.lit && o.lit(q)).find(Boolean);
        const op = o.dim ? 1 - 0.75 * Math.min(...own.map((q) => o.dim(q))) : 1;
        const e = [K.lerp(from[0], to[0], u), K.lerp(from[1], to[1], u)];
        lines.push([
          lit ? 1 : 0,
          `<path d="M ${n1(from[0])} ${n1(from[1])} L ${n1(e[0])} ${n1(e[1])}" stroke="${lit || '#8FA0B5'}" stroke-width="${lit ? 11 : 6}" stroke-linecap="round" opacity="${op.toFixed(2)}"/>`,
        ]);
        const k = W.fadeIn(t, a + 0.35, 0.3) * op;
        dots.push(
          group(
            k,
            `<circle cx="${x}" cy="${n1(to[1])}" r="${o.r}" fill="${o.fill(pre[lv])}" stroke="${lit || W.INK}" stroke-width="${lit ? 8 : 4}"/>${HUD.T(x, to[1] + o.size * 0.35, pre[lv], { size: o.size })}`,
          ),
        );
      });
    });
    let s =
      lines
        .sort((a, b) => a[0] - b[0])
        .map((l) => l[1])
        .join('') + dots.join('');
    if (o.out)
      o.paths.forEach((p, i) => {
        const a = o.out.at(p, i);
        if (a == null) return;
        const lit = o.lit && o.lit(p);
        const op = o.dim ? 1 - 0.75 * o.dim(p) : 1;
        const h = Math.min(o.gap - 8, 84),
          w = o.out.w;
        s += group(
          vis(t, a, null, 0.3) * op,
          `<rect x="${o.out.x}" y="${n1(ys[i] - h / 2)}" width="${w}" height="${n1(h)}" rx="14" fill="${lit ? '#E3F6EF' : '#F8FAFC'}" stroke="${lit || W.LINE}" stroke-width="${lit ? 6 : 3}"/>${HUD.T(o.out.x + w / 2, ys[i] + o.out.size * 0.35, o.out.text(p), { size: o.out.size })}`,
        );
      });
    return s;
  }
  return { draw };
})();
