// The robot of the school show and its parts, each drawn from its own measures in lib/data.js: the
// front (a rectangle and a semicircle), the arm (an L), the face (a circle with a hole), the foot.
window.Bot = (() => {
  const { front, arm, face, foot } = D;
  const OUT = '#0A1A30';
  const FOIL = '#D3DDE8',
    CARD = '#C79A63';
  const f = (n) => n.toFixed(1);
  const path = (d, o = {}) =>
    `<path d="${d}" fill="${o.fill || FOIL}" fill-rule="evenodd" stroke="${o.stroke || OUT}" stroke-width="${o.sw ?? 5}" stroke-linejoin="round" opacity="${(o.op ?? 1).toFixed(3)}"/>`;
  const rect = (x, y, w, h, o) => path(`M ${f(x)} ${f(y)} h ${f(w)} v ${f(h)} h ${f(-w)} Z`, o);
  // A semicircle on a straight side: the side from (x, y), `w` long; dir up, down, left or right.
  function dome(x, y, w, dir, o) {
    const r = w / 2;
    const d = {
      up: `M ${f(x)} ${f(y)} a ${f(r)} ${f(r)} 0 0 1 ${f(w)} 0 Z`,
      right: `M ${f(x)} ${f(y)} a ${f(r)} ${f(r)} 0 0 1 0 ${f(w)} Z`,
      left: `M ${f(x)} ${f(y)} a ${f(r)} ${f(r)} 0 0 0 0 ${f(w)} Z`,
    }[dir];
    return path(d, o);
  }
  // An L: its low left corner at (x, y), u pixels a unit; `q` holds w, h, a (upright), b (foot).
  const bend = (x, y, u, q, o) =>
    path(
      `M ${f(x)} ${f(y)} h ${f(q.w * u)} v ${f(-q.b * u)} h ${f(-(q.w - q.a) * u)} v ${f(-(q.h - q.b) * u)} h ${f(-q.a * u)} Z`,
      o,
    );
  // The front in one piece: base middle at (x, y).
  const body = (x, y, u, o) =>
    path(
      `M ${f(x - (front.w / 2) * u)} ${f(y)} v ${f(-front.h * u)} a ${f(front.r * u)} ${f(front.r * u)} 0 0 1 ${f(front.w * u)} 0 v ${f(front.h * u)} Z`,
      o,
    );
  // The face: a circle with the mouth cut out, its middle at (x, y); the eyes are drawn on it.
  function head(x, y, u, o = {}) {
    const r = face.r * u,
      w = face.w * u,
      h = face.h * u;
    const hole = o.whole
      ? ''
      : `M ${f(x - w / 2)} ${f(y + 5 * u)} h ${f(w)} v ${f(h)} h ${f(-w)} Z`;
    let s = path(
      `M ${f(x - r)} ${f(y)} a ${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a ${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z ${hole}`,
      o,
    );
    if (o.eyes !== false)
      for (const k of [-1, 1])
        s += `<circle cx="${f(x + k * 5.5 * u)}" cy="${f(y - 3 * u)}" r="${f(2.1 * u)}" fill="#1C6FB7" stroke="${OUT}" stroke-width="${f(0.4 * u)}"/><circle cx="${f(x + k * 5.5 * u + 0.6 * u)}" cy="${f(y - 3.6 * u)}" r="${f(0.6 * u)}" fill="#FFFFFF"/>`;
    return s;
  }
  // The foot: a rectangle with a semicircle at both ends, its middle at (x, y).
  const shoe = (x, y, u, o) =>
    path(
      `M ${f(x - (foot.w / 2) * u)} ${f(y - foot.r * u)} h ${f(foot.w * u)} a ${f(foot.r * u)} ${f(foot.r * u)} 0 0 1 0 ${f(foot.h * u)} h ${f(-foot.w * u)} a ${f(foot.r * u)} ${f(foot.r * u)} 0 0 1 0 ${f(-foot.h * u)} Z`,
      o,
    );
  // The whole robot, standing at (x, y); back: seen from behind, bare cardboard; step: a little sway.
  function robot(x, y, u, o = {}) {
    const fill = o.fill || FOIL;
    const lift = Math.sin(o.step || 0) * 1.4 * u;
    const by = y - foot.h * 0.75 * u,
      top = by - (front.h + front.r) * u;
    let s =
      shoe(x - 13 * u, y - foot.r * 0.75 * u - Math.max(0, lift), u * 0.75, { fill }) +
      shoe(x + 13 * u, y - foot.r * 0.75 * u - Math.max(0, -lift), u * 0.75, { fill });
    // arms: one L on each side, the left one mirrored
    const a = bend(0, 0, u, arm, { fill });
    s += `<g transform="translate(${f(x + (front.w / 2 - 2) * u)},${f(by - 14 * u)}) scale(0.9)">${a}</g><g transform="translate(${f(x - (front.w / 2 - 2) * u)},${f(by - 14 * u)}) scale(-0.9,0.9)">${a}</g>`;
    s += body(x, by, u, { fill });
    if (!o.back) {
      s += `<path d="M ${f(x - 14 * u)} ${f(by - 44 * u)} L ${f(x - 6 * u)} ${f(by - 54 * u)} M ${f(x - 14 * u)} ${f(by - 34 * u)} L ${f(x + 2 * u)} ${f(by - 54 * u)}" stroke="#FFFFFF" stroke-width="${f(1.1 * u)}" stroke-linecap="round" opacity="0.7"/>`;
      s += `<circle cx="${f(x)}" cy="${f(by - 24 * u)}" r="${f(3.4 * u)}" fill="#C23B3B" stroke="${OUT}" stroke-width="4"/>`;
    }
    const hy = top - (face.r - 2) * u;
    s += `<path d="M ${f(x)} ${f(hy - face.r * u)} v ${f(-6 * u)}" stroke="${OUT}" stroke-width="5"/><circle cx="${f(x)}" cy="${f(hy - face.r * u - 6 * u)}" r="${f(1.6 * u)}" fill="#E9A23B" stroke="${OUT}" stroke-width="4"/>`;
    return s + head(x, hy, u, { fill, whole: o.back, eyes: !o.back });
  }
  // The school hall: a warm wall, a curtain on each side, the floor from y down.
  function hall(y) {
    let s = `<rect width="1920" height="1080" fill="#EFE3CF"/>`;
    for (const [x, k] of [
      [0, 1],
      [1920, -1],
    ])
      for (let i = 0; i < 4; i++)
        s += `<path d="M ${x + k * i * 62} 0 h ${k * 62} V ${y - 10} q ${-k * 31} 22 ${-k * 62} 0 Z" fill="${i % 2 ? '#8E2F3B' : '#A83A48'}" stroke="${OUT}" stroke-width="3"/>`;
    return (
      s +
      `<rect y="${y}" width="1920" height="${1080 - y}" fill="#B9814B"/><rect y="${y}" width="1920" height="18" fill="#C98F56"/><path d="M 0 ${y} H 1920" stroke="${OUT}" stroke-width="4"/>`
    );
  }
  // A letter on a part: a white disc.
  const letter = (t, a, x, y, text, r = 40, out) => {
    const k = K.pop(t, a, 0.4) * (out == null ? 1 : t < out ? 1 : 0);
    return k <= 0
      ? ''
      : `<g transform="translate(${f(x)},${f(y)}) scale(${k.toFixed(3)})"><circle r="${r}" fill="#FFFFFF" stroke="${OUT}" stroke-width="5"/>${HUD.T(0, r * 0.42, text, { size: r * 1.25, fill: Work.INK })}</g>`;
  };
  return { FOIL, CARD, rect, dome, bend, body, head, shoe, robot, hall, letter };
})();
