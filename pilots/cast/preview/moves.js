// A review page for the natural motion: cycles frame by frame, holding, picking up, sitting.
/* global Cast */
(() => {
  const W = 2400,
    rowH = 380;
  const f = (n) => n.toFixed(1);
  const rows = [];
  const cyc = (id, kind, turn, label) =>
    rows.push({
      label,
      figs: Array.from({ length: 8 }, (_, i) => ({
        id,
        pose: { ...Cast[kind]((i / 8) * 2 * Math.PI), turn },
      })),
      ground: true,
    });
  cyc('omar', 'run', 90, 'Omar run, side');
  cyc('omar', 'walk', 90, 'Omar walk, side');
  cyc('layla', 'run', 90, 'Layla run, side');
  cyc('noha', 'run', 35, 'Noha run, three-quarter');
  cyc('yassin', 'run', 0, 'Yassin run, toward camera');
  cyc('mahmoud', 'walk', 160, 'Mahmoud walk, away');
  rows.push({
    label: 'Classic run (old), Omar',
    figs: Array.from({ length: 8 }, (_, i) => ({
      id: 'omar',
      pose: { ...Cast.classic.run((i / 8) * 2 * Math.PI), turn: 90 },
    })),
  });
  const pick = [0, 0.3, 0.6, 1].map((k) => ({
    id: 'eslam',
    pose: {
      turn: 90,
      crouch: 0,
      ...pickPose(k),
    },
  }));
  function pickPose(k) {
    const d = Math.sin(k * Math.PI);
    return k < 1
      ? {
          squat: 0.9 * d,
          lean: 30 * d,
          reach: { L: [44, -16, -16], R: [44, -16, 16] },
          face: 'thinking',
        }
      : { hold: { item: 'box', fwd: 26, size: 1 }, face: 'happy' };
  }
  rows.push({
    label: 'Hold and sit',
    figs: [
      ...pick,
      { id: 'hadeer', pose: Cast.pose('holdCard', { card: '3.5', face: 'proud' }) },
      {
        id: 'yassin',
        pose: { ...Cast.pose('stand'), hold: { item: 'ball', size: 1 }, face: 'excited' },
      },
      { id: 'hana', pose: Cast.pose('sit', { face: 'happy' }), chair: true },
      {
        id: 'mohamed',
        pose: { ...Cast.pose('stand'), turn: 35, hold: { item: 'book' }, face: 'thinking' },
      },
    ],
  });
  let s = `<rect width="${W}" height="${rows.length * rowH + 40}" fill="#FFFFFF"/>`;
  rows.forEach((r, i) => {
    const y = 40 + i * rowH + rowH - 40;
    s += `<text x="20" y="${y - rowH + 70}" font-family="Jost" font-weight="600" font-size="30" fill="#0F2542">${r.label}</text>`;
    s += `<path d="M 300 ${y} H ${W - 20}" stroke="#DCE2EA" stroke-width="2"/>`;
    r.figs.forEach((g, j) => {
      const x = 380 + j * 255;
      if (g.chair) s += `<g transform="translate(${x} ${y})">${Cast.chair(g.id, 0)}</g>`;
      s += `<g transform="translate(${x} ${y})">${Cast.draw(g.id, g.pose)}</g>`;
    });
  });
  const H = rows.length * rowH + 40;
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
  document.fonts.load('600 40px Jost').then(() => {
    window.__setTime(0);
    window.__ready = true;
  });
})();
