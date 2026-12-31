// Measures the drawings of the angles part of the lab kit (docs/LAB_GUIDE.md, section 5): every number written into a
// drawing must be the real size of that angle or side, and an answer can be read from the drawing itself.
import assert from 'node:assert/strict';

const RAD = 180 / Math.PI;
const way = (a, b) => ((Math.atan2(b[1] - a[1], b[0] - a[0]) * RAD) % 360) + 0;
export const long = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const turn = (g) => ((g % 360) + 360) % 360;
/** The size of an angle [arm, corner, arm], anticlockwise from the first arm to the second one. */
export const degrees = (fig, [a, corner, b]) =>
  turn(way(fig.p[corner], fig.p[b]) - way(fig.p[corner], fig.p[a]));
/** The size of the angle with this letter, to half a degree. */
export function letter(fig, name) {
  const arc = fig.arcs.find((g) => g[3] === name);
  assert.ok(arc, `no angle ${name}`);
  return Math.round(degrees(fig, arc) * 2) / 2;
}
/** Everything written into a drawing is true: angles in degrees, sides to one scale, equal and parallel lines, arcs. */
export function soundFigure(fig, at = '') {
  for (const g of fig.arcs ?? []) {
    const size = /^(\d+(?:\.\d+)?)°?$/.exec(g[3])?.[1];
    if (size) assert.ok(Math.abs(degrees(fig, g) - size) < 0.6, `${at} ${g}: ${degrees(fig, g)}`);
  }
  const scale = (fig.sides ?? [])
    .filter((s) => /^\d/.test(s[2]))
    .map((s) => long(fig.p[s[0]], fig.p[s[1]]) / Number.parseFloat(s[2]));
  for (const s of scale) assert.ok(Math.abs(s / scale[0] - 1) < 0.02, `${at}: sides ${scale}`);
  const same = (fig.same ?? []).map(([a, b]) => long(fig.p[a], fig.p[b]));
  for (const s of same) assert.ok(Math.abs(s / same[0] - 1) < 0.01, `${at}: equal sides`);
  const par = (fig.par ?? []).map(([a, b]) => way(fig.p[a], fig.p[b]));
  for (const g of par) assert.ok(Math.abs(turn(g - par[0] + 90) - 90) < 0.6, `${at}: parallel`);
  // Every compass arc goes through a point of the drawing.
  for (const [o, r, from, to] of fig.sweeps ?? [])
    assert.ok(
      Object.values(fig.p).some(
        (p) =>
          Math.abs(long(fig.p[o], p) - r) < 0.03 &&
          turn(way(fig.p[o], p) - from) <= turn(to - from) + 0.5,
      ),
      `${at}: arc ${o} ${r}`,
    );
}
/** A construction with all its steps drawn. */
export function built(t) {
  const fig = structuredClone(t.fig);
  for (const { add } of t.moves)
    for (const [k, v] of Object.entries(add))
      fig[k] = typeof v === 'string' ? (fig[k] ?? '') + v : [...(fig[k] ?? []), ...v];
  return fig;
}
/** One right tile in each list, and no tile twice. */
export function oneRight(tiles, at = '') {
  assert.equal(tiles.filter((t) => t[1] === '').length, 1, at);
  assert.equal(new Set(tiles.map((t) => t[0])).size, tiles.length, at);
}
/** A drawing in which one angle after the other is found: each right tile and what is written in are the real size. */
export function soundChase(t) {
  const arcs = t.fig.arcs.map((g) => [...g]);
  for (const a of t.asks) {
    oneRight(a.tiles, t.q);
    arcs[a.arc][3] = a.got;
    assert.ok(a.tiles.find((x) => x[1] === '')[0].startsWith(`${a.got}: `), `${t.q} ${a.got}`);
  }
  soundFigure({ ...t.fig, arcs }, t.q);
}
/** All the drawings in the questions of a lab. */
export const figures = (data) =>
  [...(data.work ?? []), ...data.practice]
    .filter((q) => q.pic?.[0] === 'fig')
    .map((q) => [q.pic[1], q.q]);
