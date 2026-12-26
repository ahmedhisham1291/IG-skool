// The setting of the opening and closing shots, in the shared flat style with depth: the school
// hall before open day, with one big empty display board on its wall. Units: metres; the display
// board is given in page pixels, because the lesson writes and hangs charts on it.
window.Pl = (() => {
  const PANEL = { x: 210, y: 96, w: 1500, h: 440 };
  const CAM = { pos: [0, 1.4, -4], tgt: [0, 1.7, 3], fov: 50, cx: 960, cy: 540 };
  const SPOT = { rehab: [-2.55, 0.5], hussein: [0, 0.4], omar: [2.55, 0.5] };
  function hall() {
    const C = W3.cam(CAM);
    const wallY = C.P(0, 0, 4).y;
    let s = `<rect width="1920" height="1080" fill="#E9E2D3"/>`;
    // the floor and its boards
    s += C.quad(-14, -3, 14, 4, 'fill="#C98F56"');
    for (let x = -13.6; x < 14; x += 0.8)
      s += C.line(
        [
          [x, 0.002, -3],
          [x, 0.002, 4],
        ],
        'stroke="#A9713F" stroke-width="2" opacity="0.6"',
      );
    s += `<rect y="${(wallY - 34).toFixed(1)}" width="1920" height="34" fill="#8A6A24"/>`;
    // bunting along the top of the wall
    const cols = ['#1C6FB7', '#C9A35B', '#0E7A5B', '#E8692E'];
    s += `<path d="M 0 8 H 1920" stroke="#0A1A30" stroke-width="3"/>`;
    for (let i = 0; i < 24; i++)
      s += `<path d="M ${17 + i * 80} 8 h 46 l -23 52 z" fill="${cols[i % 4]}" stroke="#0A1A30" stroke-width="2"/>`;
    // the display board
    const { x, y, w, h } = PANEL;
    s += `<rect x="${x + 8}" y="${y + 14}" width="${w}" height="${h}" rx="10" fill="#0A1A30" opacity="0.25"/>`;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#FFFFFF" stroke="#8A5A2B" stroke-width="14"/>`;
    return { C, svg: s };
  }
  // The kids in front of the wall; poses by kid id.
  function kids(C, t, poses) {
    return W3.paint(
      Object.keys(SPOT).map((id) => Kids.at(C, id, SPOT[id][0], SPOT[id][1], t, poses[id])),
    );
  }
  return { hall, kids, PANEL };
})();
