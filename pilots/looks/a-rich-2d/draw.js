// One frame of sample A: the world, Youssef, labels, bubbles and confetti, in painter's order.
(() => {
  const { ease, prog, clamp } = TL;
  const H = 4.2; // Youssef's height on the pitch in metres (cartoon scale)
  const tEnd = TL.sides[3].t + TL.sides[3].dur;

  // Youssef (cast member) on the pitch: waits, runs the four sides, is out of breath, reacts.
  function youssef(t, r) {
    const P = World.P;
    const foot = P(r.x, 0, r.z);
    const k = (World.F * H) / foot.z / Cast.get('youssef').height;
    const b = Cast.blink(t, 3.1, 0.7);
    let pose;
    if (t < 3.7) pose = { ...Cast.pose('stand'), face: 'happy', blink: b, turn: t < 3.3 ? 0 : 35 };
    else if (t < tEnd) {
      const ahead = P(r.x + r.dir.x * 2, 0, r.z + r.dir.z * 2);
      let dx = ahead.x - foot.x;
      if (Math.abs(dx) < 4) dx = r.side === 1 ? 1 : -1;
      const run = clamp((t - 3.7) / 0.3);
      pose = {
        ...Cast.run(2 * Math.PI * 2.5 * t),
        blink: b,
        face: r.run > 100 ? 'tired' : 'happy',
      };
      pose.turn = dx > 0 ? 90 : -90;
      pose.lean *= run;
    } else if (t < TL.tJoke)
      pose = {
        ...Cast.pose('outOfBreath'),
        face: 'tired',
        open: 0.5 + 0.5 * Math.sin(t * 13),
        bob: 3 * Math.sin(t * 13),
      };
    else if (t < TL.tJoke + 2.8) pose = { ...Cast.pose('shrug'), face: 'surprised' };
    else pose = { ...Cast.pose('stand'), face: 'deadpan', blink: b };
    const svg = `<g transform="translate(${foot.x.toFixed(1)},${foot.y.toFixed(1)}) scale(${k.toFixed(4)})">${Cast.draw('youssef', { ...pose, noShadow: true })}</g>`;
    const sw = foot.z;
    const shadow = `<ellipse cx="${(foot.x + (0.25 * World.F) / sw).toFixed(1)}" cy="${(foot.y + (0.1 * World.F) / sw).toFixed(1)}" rx="${((World.F * 1.1) / sw).toFixed(1)}" ry="${((World.F * 0.32) / sw).toFixed(1)}" fill="#0A1A30" opacity="0.28" filter="url(#soft)"/>`;
    return { z: foot.z, svg: shadow + svg, head: { x: foot.x, y: foot.y - 250 * k }, k };
  }

  function bubble(t, a, text, x, y, w, tail) {
    if (t < a) return '';
    const k = ease.back(prog(t, a, 0.45));
    return `<g transform="translate(${x},${y}) scale(${k.toFixed(3)})">
      <path d="M ${-w / 2 + 40} 0 H ${w / 2 - 40} a 40 40 0 0 1 40 40 v 28 a 40 40 0 0 1 -40 40 H ${-w / 2 + 70} L ${tail[0]} ${tail[1]} L ${-w / 2 + 40} 108 a 40 40 0 0 1 -40 -40 v -28 a 40 40 0 0 1 40 -40 Z"
        fill="#FFFFFF" stroke="#0F2542" stroke-width="5" stroke-linejoin="round"/>
      <text x="0" y="70" text-anchor="middle" font-family="Jost" font-weight="600" font-size="48" fill="#0F2542">${text}</text></g>`;
  }

  function confetti(t) {
    const dt = t - TL.tTotal;
    if (dt < 0 || dt > 3.2) return '';
    return World.confetti
      .map((c) => {
        const u = dt - c.d;
        if (u < 0) return '';
        const x = c.x + c.vx * u,
          y = 260 + c.vy * u + 700 * u * u;
        return `<rect x="-9" y="-5" width="18" height="10" rx="2" fill="${c.c}" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(c.spin * u * 60).toFixed(0)})" opacity="${clamp(1 - (u - 2.4) / 0.6)}"/>`;
      })
      .join('');
  }

  const defs = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C6FB7"/><stop offset="0.55" stop-color="#3498DB"/><stop offset="1" stop-color="#BFE3F7"/></linearGradient>
    <radialGradient id="sun"><stop offset="0" stop-color="#FFF6DD" stop-opacity="0.95"/><stop offset="0.35" stop-color="#FCE7B0" stop-opacity="0.5"/><stop offset="1" stop-color="#FCE7B0" stop-opacity="0"/></radialGradient>
    <radialGradient id="vign" cx="0.5" cy="0.4" r="0.7"><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0A1A30" stop-opacity="0.5"/></radialGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter></defs>`;

  World.draw = (t) => {
    const r = TL.runner(t);
    World.camera(t, r);
    const y = youssef(t, r);
    const items = [
      ...World.goal(0, 1),
      ...World.goal(TL.L, -1),
      ...World.props(),
      ...TL.corners
        .slice(1)
        .map((c) => World.flag(c.x === 0 ? -0.6 : c.x + 0.6, c.z === 0 ? -0.6 : c.z + 0.6, t)),
      y,
    ]
      .sort((a, b) => b.z - a.z)
      .map((i) => i.svg)
      .join('');
    const hx = y.head.x,
      hy = y.head.y;
    const shown =
      t < TL.tJoke + 2.8
        ? bubble(t, TL.tJoke + 0.2, '160 metres?!', hx + 430, hy - 10, 470, [-120, 150])
        : '';
    const fade = 1 - clamp(t / 0.5);
    return (
      defs +
      World.sky(t) +
      World.backdrop() +
      World.ground() +
      World.trail(r.run) +
      items +
      World.labels(t) +
      shown +
      confetti(t) +
      Teacher.draw(t) +
      (fade > 0 ? `<rect width="1920" height="1080" fill="#0F2542" opacity="${fade}"/>` : '')
    );
  };
})();
