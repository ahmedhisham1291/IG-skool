/* Layout check fixture: scene 1 breaks every rule once, scene 2 breaks none (test/layout.test.mjs). */
/* global lessonVideo */
lessonVideo([
  (s) => {
    s.text('First words', { x: 400, y: 200, size: 40 }).show(0);
    s.text('Second words', { x: 420, y: 205, size: 40 }).show(0);
    s.text('Under a box', { x: 900, y: 400, size: 40 }).show(0);
    s.box({ x: 980, y: 400, w: 120, h: 60 }).show(0);
    s.text('Crossed', { x: 400, y: 600, size: 40 }).show(0);
    s.line(300, 600, 500, 600).show(0);
    s.text('Past the edge', { x: 1900, y: 800, size: 40 }).show(0);
    s.text('tiny', { x: 960, y: 900, size: 18 }).show(0);
    s.text('Late', { x: 1500, y: 200, size: 40 }).show(6);
  },
  (s) => {
    s.text('Nothing wrong here', { x: 960, y: 300, size: 48 }).show(0);
    const w = s.text('= 72', { x: 960, y: 500, size: 48 }).show(s.said('A struck answer'));
    const b = s.bounds(w);
    s.line(b.x - 10, b.cy, b.x2 + 10, b.cy, { color: 'danger', allow: 'a strike-through' }).draw(
      s.said('A struck answer') + 0.5,
      0.3,
    );
  },
]);
