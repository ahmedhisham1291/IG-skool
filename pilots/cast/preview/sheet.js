// The cast sheet for the owner: all seventeen in a row at their heights, then one panel each with
// the front view, three expressions, one action pose, the colour and the personality.
/* global Cast */
(() => {
  const W = 3200,
    INK = '#0F2542',
    MUTED = '#51607A',
    LINE = '#DCE2EA';
  const f = (n) => n.toFixed(1);
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const text = (x, y, s, size, o = {}) =>
    `<text x="${f(x)}" y="${f(y)}" font-family="${o.font || 'Inter'}" font-weight="${o.weight || 500}" font-size="${size}" fill="${o.color || INK}" text-anchor="${o.anchor || 'start'}">${esc(s)}</text>`;
  const fig = (id, pose, x, y, k) =>
    `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">${Cast.draw(id, pose)}</g>`;
  // A head-and-shoulders crop of the character in a pose, box w x h (screen) centred at x, y.
  const bust = (id, pose, x, y, k) => {
    const F = Cast.frame(id, pose),
      [hx, hy] = F.headC;
    const w = 150,
      h = 150;
    return `<svg x="${f(x - (w * k) / 2)}" y="${f(y - (h * k) / 2)}" width="${f(w * k)}" height="${f(h * k)}" viewBox="${f(hx - w / 2)} ${f(hy - h / 2 - 6)} ${w} ${h}">${Cast.draw(id, { ...pose, noShadow: true })}</svg>`;
  };

  // What each panel shows: three expressions and one action, chosen to fit the personality.
  const SHOW = {
    omar: [['happy', 'oops', 'proud'], 'run', 'Running'],
    layla: [['explaining', 'determined', 'happy'], 'present', 'Showing the plan'],
    yassin: [['excited', 'thinking', 'cheer'], 'ball', 'With his football'],
    youssef: [['puzzled', 'surprised', 'happy'], 'puzzled', 'But why?'],
    hadeer: [['thinking', 'worried', 'proud'], 'card', 'Holding an answer card'],
    eslam: [['laughing', 'smug', 'oops'], 'thumbsUp', 'Thumbs up'],
    mahmoud: [['thinking', 'determined', 'proud'], 'sitWrite', 'Working at a desk'],
    noha: [['excited', 'tired', 'cheer'], 'run', 'Running'],
    ahmed: [['excited', 'oops', 'smug'], 'holdUp', 'First with an answer'],
    yassir: [['thinking', 'happy', 'surprised'], 'write', 'Drawing it out'],
    hana: [['happy', 'puzzled', 'laughing'], 'sitSide', 'Sitting on a chair'],
    mohamed: [['determined', 'explaining', 'happy'], 'count', 'Counting'],
    hussein: [['thinking', 'smug', 'surprised'], 'pointUp', 'Spotted the pattern'],
    rehab: [['determined', 'excited', 'laughing'], 'cheer', 'Let me try!'],
    aya: [['explaining', 'happy', 'thinking'], 'present', 'Explaining it'],
    talia: [['excited', 'determined', 'laughing'], 'ruler', 'Measuring it'],
    nadeen: [['smug', 'thinking', 'proud'], 'card56', 'Seven eights? 56'],
  };
  const action = (id, a) => {
    if (a === 'run') return { ...Cast.run(1.1), face: 'happy' };
    if (a === 'ruler') return Cast.pose('holdItem', { face: 'excited', props: { item: 'ruler' } });
    if (a === 'card56') return Cast.pose('holdCard', { face: 'smug', card: '56' });
    if (a === 'ball') return Cast.pose('holdItem', { face: 'excited', props: { item: 'ball' } });
    if (a === 'card') return Cast.pose('holdCard', { face: 'proud', card: '3.5' });
    if (a === 'holdUp') return Cast.pose('holdUp', { face: 'excited', props: { card: '42' } });
    if (a === 'sitWrite') return Cast.pose('sitWrite', { face: 'thinking' });
    if (a === 'sitSide') return Cast.pose('sitSide', { face: 'happy' });
    if (a === 'cheer') return Cast.pose('cheer', { face: 'cheer' });
    if (a === 'puzzled') return Cast.pose('puzzled', { face: 'puzzled' });
    if (a === 'pointUp') return Cast.pose('pointUp', { face: 'surprised' });
    if (a === 'write') return Cast.pose('write', { face: 'thinking' });
    return Cast.pose(a, { face: 'happy' });
  };

  let s = `<rect width="${W}" height="100%" fill="#F5F7FA"/>`;
  s += text(100, 150, 'IG Skool cast', 104, { font: 'Jost', weight: 600 });
  s += text(
    104,
    214,
    'Seventeen invented school friends, about 11 to 14. One rig, one look each, the same in every video.',
    36,
    { color: MUTED },
  );

  // The line-up, ordered by height, on a floor line with faint height marks.
  const kids = Cast.roster(),
    byH = kids.slice().sort((a, b) => a.height - b.height);
  const base = 900,
    K = 1.42,
    slot = (W - 200) / kids.length;
  for (const h of [100, 200, 300])
    s += `<path d="M 100 ${base - h * 1.6} H ${W - 100}" stroke="${LINE}" stroke-width="2" stroke-dasharray="6 10"/>`;
  s += `<path d="M 100 ${base} H ${W - 100}" stroke="${INK}" stroke-width="2"/>`;
  byH.forEach((d, i) => {
    const x = 100 + slot * (i + 0.5);
    s += fig(d.id, Cast.pose('stand', { face: 'happy', turn: i % 2 ? -12 : 12 }), x, base, K);
    s += `<rect x="${f(x - 40)}" y="${base + 18}" width="80" height="8" rx="4" fill="${d.signature}" stroke="${INK}" stroke-width="1.5"/>`;
    s += text(x, base + 70, d.name, 32, { font: 'Jost', weight: 600, anchor: 'middle' });
    s += text(x, base + 108, `${d.age}`, 28, { color: MUTED, anchor: 'middle' });
  });

  // The faces side by side: every kid's own eyes, nose and mouth, large.
  s += `<rect x="100" y="1060" width="${W - 200}" height="340" rx="20" fill="#FFFFFF" stroke="${LINE}" stroke-width="2"/>`;
  s += text(140, 1112, 'Faces', 40, { font: 'Jost', weight: 600 });
  kids.forEach((d, i) => {
    const x = 100 + slot * (i + 0.5);
    s += bust(d.id, { face: 'happy' }, x, 1238, 1.16);
    s += text(x, 1372, d.name, 26, { font: 'Jost', weight: 600, anchor: 'middle' });
  });

  // One panel per kid, in the rotation order: 3 columns, the closing note in the last place.
  const cols = 3,
    gap = 40,
    pw = (W - 200 - gap * (cols - 1)) / cols,
    ph = 820,
    top0 = 1440;
  const wrap = (t, n) => {
    const out = [''];
    for (const w of t.split(' '))
      if ((out.at(-1) + ' ' + w).trim().length > n) out.push(w);
      else out[out.length - 1] = (out.at(-1) + ' ' + w).trim();
    return out;
  };
  kids.forEach((d, i) => {
    const x0 = 100 + (i % cols) * (pw + gap),
      y0 = top0 + Math.floor(i / cols) * (ph + gap);
    const [faces, act, actLabel] = SHOW[d.id];
    s += `<rect x="${f(x0)}" y="${y0}" width="${f(pw)}" height="${ph}" rx="20" fill="#FFFFFF" stroke="${LINE}" stroke-width="2"/>`;
    s += `<circle cx="${f(x0 + 56)}" cy="${y0 + 66}" r="24" fill="${d.signature}" stroke="${INK}" stroke-width="2.5"/>`;
    s += text(x0 + 98, y0 + 84, d.name, 56, { font: 'Jost', weight: 600 });
    s += text(x0 + pw - 40, y0 + 82, `${d.kind}, ${d.age} · ${d.colour}`, 28, {
      color: MUTED,
      anchor: 'end',
    });
    wrap(d.personality, 62).forEach((l, j) => {
      s += text(x0 + 40, y0 + 140 + j * 36, l, 28, { color: INK });
    });
    // front view
    s += fig(d.id, Cast.pose('stand', { face: 'happy' }), x0 + 160, y0 + 760, 1.6);
    s += text(x0 + 160, y0 + 802, 'Front', 24, { color: MUTED, anchor: 'middle' });
    // three expressions
    faces.forEach((fc, j) => {
      const cx = x0 + 420 + j * 210,
        cy = y0 + 320;
      s += bust(d.id, { face: fc, turn: j === 1 ? 22 : 0 }, cx, cy, 1.3);
      s += text(cx, cy + 118, fc, 24, { color: MUTED, anchor: 'middle' });
    });
    // action pose
    const ap = action(d.id, act);
    const ax = x0 + 640,
      ay = y0 + 760;
    if (ap.sit && !ap.desk)
      s += `<g transform="translate(${ax} ${ay}) scale(1.05)">${Cast.chair(d.id, ap.turn || 0)}</g>`;
    s += fig(d.id, ap, ax, ay, 1.05);
    s += text(ax, y0 + 802, actLabel, 24, { color: MUTED, anchor: 'middle' });
  });
  // the closing note fills the last place of the grid
  const nx = 100 + (kids.length % cols) * (pw + gap),
    ny = top0 + Math.floor(kids.length / cols) * (ph + gap);
  s += `<rect x="${f(nx)}" y="${ny}" width="${f(pw)}" height="${ph}" rx="20" fill="${INK}"/>`;
  [
    ['How the cast is used', 48, 'Jost', 600, '#FFFFFF'],
    ['', 16],
    ['Each kid looks the same in every video:', 28],
    ['same hair, skin, clothes and colour.', 28],
    ['Two or three kids per video, in turn from a', 28],
    ['fixed rotation: everyone appears as often,', 28],
    ['and every group of three has a girl.', 28],
    ['Mistakes rotate too: nobody is the one', 28],
    ['who always gets it wrong.', 28],
    ['No teacher: the narrator speaks over the scenes.', 28],
    ['', 16],
    ['Hadeer, Rehab, Hana and Aya wear a hijab;', 28, 'Inter', 600, '#C9A35B'],
    ['Layla, Noha, Talia and Nadeen do not.', 28, 'Inter', 600, '#C9A35B'],
  ].reduce((y, [t, size, font, weight, color]) => {
    if (t) s += text(nx + 56, y, t, size, { font, weight, color: color || '#DCE2EA' });
    return y + size * 1.7;
  }, ny + 110);

  const H = top0 + Math.ceil((kids.length + 1) / cols) * (ph + gap) + 60;
  const v = document.getElementById('v');
  v.setAttribute('width', W);
  v.setAttribute('height', H);
  v.setAttribute('viewBox', `0 0 ${W} ${H}`);
  window.__size = [W, H];
  window.__dur = 0;
  window.__setTime = () => {
    v.innerHTML = s;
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
