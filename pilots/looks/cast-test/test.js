// Character test loop (pilot): idle with blink, talking, expression changes, a walk and a run.
(() => {
  const { ease, prog } = TL;
  const scenes = [3, 4, 2.5, 3.5, 3];
  const at = scenes.reduce((a, d) => [...a, a[a.length - 1] + d], [0]);
  const caps = [
    'Idle: breathing and blinking',
    'Talking: mouth shapes while he explains',
    'Expressions: surprised, then laughing',
    'Walk cycle',
    'Run cycle: Youssef runs past, Ahmed gives a thumbs up',
  ];
  const board = `<rect x="140" y="110" width="1060" height="600" rx="28" fill="#FFFFFF" stroke="#DCE2EA" stroke-width="3"/>
    <text x="200" y="200" font-family="Jost" font-weight="600" font-size="56" fill="#0F2542">Ahmed, the teacher</text>
    <text x="200" y="262" font-family="Inter" font-weight="500" font-size="34" fill="#51607A">IG Skool cast · character test</text>
    <rect x="330" y="360" width="600" height="280" fill="#E8F1FA" stroke="#0F2542" stroke-width="5"/>
    <text x="630" y="345" text-anchor="middle" font-family="Jost" font-weight="600" font-size="40" fill="#0F2542">50 m</text>
    <text x="950" y="512" font-family="Jost" font-weight="600" font-size="40" fill="#0F2542">30 m</text>
    <path d="M 0 900 H 1920" stroke="#DCE2EA" stroke-width="4"/>`;
  function frame(t) {
    const i = at.findIndex((a, j) => t >= a && t < at[j + 1]);
    const u = t - at[Math.max(0, i)];
    const blink = Cast.blink(t, 2.6, 0.4);
    let s = board,
      a = { x: 1460, pose: { ...Cast.pose('stand'), face: 'happy', blink } };
    a.pose.bob = 2 * Math.sin(t * 2.4);
    if (i === 1)
      a.pose = {
        ...Cast.pose(u < 2 ? 'present' : 'count'),
        turn: -35,
        face: 'explaining',
        blink,
        mouth: u < 3.7 ? Cast.talk(t) : 'rest',
      };
    if (i === 2)
      a.pose =
        u < 1.1
          ? { ...Cast.pose('armsFolded'), face: 'surprised' }
          : { ...Cast.pose('celebrate'), face: 'laughing', bob: -6 * Math.abs(Math.sin(u * 7)) };
    if (i === 3)
      a = {
        x: 300 + 1300 * prog(u, 0, 3.5),
        pose: { ...Cast.walk(2 * Math.PI * 1.5 * t), face: 'happy', blink },
      };
    if (i === 4) {
      a = {
        x: 1600,
        pose: {
          ...Cast.pose(u > 1.6 ? 'thumbsUp' : 'stand'),
          turn: -35,
          face: u > 1.6 ? 'proud' : 'happy',
          blink,
        },
      };
      const yx = -200 + 2300 * prog(u, 0.1, 2.6);
      s += `<g transform="translate(${yx},900) scale(1.5)">${Cast.draw('youssef', { ...Cast.run(2 * Math.PI * 2.6 * t), face: 'happy' })}</g>`;
    }
    s =
      `<g transform="translate(${a.x.toFixed(1)},900) scale(1.85)">${Cast.draw('ahmed', a.pose)}</g>` +
      s.replace(board, '');
    document.getElementById('v').innerHTML = board + s;
    document.getElementById('cap').textContent = caps[Math.max(0, i)];
  }
  window.__scenes = scenes;
  window.__setTime = (t) => {
    frame(t);
    return true;
  };
  document.fonts
    .load('600 40px Jost')
    .then(() => document.fonts.load('500 40px Inter'))
    .then(() => {
      frame(0);
      window.__ready = true;
    });
})();
