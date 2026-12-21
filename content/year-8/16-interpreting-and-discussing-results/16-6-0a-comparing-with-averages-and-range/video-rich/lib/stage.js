// The stage of every scene: the Year 8 classroom after school on the left, the three kids in it,
// and the white working sheet on the right. Also the slide tabs (which of the five assembly
// slides is on the sheet) and small helpers for timed ink text.
window.St = (() => {
  const { ease, prog, mix } = K;
  const W = Work;
  // The classroom with the three kids. poses: { <kid id>: pose }; drift: camera move.
  function room(t, S, poses, o = {}) {
    const k1 = ease.io(prog(t, 0, S.dur));
    const C = W3.cam({
      pos: mix(o.from || [-0.4, 1.45, -5.0], o.to || [-0.6, 1.4, -4.5], k1),
      tgt: o.tgt || [-0.6, 1.0, 3],
      fov: o.fov || 42,
      cx: o.cx || 520,
      cy: o.cy || 470,
    });
    const R = Pl.classroom(C, t, o);
    // left to right: Kids.ids in order
    const X = o.x || [-1.55, -0.5, 0.55];
    const Z = o.z || [0.6, 0.2, 0.6];
    return (
      R.bg +
      W3.paint([...R.items, ...Kids.ids.map((id, i) => Kids.at(C, id, X[i], Z[i], t, poses[id]))])
    );
  }
  const P = (name, face, turn, extra = {}) => ({ ...Cast.pose(name), face, turn, ...extra });
  const H = (item, face, turn, extra = {}) => ({ ...Kids.holding(item), face, turn, ...extra });
  // Pick the pose for time t from [[from, pose], ...] in order.
  const by = (t, list) => {
    let p = list[0][1];
    for (const [a, q] of list) if (t >= a) p = q;
    return p;
  };
  // Ink text that fades in at a (and out at b, when given).
  function ink(t, a, x, y, s, o = {}) {
    let k = W.fadeIn(t, a, o.d || 0.4);
    if (o.out != null) k *= 1 - W.fadeIn(t, o.out, 0.35);
    if (k <= 0) return '';
    return `<g opacity="${k.toFixed(3)}">${HUD.T(x, y, s, { anchor: o.anchor || 'start', fam: o.fam || 'Inter', weight: o.weight || 500, size: o.size || 28, fill: o.fill || W.INK })}</g>`;
  }
  // The five slide tabs across the top of the sheet; cur is 1..5 (0: none).
  function tabs(x, y, cur, k = 1, done = []) {
    if (k <= 0) return '';
    let s = `<g opacity="${k.toFixed(3)}">`;
    for (let i = 1; i <= 5; i++) {
      const xx = x + (i - 1) * 132,
        on = i === cur;
      s += `<rect x="${xx}" y="${y}" width="118" height="44" rx="14" fill="${on ? W.INK : '#FFFFFF'}" stroke="${on ? W.INK : W.LINE}" stroke-width="2"/>`;
      s += HUD.T(xx + 59, y + 30, `Slide ${i}`, {
        fam: 'Inter',
        weight: 600,
        size: 22,
        fill: on ? '#FFFFFF' : done.includes(i) ? W.GREEN_D : W.INK2,
      });
    }
    return s + '</g>';
  }
  // A verdict line: a green tick or red cross and its words.
  function verdict(t, a, x, y, good, words, o = {}) {
    const k = W.fadeIn(t, a, 0.45);
    if (k <= 0) return '';
    const col = good ? W.GREEN_D : W.RED_D;
    return `<g opacity="${k.toFixed(3)}">${HUD.T(x, y, good ? '✓' : '✗', { anchor: 'start', fam: 'Inter', size: o.size || 34, fill: col })}${HUD.T(x + 44, y, words, { anchor: 'start', fam: 'Jost', weight: 600, size: o.size || 34, fill: col })}</g>`;
  }
  return { room, P, H, by, ink, tabs, verdict };
})();
