// The setting of the opening and closing shots, in the shared flat style: the school hall before
// open day. Its display board carries the teaching, so it fills about three quarters of the
// height above the captions; the three kids stand small along the bottom edge, and only the one
// who is speaking moves. Page pixels.
window.Pl = (() => {
  const PANEL = { x: 60, y: 54, w: 1800, h: 696 };
  const KID = { h: 172, y: 942, x: { rehab: 330, hussein: 960, omar: 1590 } };
  const SEED = { hussein: 1, rehab: 2, omar: 3 };
  function hall() {
    let s = `<rect width="1920" height="1080" fill="#E9E2D3"/>`;
    // the floor and its boards
    s += `<rect y="868" width="1920" height="212" fill="#C98F56"/>`;
    for (let i = -14; i <= 14; i++)
      s += `<path d="M ${960 + i * 90} 868 L ${960 + i * 190} 1080" stroke="#A9713F" stroke-width="2" opacity="0.6"/>`;
    s += `<rect y="844" width="1920" height="24" fill="#8A6A24"/>`;
    // bunting along the top of the wall
    const cols = ['#1C6FB7', '#C9A35B', '#0E7A5B', '#E8692E'];
    s += `<path d="M 0 4 H 1920" stroke="#0A1A30" stroke-width="3"/>`;
    for (let i = 0; i < 24; i++)
      s += `<path d="M ${23 + i * 80} 4 h 34 l -17 36 z" fill="${cols[i % 4]}" stroke="#0A1A30" stroke-width="2"/>`;
    // the display board
    const { x, y, w, h } = PANEL;
    s += `<rect x="${x + 8}" y="${y + 12}" width="${w}" height="${h}" rx="10" fill="#0A1A30" opacity="0.25"/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#FFFFFF" stroke="#8A5A2B" stroke-width="14"/>`;
    return s;
  }
  // The kids along the bottom edge. `turns` lists who speaks when: [from, to, kid id, pose].
  // Outside their turns they stand still, facing the middle.
  function kids(t, turns) {
    return Object.keys(KID.x)
      .map((id) => {
        const x = KID.x[id],
          mine = turns.filter((u) => u[2] === id);
        const still = St.P('stand', 'listening', Math.sign(960 - x) * 25);
        const pose = St.by(
          t,
          mine.reduce((l, [a, b, , p]) => [...l, [a, p], [b, still]], [[0, still]]),
        );
        const talks = mine.some(([a, b]) => t >= a && t < b);
        const p = { ...(talks ? Cast.idle(t, SEED[id]) : {}), ...pose, noShadow: true };
        const sc = KID.h / Cast.get(id).height;
        return `<ellipse cx="${x}" cy="${KID.y - 3}" rx="48" ry="9" fill="#0A1A30" opacity="0.26"/><g transform="translate(${x},${KID.y}) scale(${sc.toFixed(4)})">${Cast.draw(id, p)}</g>`;
      })
      .join('');
  }
  return { hall, kids, PANEL };
})();
