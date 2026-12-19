// Ahmed's character sheet (pilot): turnaround, outfits, expressions, poses, hands, palette, scale.
(() => {
  const { T, fig, headOnly, handCell, section, swatch } = Sheet;
  const A = Cast.get('ahmed');
  let s = T(80, 100, 'Ahmed, the teacher', {
    anchor: 'start',
    font: 'Jost',
    w: 600,
    size: 72,
    fill: '#0F2542',
  });
  s += T(
    80,
    140,
    'IG Skool cast · character sheet · one shared rig: every video draws him from this file',
    { anchor: 'start', size: 30 },
  );
  s += section(60, 170, 2000, 800, 'Turnaround');
  [
    ['Front', 0],
    ['Three-quarter', 35],
    ['Side', 90],
    ['Back', 180],
  ].forEach(([n, turn], i) => {
    s += fig('ahmed', { ...Cast.pose('stand'), turn, face: 'happy' }, 300 + i * 470, 890, 2.0);
    s += T(300 + i * 470, 945, n);
  });
  s += section(2100, 170, 1440, 800, 'Outfits and accessory');
  s +=
    fig('ahmed', { ...Cast.pose('stand'), face: 'happy' }, 2340, 890, 1.8) +
    T(2340, 945, 'Default: navy T-shirt');
  s +=
    fig(null, { ...Cast.pose('stand'), face: 'happy' }, 2820, 890, 1.8, {
      ...A,
      outfit: A.outfits.hoodie,
    }) + T(2820, 945, 'Grey zip hoodie');
  s +=
    fig(null, { ...Cast.pose('stand'), face: 'explaining' }, 3300, 890, 1.8, {
      ...A,
      glasses: { color: '#6E737A' },
    }) + T(3300, 945, 'Glasses (optional, off)');
  s += section(60, 1000, 3480, 520, 'Expressions');
  [
    'happy',
    'explaining',
    'thinking',
    'surprised',
    'confused',
    'oops',
    'proud',
    'laughing',
    'tired',
    'deadpan',
  ].forEach((f, i) => {
    s +=
      headOnly('ahmed', f, 250 + i * 340, 1270, 2.2) +
      T(250 + i * 340, 1490, f === 'oops' ? 'oops (mistake)' : f);
  });
  s += section(60, 1550, 3480, 560, 'Poses');
  const poses = [
    ['point', 'Pointing at the board', 'explaining'],
    ['armsFolded', 'Arms folded, listening', 'listening'],
    ['pointer', 'With a pointer', 'explaining'],
    ['think', 'Thinking', 'thinking'],
    ['write', 'Writing on the board', 'thinking'],
    ['holdPen', 'Holding a pen', 'happy'],
    ['present', 'Presenting', 'happy'],
    ['celebrate', 'Celebrating', 'laughing'],
    ['count', 'Counting on fingers', 'explaining'],
    ['shrug', 'Shrugging', 'confused'],
    ['thumbsUp', 'Thumbs up', 'proud'],
    ['run', 'Running', 'happy'],
    ['outOfBreath', 'Out of breath', 'tired'],
  ];
  poses.forEach(([p, label, face], i) => {
    const pose = p === 'run' ? { ...Cast.run(0.9), face } : { ...Cast.pose(p), face };
    const x = 200 + i * 266;
    s +=
      fig('ahmed', pose, x - (p === 'pointer' || p === 'point' ? 40 : 0), 2030, 1.22) +
      T(x, 2085, label, { size: 24 });
  });
  s += section(60, 2140, 1240, 520, 'Hands');
  ['open', 'fist', 'point', 'thumb', 'count1', 'count2', 'count3', 'pen'].forEach((k, i) => {
    s +=
      handCell('ahmed', k, 150 + i * 146, 2330, 3.0) +
      T(150 + i * 146, 2620, k.replace('count', 'count '), { size: 24 });
  });
  s += section(1340, 2140, 1160, 520, 'Palette');
  Object.entries(A.palette).forEach(([n, hex], i) => {
    s += swatch(1390 + (i % 2) * 560, 2206 + Math.floor(i / 2) * 86, n, hex);
  });
  s += section(2540, 2140, 1000, 520, 'Scale');
  const pxm = 225,
    base = 2620,
    k = (1.8 * pxm) / A.height;
  for (let m = 0; m <= 1.8; m += 0.5)
    s +=
      `<path d="M 2620 ${base - m * pxm} h 30" stroke="#51607A" stroke-width="3"/>` +
      T(2600, base - m * pxm + 10, `${m} m`, { anchor: 'end', size: 24 });
  s += `<path d="M 2650 ${base} V ${base - 1.85 * pxm}" stroke="#51607A" stroke-width="3"/><path d="M 2620 ${base} H 3500" stroke="#DCE2EA" stroke-width="3"/>`;
  s +=
    fig('ahmed', { ...Cast.pose('stand'), face: 'happy' }, 2860, base, k) +
    T(2860, base + 30, 'Ahmed, 1.8 m', { size: 24 });
  s +=
    fig('youssef', { ...Cast.pose('stand'), face: 'happy' }, 3080, base, k) +
    T(3080, base + 30, 'Youssef, 1.42 m', { size: 24 });
  s +=
    `<rect x="3250" y="${base - pxm}" width="${pxm}" height="${pxm}" fill="#C9A35B" opacity="0.2" stroke="#8A6A24" stroke-width="3"/>` +
    T(3250 + pxm / 2, base - pxm / 2 + 10, '1 m', {
      fill: '#8A6A24',
      font: 'Jost',
      w: 600,
      size: 34,
    });
  document.getElementById('v').innerHTML = s;
  window.__scenes = [1];
  window.__setTime = () => true;
  document.fonts
    .load('600 40px Jost')
    .then(() => document.fonts.load('500 40px Inter'))
    .then(() => {
      window.__ready = true;
    });
})();
