// The cast test clip: a school yard; the fourteen walk in, wave with their names, react, three
// run a lap, Youssef sits on the bench, and everyone cheers. Silent, 1920 x 1080, 26 seconds.
/* global Cast */
(() => {
  const W = 1920,
    H = 1080,
    DUR = 26,
    OUT = '#0A1A30',
    INK = '#0F2542';
  const f = (n) => n.toFixed(1);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const io = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);
  const back = (p) => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;
  const lerp = (a, b, k) => a + (b - a) * k;

  // ----- the yard (drawn once) ------------------------------------------------------------
  function yard() {
    let s = `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE0F5"/><stop offset="1" stop-color="#EAF4FB"/></linearGradient>
      <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E3D7BF"/><stop offset="1" stop-color="#EFE6D3"/></linearGradient></defs>`;
    s += `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
    for (const [x, y, k] of [
      [260, 120, 1],
      [1500, 90, 1.3],
      [980, 60, 0.8],
    ])
      s += `<g opacity="0.9" transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="0" rx="70" ry="26" fill="#FFFFFF"/><ellipse cx="40" cy="-14" rx="46" ry="26" fill="#FFFFFF"/><ellipse cx="-36" cy="-8" rx="36" ry="20" fill="#FFFFFF"/></g>`;
    // palms behind the school
    const palm = (x, y, h) => {
      let p = `<path d="M ${x} ${y} q 14 ${-h / 2} 4 ${-h}" stroke="${OUT}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M ${x} ${y} q 14 ${-h / 2} 4 ${-h}" stroke="#A9784A" stroke-width="13" fill="none" stroke-linecap="round"/>`;
      for (const a of [-160, -120, -70, -20, 20, 60])
        p += `<path d="M ${x + 4} ${y - h} q ${f(Math.cos((a * Math.PI) / 180) * 60)} ${f(Math.sin((a * Math.PI) / 180) * 60 - 30)} ${f(Math.cos((a * Math.PI) / 180) * 120)} ${f(Math.sin((a * Math.PI) / 180) * 60 + 30)}" stroke="${OUT}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M ${x + 4} ${y - h} q ${f(Math.cos((a * Math.PI) / 180) * 60)} ${f(Math.sin((a * Math.PI) / 180) * 60 - 30)} ${f(Math.cos((a * Math.PI) / 180) * 120)} ${f(Math.sin((a * Math.PI) / 180) * 60 + 30)}" stroke="#3E9B5C" stroke-width="11" fill="none" stroke-linecap="round"/>`;
      return p;
    };
    s += palm(140, 520, 330) + palm(1790, 520, 360);
    // the school
    const bx = 330,
      bw = 1260,
      by = 190;
    s += `<rect x="${bx}" y="${by}" width="${bw}" height="${540 - by}" fill="#EBD5AA" stroke="${OUT}" stroke-width="4"/>`;
    s += `<rect x="${bx - 14}" y="${by - 22}" width="${bw + 28}" height="30" rx="6" fill="#C99A5E" stroke="${OUT}" stroke-width="4"/>`;
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 8; c++) {
        if (r === 1 && (c === 3 || c === 4)) continue;
        const x = bx + 60 + c * 148,
          y = by + 50 + r * 150;
        s += `<rect x="${x}" y="${y}" width="96" height="100" rx="8" fill="#9CCBEB" stroke="${OUT}" stroke-width="4"/><path d="M ${x + 48} ${y} V ${y + 100} M ${x} ${y + 46} H ${x + 96}" stroke="#FFFFFF" stroke-width="5"/><path d="M ${x + 10} ${y + 36} l 24 -26" stroke="#FFFFFF" stroke-width="5" opacity="0.6" stroke-linecap="round"/><rect x="${x - 6}" y="${y + 100}" width="108" height="10" rx="3" fill="#C99A5E" stroke="${OUT}" stroke-width="3"/>`;
      }
    // door and sign
    const dx = bx + bw / 2;
    s += `<rect x="${dx - 110}" y="${by + 205}" width="220" height="${540 - by - 205}" rx="10" fill="#1C6FB7" stroke="${OUT}" stroke-width="4"/><path d="M ${dx} ${by + 205} V 540" stroke="${OUT}" stroke-width="4"/><circle cx="${dx - 16}" cy="${by + 280}" r="6" fill="#C9A35B"/><circle cx="${dx + 16}" cy="${by + 280}" r="6" fill="#C9A35B"/>`;
    s += `<rect x="${dx - 160}" y="${by + 130}" width="320" height="62" rx="14" fill="${INK}" stroke="${OUT}" stroke-width="4"/><text x="${dx}" y="${by + 173}" text-anchor="middle" font-family="Jost" font-weight="600" font-size="38" fill="#C9A35B">IG Skool</text>`;
    // low wall and the yard floor
    s += `<path d="M 0 540 H ${W} V 1080 H 0 Z" fill="url(#floor)"/>`;
    s += `<rect x="-10" y="520" width="${W + 20}" height="34" fill="#D9C39A" stroke="${OUT}" stroke-width="4"/>`;
    for (let x = 30; x < W; x += 120)
      s += `<path d="M ${x} 524 v 26" stroke="#BFA678" stroke-width="3"/>`;
    // court lines in perspective toward a point above the door
    const vp = [960, 250];
    const toFloor = (x) => {
      const k = (1080 - 560) / (1080 - vp[1]);
      return [vp[0] + (x - vp[0]) * k, 560];
    };
    for (const x of [-300, 2220]) {
      const [x0, y0] = toFloor(x);
      s += `<path d="M ${f(x0)} ${y0} L ${x} 1080" stroke="#FFFFFF" stroke-width="7" opacity="0.85"/>`;
    }
    s += `<path d="M 0 640 H ${W}" stroke="#FFFFFF" stroke-width="6" opacity="0.85"/>`;
    s += `<ellipse cx="960" cy="860" rx="330" ry="78" fill="none" stroke="#FFFFFF" stroke-width="7" opacity="0.85"/>`;
    s += `<path d="M 0 860 H ${W}" stroke="#FFFFFF" stroke-width="7" opacity="0.6"/>`;
    // a small goal on the left wall
    s += `<g opacity="0.95"><path d="M 30 640 V 560 H 230 V 640" fill="none" stroke="${OUT}" stroke-width="12" stroke-linejoin="round"/><path d="M 30 640 V 560 H 230 V 640" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round"/>`;
    for (let x = 50; x < 230; x += 20)
      s += `<path d="M ${x} 562 V 638" stroke="#FFFFFF" stroke-width="2" opacity="0.7"/>`;
    s += `</g>`;
    return s;
  }
  const BG = yard();

  // A bench at the back row, on the left, seen from the front.
  const BENCH = { x: 120, y: 760, s: 1.0 };
  const bench = () => {
    const { x, y } = BENCH,
      w = 190,
      top = y - 62;
    return `<g><rect x="${x - w / 2}" y="${top - 70}" width="${w}" height="20" rx="6" fill="#2E9E5B" stroke="${OUT}" stroke-width="4"/><rect x="${x - w / 2}" y="${top - 42}" width="${w}" height="20" rx="6" fill="#2E9E5B" stroke="${OUT}" stroke-width="4"/>
      <path d="M ${x - w / 2 + 16} ${top - 72} V ${y} M ${x + w / 2 - 16} ${top - 72} V ${y}" stroke="${OUT}" stroke-width="10"/><path d="M ${x - w / 2 + 16} ${top - 72} V ${y} M ${x + w / 2 - 16} ${top - 72} V ${y}" stroke="#5B6B7E" stroke-width="5"/>
      <rect x="${x - w / 2 - 6}" y="${top}" width="${w + 12}" height="18" rx="6" fill="#36B36A" stroke="${OUT}" stroke-width="4"/></g>`;
  };

  // ----- who stands where ------------------------------------------------------------------
  const BACK = ['youssef', 'hana', 'ahmed', 'layla', 'hadeer', 'eslam', 'mahmoud'];
  const FRONT = ['hussein', 'noha', 'omar', 'rehab', 'yassin', 'mohamed', 'yassir'];
  const kids = [];
  BACK.forEach((id, i) => kids.push({ id, row: 0, x: 300 + i * 220, y: 760, s: 1.0, i }));
  FRONT.forEach((id, i) => kids.push({ id, row: 1, x: 410 + i * 220, y: 975, s: 1.2, i }));
  kids.forEach((k, n) => {
    k.seed = n * 0.7;
    // back row enters from the left, front row from the right, the farthest first
    const order = k.row === 0 ? 6 - k.i : k.i;
    k.from = k.row === 0 ? -140 : W + 140;
    k.start = 0.8 + order * 0.45 + k.row * 0.2;
    k.speed = 300 * k.s;
    k.arrive = k.start + Math.abs(k.x - k.from) / k.speed;
  });
  const by = (id) => kids.find((k) => k.id === id);
  const waveOrder = kids
    .slice()
    .sort((a, b) => a.x - b.x)
    .map((k) => k.id);
  const WAVE0 = 8.2,
    REACT0 = 13.6,
    LAP0 = 15.6,
    SIT0 = 15.8,
    CHEER0 = 20.6;
  const RUNNERS = ['noha', 'omar', 'yassin'];
  const REACT = {
    ahmed: () => Cast.pose('holdUp', { face: 'excited', props: { card: '42' } }),
    hadeer: () => Cast.pose('holdCard', { face: 'proud', card: '3.5' }),
    eslam: () => Cast.pose('thumbsUp', { face: 'laughing' }),
    hussein: () => Cast.pose('pointUp', { face: 'surprised' }),
    layla: () => Cast.pose('point', { face: 'explaining' }),
    rehab: () => Cast.pose('handsOnHips', { face: 'determined' }),
    mohamed: () => Cast.pose('count', { face: 'explaining' }),
    yassir: () => Cast.pose('think', { face: 'thinking' }),
    hana: () => Cast.pose('puzzled', { face: 'puzzled' }),
    mahmoud: () => Cast.pose('armsFolded', { face: 'smug' }),
    youssef: () => Cast.pose('shrug', { face: 'puzzled' }),
    noha: () => Cast.pose('thumbsUp', { face: 'excited' }),
    omar: () => Cast.pose('celebrate', { face: 'laughing' }),
    yassin: () => Cast.pose('holdItem', { face: 'excited', props: { item: 'ball' } }),
  };

  // Blend two poses (limb angles, turn, bob, lean).
  const mixLimb = (a, b, k) => ({
    a: lerp(a.a, b.a, k),
    b: lerp(a.b, b.b, k),
    k: lerp(a.k ?? 1, b.k ?? 1, k),
    hand: k < 0.5 ? a.hand : b.hand,
  });
  const mix = (p, q, k) => {
    if (k <= 0) return p;
    if (k >= 1) return q;
    const base = k < 0.5 ? p : q;
    const A = p.arms || Cast.poses.stand.arms,
      B = q.arms || Cast.poses.stand.arms;
    const La = p.legs || Cast.poses.stand.legs,
      Lb = q.legs || Cast.poses.stand.legs;
    return {
      ...base,
      turn: lerp(p.turn || 0, q.turn || 0, k),
      bob: lerp(p.bob || 0, q.bob || 0, k),
      lean: lerp(p.lean || 0, q.lean || 0, k),
      headTilt: lerp(p.headTilt || 0, q.headTilt || 0, k),
      squash: lerp(p.squash || 0, q.squash || 0, k),
      arms: { L: mixLimb(A.L, B.L, k), R: mixLimb(A.R, B.R, k) },
      legs: { L: mixLimb(La.L, Lb.L, k), R: mixLimb(La.R, Lb.R, k) },
    };
  };
  const stand = (k, t, face = 'happy') => ({
    ...Cast.pose('stand', { face }),
    ...Cast.idle(t, k.seed),
  });

  // Where a kid is and how they stand at time t.
  function place(k, t) {
    const dir = k.row === 0 ? 1 : -1;
    let x = k.x,
      y = k.y,
      s = k.s,
      pose;
    const blink = Cast.blink(t, 2.9 + (k.seed % 1), k.seed);
    if (t < k.arrive) {
      const ph = 2 * Math.PI * 2.0 * (t - k.start);
      x = k.from + dir * k.speed * Math.max(0, t - k.start);
      pose = { ...Cast.walk(ph), turn: 90 * dir, face: 'happy' };
    } else {
      const settle = clamp((t - k.arrive) / 0.35);
      const end = { ...stand(k, t), turn: 0 };
      pose = mix({ ...Cast.walk(0), turn: 90 * dir }, end, io(settle));
      const w = WAVE0 + waveOrder.indexOf(k.id) * 0.36;
      if (t >= w && t < REACT0)
        pose = mix(
          pose,
          Cast.pose('wave', { face: 'happy', ...Cast.idle(t, k.seed) }),
          io(clamp((t - w) / 0.25)) * (1 - io(clamp((t - w - 1.6) / 0.3))),
        );
      if (t >= w && t < w + 1.2) pose = { ...pose, mouth: Cast.talk(t, k.i), face: 'happy' };
      if (t >= REACT0 && t < LAP0 + 0.2 && REACT[k.id]) {
        const r = { ...REACT[k.id](), ...Cast.idle(t, k.seed) };
        pose = mix(
          pose,
          r,
          io(clamp((t - REACT0 - k.i * 0.06) / 0.3)) * (1 - io(clamp((t - LAP0) / 0.3))),
        );
      }
    }
    // three run a lap: out to the right, back in from the right, a little in front of the row
    if (RUNNERS.includes(k.id) && t >= LAP0 && t < CHEER0) {
      const n = RUNNERS.indexOf(k.id),
        t0 = LAP0 + n * 0.25,
        sp = 620 * k.s;
      const outT = (W + 160 - k.x) / sp,
        backAt = LAP0 + 2.9 + n * 0.3;
      const ph = 2 * Math.PI * 2.4 * t;
      const lane = clamp(Math.min((t - t0) / 0.3, (backAt + (W + 160 - k.x) / sp - t) / 0.3));
      if (t >= t0 && t < t0 + outT) {
        x = k.x + sp * (t - t0);
        pose = { ...Cast.run(ph), turn: 90, face: 'laughing', hairSwing: Math.sin(ph) };
      } else if (t >= t0 + outT && t < backAt) x = -999;
      else if (t >= backAt) {
        const left = W + 160 - sp * (t - backAt);
        if (left > k.x) {
          x = left;
          pose = { ...Cast.run(ph), turn: -90, face: 'happy', hairSwing: Math.sin(ph) };
        } else {
          const st = clamp((k.x - left) / sp / 0.35);
          pose = mix(
            { ...Cast.run(ph), turn: -90 },
            { ...stand(k, t, 'tired'), ...Cast.pose('outOfBreath', { face: 'tired' }) },
            io(st),
          );
        }
      }
      y += 34 * lane;
      s *= 1 + 0.04 * lane;
    }
    // Youssef goes to sit on the bench
    if (k.id === 'youssef' && t >= SIT0) {
      const d = k.x - BENCH.x,
        walkT = d / (300 * k.s);
      if (t < SIT0 + walkT) {
        x = k.x - 300 * k.s * (t - SIT0);
        pose = { ...Cast.walk(2 * Math.PI * 2 * (t - SIT0)), turn: -90, face: 'happy' };
      } else {
        x = BENCH.x;
        const st = clamp((t - SIT0 - walkT) / 0.45);
        const sit = Cast.pose('sit', { face: 'happy', ...Cast.idle(t, k.seed), bob: 0 });
        pose = st < 1 ? mix({ ...Cast.walk(0), turn: -90 }, sit, io(st)) : sit;
        if (t >= CHEER0) pose = { ...sit, arms: Cast.poses.cheer.arms, face: 'cheer' };
      }
    }
    // everyone cheers at the end, jumping one after another
    if (t >= CHEER0 && k.id !== 'youssef') {
      const c = clamp((t - CHEER0 - k.i * 0.05) / 0.3);
      const hop = Math.max(0, Math.sin((t - CHEER0) * 6 + k.seed * 2.2));
      const ch = {
        ...Cast.pose('cheer', { face: 'cheer' }),
        bob: -hop * 22,
        squash: hop > 0.9 ? -0.03 : 0.02,
      };
      pose = mix(pose, ch, io(c));
    }
    return { x, y, s, pose: { blink, ...pose } };
  }

  // A name label over the head: a white pill with the kid's colour.
  function label(k, P, t) {
    const d = Cast.get(k.id),
      w = WAVE0 + waveOrder.indexOf(k.id) * 0.36;
    if (t < w || P.x < -200) return '';
    const p = back(clamp((t - w) / 0.4));
    // the back row's names sit over their heads, the front row's on the floor under their feet,
    // so no label covers another kid
    const below = k.row === 1;
    const hx = P.x,
      hy = below ? P.y + 44 : P.y - (d.height + 46) * P.s + (P.pose.bob || 0) * P.s;
    const nw = d.name.length * 13.6 + (/[mM]/.test(d.name) ? 8 : 0),
      tw = nw + 56;
    return `<g transform="translate(${f(hx)} ${f(hy)}) scale(${f(p)})" opacity="${f(clamp(p))}"><rect x="${f(-tw / 2)}" y="-20" width="${f(tw)}" height="40" rx="20" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/><circle cx="${f(-tw / 2 + 21)}" cy="0" r="8" fill="${d.signature}" stroke="${INK}" stroke-width="2"/><text x="${f(-tw / 2 + 37)}" y="8" font-family="Jost" font-weight="600" font-size="24" fill="${INK}">${d.name}</text><path d="${below ? 'M -7 -19 L 0 -28 L 7 -19' : 'M -7 19 L 0 28 L 7 19'}" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></g>`;
  }

  function frame(t) {
    let s = BG + bench();
    const placed = kids.map((k) => ({ k, P: place(k, t) }));
    placed.sort((a, b) => a.P.y - b.P.y);
    for (const { k, P } of placed) {
      if (P.x < -300) continue;
      const g = `<g transform="translate(${f(P.x)} ${f(P.y)}) scale(${f(P.s)})">${Cast.draw(k.id, P.pose)}</g>`;
      s += g;
    }
    for (const { k, P } of placed) s += label(k, P, t);
    // the title at the end
    const tt = clamp((t - CHEER0 - 0.8) / 0.5);
    if (tt > 0)
      s += `<g opacity="${f(tt)}" transform="translate(960 ${f(lerp(70, 96, back(tt)))})"><rect x="-330" y="-56" width="660" height="112" rx="28" fill="${INK}"/><text x="0" y="22" text-anchor="middle" font-family="Jost" font-weight="600" font-size="64" fill="#FFFFFF">IG Skool cast</text><path d="M -250 40 H 250" stroke="#C9A35B" stroke-width="3" stroke-linecap="round"/></g>`;
    const fade = Math.max(1 - t / 0.5, (t - (DUR - 0.5)) / 0.5, 0);
    if (fade > 0)
      s += `<rect width="${W}" height="${H}" fill="${INK}" opacity="${f(Math.min(1, fade))}"/>`;
    return s;
  }

  const v = document.getElementById('v');
  v.setAttribute('width', W);
  v.setAttribute('height', H);
  v.setAttribute('viewBox', `0 0 ${W} ${H}`);
  window.__size = [W, H];
  window.__dur = DUR;
  window.__setTime = (t) => {
    v.innerHTML = frame(t);
    return true;
  };
  document.fonts
    .load('600 40px Jost')
    .then(() => document.fonts.load('500 40px Inter'))
    .then(() => {
      window.__setTime(0);
      window.__ready = true;
    });
})();
