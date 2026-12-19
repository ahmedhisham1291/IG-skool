// The same moment for both looks: the opening of the Perimeter lesson.
// The pitch is 50 m by 30 m; the runner goes round it once. Every number shown comes from here.
window.TL = (() => {
  const L = 50,
    W = 30;
  const sides = [
    { len: L, t: 4.0, dur: 4.6 }, // near long side, left to right
    { len: W, t: 9.0, dur: 3.2 }, // right short side, going away
    { len: L, t: 12.6, dur: 4.6 }, // far long side, right to left
    { len: W, t: 17.6, dur: 3.2 }, // left short side, coming back
  ];
  // Corners in metres on the ground: x along the long side, z across (z = 0 is the near side).
  const corners = [
    { x: 0, z: 0 },
    { x: L, z: 0 },
    { x: L, z: W },
    { x: 0, z: W },
  ];
  const total = sides.reduce((s, d) => s + d.len, 0);
  if (total !== 160 || 2 * (L + W) !== 160) throw new Error('perimeter check failed');
  const scenes = [4.0, 17.4, 6.0, 7.6]; // intro, the run, the total, the joke (35 s)
  const tTotal = 21.4,
    tFormula = 23.4,
    tJoke = 27.4;
  const captions = [
    [0.4, 3.9, 'This is Youssef. Today he runs once round the edge of the pitch.'],
    [4.0, 8.9, 'First, a long side: 50 metres.'],
    [9.0, 12.5, 'Then a short side: 30 metres.'],
    [12.6, 17.5, 'Another long side: 50 more metres.'],
    [17.6, 21.3, 'And the last short side: 30 metres.'],
    [21.4, 27.3, 'All the way round: 50 + 30 + 50 + 30 = 160 metres.'],
    [27.4, 35.0, 'That distance all the way round is the perimeter.'],
  ];
  const ease = {
    io: (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2),
    out: (p) => 1 - (1 - p) ** 3,
    back: (p) => {
      const c = 1.9;
      return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2;
    },
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const prog = (t, a, d) => clamp((t - a) / d);
  // Where the runner is at time t: position on the ground, side index, and metres run so far.
  function runner(t) {
    let run = 0;
    for (let i = 0; i < 4; i++) {
      const s = sides[i];
      const a = corners[i],
        b = corners[(i + 1) % 4];
      if (t < s.t)
        return { ...a, side: i, run, moving: false, dir: { x: b.x - a.x, z: b.z - a.z } };
      if (t <= s.t + s.dur) {
        const p = (t - s.t) / s.dur;
        return {
          x: a.x + (b.x - a.x) * p,
          z: a.z + (b.z - a.z) * p,
          side: i,
          run: run + s.len * p,
          moving: true,
          dir: { x: (b.x - a.x) / s.len, z: (b.z - a.z) / s.len },
        };
      }
      run += s.len;
    }
    return { ...corners[0], side: 4, run: total, moving: false, dir: { x: 1, z: 0 } };
  }
  const caption = (t) => (captions.find(([a, b]) => t >= a && t < b) || [0, 0, ''])[2];
  return {
    L,
    W,
    sides,
    corners,
    total,
    scenes,
    tTotal,
    tFormula,
    tJoke,
    captions,
    caption,
    ease,
    clamp,
    prog,
    runner,
  };
})();
