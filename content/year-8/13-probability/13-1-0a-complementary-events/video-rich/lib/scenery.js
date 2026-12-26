// Scenery shared by every setting, in one style: flat shapes with a navy outline on the props,
// soft blurred shadows, layered greens. Each function takes a camera from W3.cam.
window.Sc = (() => {
  const { shade, rng } = W3;
  const OUT = '#0A1A30';
  const defs = `<defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C6FB7"/><stop offset="0.6" stop-color="#3498DB"/><stop offset="1" stop-color="#BFE3F7"/></linearGradient>
    <linearGradient id="skyGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B5C99"/><stop offset="0.55" stop-color="#E9A86A"/><stop offset="1" stop-color="#FCE3B0"/></linearGradient>
    <radialGradient id="sun"><stop offset="0" stop-color="#FFF6DD" stop-opacity="0.95"/><stop offset="0.35" stop-color="#FCE7B0" stop-opacity="0.5"/><stop offset="1" stop-color="#FCE7B0" stop-opacity="0"/></radialGradient>
    <radialGradient id="vign" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0A1A30" stop-opacity="0.45"/></radialGradient>
    <radialGradient id="lamp" cx="0.35" cy="0.2" r="0.9"><stop offset="0" stop-color="#FFF4DC" stop-opacity="0.35"/><stop offset="1" stop-color="#FFF4DC" stop-opacity="0"/></radialGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#B9814B"/><stop offset="0.5" stop-color="#C98F56"/><stop offset="1" stop-color="#A9713F"/></linearGradient>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter>
    <filter id="blur3" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>`;

  const cloudSet = [
    [200, 90, 1.2],
    [760, 60, 0.9],
    [1300, 120, 1.1],
    [1750, 70, 0.8],
  ];
  function cloud(x, y, s, op = 0.92) {
    return `<g transform="translate(${x.toFixed(1)},${y}) scale(${s})" opacity="${op}"><ellipse cx="0" cy="0" rx="90" ry="34" fill="#fff"/>
      <ellipse cx="-50" cy="8" rx="56" ry="26" fill="#fff"/><ellipse cx="54" cy="6" rx="62" ry="28" fill="#fff"/>
      <ellipse cx="10" cy="-22" rx="50" ry="30" fill="#fff"/><ellipse cx="0" cy="18" rx="120" ry="12" fill="#DCE2EA" opacity="0.6"/></g>`;
  }
  // Sky above the horizon, drifting clouds, and a ground colour below the horizon.
  function sky(C, t, o = {}) {
    const hz = C.horizon();
    const cl = (o.clouds ?? cloudSet)
      .map(([x, y, s]) => cloud(((x + t * 12 * s) % 2300) - 160, y + Math.min(0, hz - 420), s))
      .join('');
    return `<rect width="1920" height="1080" fill="url(#${o.gold ? 'skyGold' : 'sky'})"/>
      <circle cx="${o.sunX ?? 260}" cy="${(o.sunY ?? 120) + Math.min(0, hz - 420)}" r="${o.gold ? 190 : 140}" fill="url(#sun)"/>${cl}
      <rect y="${hz.toFixed(1)}" width="1920" height="${Math.max(0, 1080 - hz).toFixed(1)}" fill="${o.ground || '#17694C'}"/>`;
  }
  // A billboard tree standing at (x, z), h tall.
  function tree(C, x, z, h, kind = 0) {
    const b = C.P(x, 0, z),
      tp = C.P(x, h, z),
      px = b.y - tp.y,
      r = px * 0.34;
    const g = [
      ['#1D5A48', '#236B55', '#2E8064'],
      ['#2F7A3E', '#3A9150', '#4EA862'],
    ][kind % 2];
    const tw = px * 0.06;
    const sh = `<ellipse cx="${b.x + r * 0.5}" cy="${b.y}" rx="${r * 1.3}" ry="${r * 0.28}" fill="${OUT}" opacity="0.2" filter="url(#soft)"/>`;
    return {
      z: b.z,
      svg: `${sh}<rect x="${b.x - tw / 2}" y="${tp.y + r}" width="${tw}" height="${b.y - tp.y - r}" fill="#6B4A2B" stroke="${OUT}" stroke-width="2"/>
      <circle cx="${b.x}" cy="${tp.y + r * 1.05}" r="${r}" fill="${g[0]}" stroke="${OUT}" stroke-width="2"/>
      <circle cx="${b.x - r * 0.55}" cy="${tp.y + r * 1.45}" r="${r * 0.72}" fill="${g[1]}" stroke="${OUT}" stroke-width="2"/>
      <circle cx="${b.x + r * 0.55}" cy="${tp.y + r * 1.35}" r="${r * 0.78}" fill="${g[1]}" stroke="${OUT}" stroke-width="2"/>
      <circle cx="${b.x - r * 0.15}" cy="${tp.y + r * 0.75}" r="${r * 0.42}" fill="${g[2]}"/>`,
    };
  }
  function bush(C, x, z, s = 1, col = '#2E8064') {
    const b = C.P(x, 0, z),
      r = C.k(x, 0, z) * 0.55 * s;
    return {
      z: b.z,
      svg: `<ellipse cx="${b.x + r * 0.3}" cy="${b.y}" rx="${r * 1.6}" ry="${r * 0.3}" fill="${OUT}" opacity="0.18" filter="url(#soft)"/>
      <circle cx="${b.x - r * 0.6}" cy="${b.y - r * 0.6}" r="${r * 0.75}" fill="${shade(col, -0.12)}" stroke="${OUT}" stroke-width="2"/>
      <circle cx="${b.x + r * 0.6}" cy="${b.y - r * 0.55}" r="${r * 0.7}" fill="${shade(col, -0.05)}" stroke="${OUT}" stroke-width="2"/>
      <circle cx="${b.x}" cy="${b.y - r * 0.95}" r="${r * 0.85}" fill="${col}" stroke="${OUT}" stroke-width="2"/>`,
    };
  }
  const petals = ['#E8423F', '#F2C94C', '#F5F7FA', '#E58FB5', '#9B6BD3', '#F29E4C'];
  function flower(C, x, z, i, t = 0, s = 1) {
    const b = C.P(x, 0, z),
      k = C.k(x, 0, z) * s,
      h = 0.32 * k,
      sw = Math.sin(t * 1.6 + i) * 0.03 * k;
    const cx = b.x + sw,
      cy = b.y - h,
      r = 0.07 * k,
      col = petals[i % petals.length];
    let p = '';
    for (let j = 0; j < 5; j++) {
      const a = (j / 5) * Math.PI * 2;
      p += `<circle cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 0.8).toFixed(1)}" r="${(r * 0.75).toFixed(1)}" fill="${col}"/>`;
    }
    return {
      z: b.z,
      svg: `<path d="M ${b.x} ${b.y} Q ${b.x - sw} ${b.y - h * 0.5} ${cx} ${cy}" stroke="#2E7D4F" stroke-width="${Math.max(1.5, 0.02 * k)}" fill="none"/>
      <ellipse cx="${b.x + 0.04 * k}" cy="${b.y - h * 0.45}" rx="${0.05 * k}" ry="${0.022 * k}" fill="#3A9150"/>${p}<circle cx="${cx}" cy="${cy}" r="${r * 0.6}" fill="#F2C94C" stroke="#8A6A24" stroke-width="1"/>`,
    };
  }
  // A simple house with a pitched roof (gable facing the camera side z0).
  function house(C, x0, z0, x1, z1, h, wall = '#F2E6D0', roof = '#C25A3C') {
    const items = [C.box(x0, z0, x1, z1, h, wall)];
    const mx = (x0 + x1) / 2,
      rh = h * 0.55;
    const r1 = C.poly(
      [
        [x0 - 0.3, h, z0 - 0.3],
        [x1 + 0.3, h, z0 - 0.3],
        [x1 + 0.3, h + rh, (z0 + z1) / 2],
        [x0 - 0.3, h + rh, (z0 + z1) / 2],
      ],
      `fill="${roof}" stroke="${OUT}" stroke-width="2.5" stroke-linejoin="round"`,
    );
    let win = '';
    const nw = Math.max(1, Math.round((x1 - x0) / 3));
    for (let i = 0; i < nw; i++) {
      const wx = x0 + ((x1 - x0) * (i + 0.5)) / nw;
      win += C.poly(
        [
          [wx - 0.6, h * 0.45, z0 - 0.01],
          [wx + 0.6, h * 0.45, z0 - 0.01],
          [wx + 0.6, h * 0.8, z0 - 0.01],
          [wx - 0.6, h * 0.8, z0 - 0.01],
        ],
        `fill="#BFE3F7" stroke="${OUT}" stroke-width="2"`,
      );
    }
    const door = C.poly(
      [
        [mx - 0.5, 0, z0 - 0.01],
        [mx + 0.5, 0, z0 - 0.01],
        [mx + 0.5, h * 0.36, z0 - 0.01],
        [mx - 0.5, h * 0.36, z0 - 0.01],
      ],
      `fill="#6B4A2B" stroke="${OUT}" stroke-width="2"`,
    );
    return { z: items[0].z, svg: items[0].svg + win + door + r1 };
  }
  // Ground speckle: little grass tufts scattered on a rectangle (seeded).
  function tufts(C, x0, z0, x1, z1, n, col = '#1B6E4A', seed = 3, hgt = 0.12) {
    const r = rng(seed);
    let d = '';
    for (let i = 0; i < n; i++) {
      const x = x0 + r() * (x1 - x0),
        z = z0 + r() * (z1 - z0),
        h = hgt * (0.6 + r() * 0.6);
      const a = C.P(x, 0, z),
        b = C.P(x - h * 0.6, h, z),
        c = C.P(x + h * 0.7, h * 0.8, z);
      if (a.z < 0.3) continue;
      d += `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
    }
    return `<path d="${d}" stroke="${col}" stroke-width="1.8" opacity="0.5"/>`;
  }
  // A soft shadow ellipse on the ground under a thing.
  function shadow(C, x, z, rx, rz, op = 0.25) {
    const p = C.P(x + rx * 0.2, 0, z + rz * 0.2),
      k = C.k(x, 0, z);
    return `<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="${(rx * k).toFixed(1)}" ry="${(rz * k * 0.45).toFixed(1)}" fill="${OUT}" opacity="${op}" filter="url(#soft)"/>`;
  }
  return { defs, sky, cloud, tree, bush, flower, house, tufts, shadow, OUT };
})();
