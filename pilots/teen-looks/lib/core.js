// The shared moment of the three look samples: all the factors of 120 by pairs in order, stopping
// when the left side meets the right side. Every number is computed here and checked; the
// narration lines are the Factors script's own words (scene 3), shortened to about 34 seconds.
window.K = (() => {
  const N = 120;
  const steps = [];
  const right = new Set();
  for (let d = 1; !right.has(d); d++) {
    const ok = N % d === 0;
    steps.push({ d, ok, q: Math.floor(N / d), r: N % d });
    if (ok) right.add(N / d);
  }
  const pairs = steps.filter((s) => s.ok).map((s) => [s.d, s.q]);
  const factors = [...pairs.map((p) => p[0]), ...pairs.map((p) => p[1]).reverse()];
  const brute = [];
  for (let d = 1; d <= N; d++) if (N % d === 0) brute.push(d);
  const fails = steps.filter((s) => !s.ok).map((s) => s.d);
  if (
    factors.join() !== brute.join() ||
    factors.length !== 16 ||
    pairs.length !== 8 ||
    fails.join() !== '7,9,11' ||
    steps.length !== 11
  )
    throw new Error('factors of 120: data check failed');
  const stopAt = steps.length + 1; // 12, already on the right

  // Timeline: when each test starts (seconds), and the caption lines.
  const T = { intro: 0, order: 2.6, partner: 5.2, stop: 24.8, met: 28.0, total: 30.2, end: 34.0 };
  const DUR = { 1: 1.4, 7: 3.2, 8: 1.2, 9: 2.4, 10: 1.2, 11: 1.2 };
  const notFactor = { t0: 17.9, t1: 18.8 };
  let t = 7.8;
  for (const s of steps) {
    s.t = t;
    t += (DUR[s.d] || 1.1) + (s.d === 7 ? notFactor.t1 - notFactor.t0 : 0);
  }
  if (Math.abs(t - T.stop) > 1e-6) throw new Error('timeline: steps do not end at the stop');
  const say = {
    1: 'One times one hundred and twenty.',
    2: 'Two times sixty.',
    3: 'Three times forty.',
    4: 'Four times thirty.',
    5: 'Five times twenty-four.',
    6: 'Six times twenty.',
    7: 'Seven? One hundred and twenty divided by seven is seventeen, remainder one.',
    8: 'Eight times fifteen.',
    9: 'Nine? Thirteen, remainder three. No.',
    10: 'Ten times twelve.',
    11: 'Eleven? No.',
  };
  const lines = [
    { t0: T.intro, text: 'Find all the factors of one hundred and twenty.' },
    { t0: T.order, text: 'Test the whole numbers in order, starting at one.' },
    { t0: T.partner, text: 'Every time one works, write down its partner.' },
    ...steps.map((s) => ({ t0: s.t, text: say[s.d] })),
    { t0: notFactor.t0, text: 'Not a factor.' },
    { t0: T.stop, text: 'The next number to test is twelve, and twelve is already on the right.' },
    { t0: T.met, text: 'The left side has met the right side, so stop.' },
    { t0: T.total, text: 'Sixteen factors, eight pairs, and nothing missed.' },
  ].sort((a, b) => a.t0 - b.t0);
  const caption = (tt) => {
    if (tt > T.end - 0.6) return '';
    let c = '';
    for (const l of lines) if (tt >= l.t0) c = l.text;
    return c;
  };

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const prog = (tt, a, d) => clamp((tt - a) / d);
  const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
  const out = (u) => 1 - (1 - u) ** 3;
  const mix = (a, b, k) => a + (b - a) * k;
  const f = (n) => (Math.round(n * 10) / 10).toString();
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const text = (x, y, s, o = {}) =>
    `<text x="${f(x)}" y="${f(y)}" font-family="${o.fam || 'Jost'}" font-weight="${o.weight || 500}" font-size="${o.size || 32}" fill="${o.fill || '#0F2542'}" text-anchor="${o.anchor || 'middle'}"${o.op !== undefined ? ` opacity="${o.op.toFixed(3)}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;
  // The step being tested at time t (or null before the first, 'stop' after the last).
  const current = (tt) => {
    if (tt < steps[0].t) return null;
    if (tt >= T.stop) return 'stop';
    let c = steps[0];
    for (const s of steps) if (tt >= s.t) c = s;
    return c;
  };
  const C = {
    ink: '#0F2542',
    ink2: '#41536B',
    paper: '#F5F7FA',
    surface: '#FFFFFF',
    line: '#DCE2EA',
    brass: '#C9A35B',
    brassDeep: '#8A6A24',
    sky: '#3498DB',
    skyDeep: '#1C6FB7',
    red: '#C0392B',
  };
  return {
    N,
    steps,
    pairs,
    factors,
    fails,
    stopAt,
    T,
    notFactor,
    lines,
    caption,
    clamp,
    prog,
    ease,
    out,
    mix,
    f,
    esc,
    text,
    current,
    C,
  };
})();
