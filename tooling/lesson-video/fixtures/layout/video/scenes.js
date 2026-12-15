/* Layout check fixture: scene 1 breaks every rule, scene 2 breaks none (test/layout.test.mjs). */
/* global lessonVideo */
lessonVideo([
  (s) => {
    s.text('First words', { x: 400, y: 200, size: 40 }).show(0);
    s.text('Second words', { x: 420, y: 205, size: 40 }).show(0);
    s.text('Under a box', { x: 900, y: 400, size: 40 }).show(0);
    s.box({ x: 980, y: 400, w: 120, h: 60 }).show(0);
    s.box({ x: 740, y: 480, w: 120, h: 60 }).show(0);
    s.text('Over a box', { x: 620, y: 480, size: 40 }).show(0);
    s.text('Crossed', { x: 400, y: 600, size: 40 }).show(0);
    s.line(300, 600, 500, 600).show(0);
    s.text('Past the edge', { x: 1900, y: 800, size: 40 }).show(0);
    s.text('tiny', { x: 960, y: 900, size: 18 }).show(0);
    s.text('Late', { x: 1500, y: 200, size: 40 }).show(6);
    // Shapes go on the upper SVG layer by default, above every text: a filled one hides its label.
    s.text('Hidden', { x: 1400, y: 600, size: 32 }).show(0);
    s.circle(1400, 600, 80, { fill: 'tile' }).show(0);
    // A box made later is painted over an earlier box's label.
    s.box({ x: 1100, y: 760, w: 140, h: 70, label: 'Lid', size: 36 }).show(0);
    s.box({ x: 1100, y: 760, w: 160, h: 90 }).show(0);
  },
  (s) => {
    s.text('Nothing wrong here', { x: 960, y: 300, size: 48 }).show(0);
    const w = s.text('= 72', { x: 960, y: 500, size: 48 }).show(s.said('A struck answer'));
    const b = s.bounds(w);
    s.line(b.x - 10, b.cy, b.x2 + 10, b.cy, { color: 'danger', allow: 'a strike-through' }).draw(
      s.said('A struck answer') + 0.5,
      0.3,
    );
    // A filled shape on the lower layer, a stroke-only ring and a faint highlight leave text seen.
    s.circle(700, 760, 60, { fill: 'tile', layer: 'under' }).show(0);
    s.text('7', { x: 700, y: 760, size: 48 }).show(0);
    s.text('8', { x: 1000, y: 760, size: 48 }).show(0);
    s.circle(1000, 760, 70).show(0);
    s.text('9', { x: 1300, y: 760, size: 48 }).show(0);
    s.rect(1240, 710, 120, 100, { fill: 'brass', stroke: null }).show(0, 0.3, 0.3);
    // A card meant to cover an answer carries its reason.
    s.text('= 5', { x: 1600, y: 760, size: 48 }).show(0);
    s.box({ x: 1600, y: 760, w: 200, h: 100, allow: 'a card that hides the answer' }).show(0);
  },
]);
