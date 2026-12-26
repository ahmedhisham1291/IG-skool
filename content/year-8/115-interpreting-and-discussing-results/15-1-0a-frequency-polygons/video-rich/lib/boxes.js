// The picture of the whole lesson: every class is a stack of food boxes (one box is one order), a
// pin stands in the middle of the top of each stack, and a string runs from pin to pin.
window.Boxes = (() => {
  const W = Work;
  const f = (n) => n.toFixed(1);
  const TURBO = '#BBD9F0',
    MEGA = '#E8CF9C';
  // The stack of one class [a, b) with n boxes; `up` of them (0 to n) have landed.
  function stack(G, [a, b], n, up, col) {
    let s = '';
    const x = G.X(a) + 3,
      w = G.X(b) - G.X(a) - 6;
    for (let i = 0; i < Math.min(n, Math.ceil(up)); i++) {
      const k = Math.min(1, up - i),
        y1 = G.Y(i) - (1 - k) * 60,
        h = G.Y(i) - G.Y(i + 1);
      s += St.g(
        k,
        `<rect x="${f(x)}" y="${f(y1 - h + 1.5)}" width="${f(w)}" height="${f(h - 3)}" rx="4" fill="${col}" stroke="${W.INK}" stroke-width="2.5"/><path d="M ${f(x + w / 2 - 16)} ${f(y1 - h / 2)} h 32" stroke="${W.INK}" stroke-width="3" opacity="0.45"/>`,
      );
    }
    return s;
  }
  // All the stacks of a set; up(i) is how many boxes of stack i have landed.
  const stacks = (G, d, up, col) =>
    d.classes.map((c, i) => stack(G, c, d.freq[i], up(i), col)).join('');
  // Boxes landing one by one from time a, over `secs` seconds.
  const landing = (t, a, n, secs = 1.1) => K.clamp((t - a) / secs) * n;
  // A pin: its round head is the point itself; `needle` (0 to 1) shows the part in the box.
  function pin(G, m, v, k, { col = W.RED_D, needle = 0 } = {}) {
    if (k <= 0) return '';
    const x = G.X(m),
      y = G.Y(v) - (1 - k) * 50;
    return St.g(
      k,
      St.g(
        needle,
        `<path d="M ${f(x)} ${f(y)} v 44" stroke="${W.INK}" stroke-width="5" stroke-linecap="round"/>`,
      ) +
        `<circle cx="${f(x)}" cy="${f(y)}" r="15" fill="${col}" stroke="#FFFFFF" stroke-width="3"/><circle cx="${f(x - 5)}" cy="${f(y - 5)}" r="4" fill="#FFFFFF" opacity="0.75"/>`,
    );
  }
  // The string through the points: u draws it on (0 to 1); bend is how far (px) the middle of each
  // part hangs below the straight line (above it when negative).
  function string(G, pts, u, { bend = 0, col = W.SKY_D, w = 8, dash } = {}) {
    if (u <= 0) return '';
    const q = pts.map(([a, b]) => [G.X(a), G.Y(b)]),
      n = q.length - 1;
    let d = `M ${f(q[0][0])} ${f(q[0][1])}`;
    for (let i = 0; i < n; i++) {
      const r = K.clamp(u * n - i);
      for (let j = 1; j <= 12 && r > 0; j++) {
        const p = (r * j) / 12;
        d += ` L ${f(K.lerp(q[i][0], q[i + 1][0], p))} ${f(K.lerp(q[i][1], q[i + 1][1], p) + 4 * bend * p * (1 - p))}`;
      }
    }
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
  }
  // The orders of one class whose exact times nobody knows: small "?" boxes that drift about
  // inside the class, then (u to 1) gather in the middle of it.
  function unknown(G, t, [a, b], n, k, u = 0) {
    if (k <= 0) return '';
    const cx = G.X((a + b) / 2),
      half = (G.X(b) - G.X(a)) / 2 - 24;
    let s = '';
    for (let i = 0; i < n; i++) {
      const x = cx + (1 - u) * half * Math.sin(t * (0.5 + (i % 3) * 0.13) + i * 2.4),
        y = (G.Y(i) + G.Y(i + 1)) / 2;
      s += `<rect x="${f(x - 19)}" y="${f(y - 13)}" width="38" height="26" rx="5" fill="#FFFFFF" stroke="${W.INK}" stroke-width="2.5"/>${HUD.T(x, y + 9, '?', { size: 26, fill: W.INK })}`;
    }
    return St.g(k, s);
  }
  // A key: a piece of each string with the name of its set, one under the other.
  const key = (x, y, sets) =>
    sets
      .map(([k, name, col], i) =>
        St.g(
          k,
          `<path d="M ${x} ${y + i * 68 - 16} h 96" stroke="${col}" stroke-width="9" stroke-linecap="round"/><circle cx="${x + 48}" cy="${y + i * 68 - 16}" r="14" fill="${col}" stroke="#FFFFFF" stroke-width="3"/>` +
            HUD.T(x + 124, y + i * 68, name, { anchor: 'start', size: 50, fill: col }),
        ),
      )
      .join('');
  return { TURBO, MEGA, stack, stacks, landing, pin, string, unknown, key };
})();
