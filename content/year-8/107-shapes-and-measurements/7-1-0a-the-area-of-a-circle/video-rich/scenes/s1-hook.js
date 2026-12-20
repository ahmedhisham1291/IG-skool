// Scene 1, the hook: the club's round fountain is drained for new blue tiles. How many square
// metres of tiles? The space inside a circle: its area.
(() => {
  const { ease, prog, mix, pop } = K;
  const R = D.fountain.r;
  const close = { pos: [-3.4, 2.3, -10.6], tgt: [-2.6, 1.3, -3] };
  const wide = { pos: [0.4, 5.0, -10.6], tgt: [0.6, 0.5, 0.6] };

  Lesson.add({
    id: 's1',
    lead: 0.8,
    lines: [
      'This is Omar.',
      'He is at his sports club in Heliopolis.',
      { text: 'In the club garden there is a big round fountain.', hold: 0.3 },
      { text: 'Today the workers are draining the water.', hold: 1.0 },
      'They will cover the floor of the fountain with new blue tiles.',
      { text: 'How many square metres of tiles do they need?', hold: 0.8 },
      { text: 'That is the space inside a circle.', hold: 0.4 },
      { text: 'The area of a circle.', hold: 1.0 },
    ],
    draw(t, S) {
      const tFount = S.said('In the club garden'),
        tDrain = S.said('draining'),
        tTiles = S.said('new blue tiles'),
        tHow = S.said('How many'),
        tInside = S.said('the space inside'),
        tTitle = S.said('The area of a circle');
      const k1 = ease.io(prog(t, tFount - 0.4, 2.8));
      const C = W3.cam({
        pos: mix(close.pos, wide.pos, k1),
        tgt: mix(close.tgt, wide.tgt, k1),
        fov: 42,
        cx: mix([960], [760], k1)[0],
      });
      const water = 1 - ease.io(prog(t, tDrain, 4.2));
      const spray = 1 - ease.io(prog(t, tDrain, 1.2));
      let s = Places.club(C, t);
      // the floor lights up in brass: the space inside
      const g = ease.out(prog(t, tInside, 0.8));
      const glow =
        g > 0
          ? Round.disc(C, 0, 0, R, 0.03, `fill="#C9A35B" opacity="${(0.85 * g).toFixed(2)}"`) +
            C.line(
              Round.arc(0, 0, R - 0.04, 0.04),
              `stroke="#8A6A24" stroke-width="10" opacity="${g.toFixed(2)}"`,
            )
          : '';
      const font = Round.fountain(C, R, { t, water, spray, tiles: 0, glow });
      const b = Cast.blink(t, 3.1, 0.4);
      let pose;
      if (t < tFount) pose = { ...Cast.pose('wave'), face: 'happy', blink: b };
      else if (t < tDrain) pose = { ...Cast.pose('point'), face: 'happy', blink: b, turn: 20 };
      else if (t < tHow)
        pose = { ...Cast.pose('stand'), face: 'surprised', blink: b, turn: 30, headTilt: 6 };
      else if (t < tTitle) pose = { ...Cast.pose('think'), face: 'thinking', blink: b };
      else pose = { ...Cast.pose('thumbsUp'), face: 'happy', blink: b };
      const om = Critters.omar(C, -3.5, -2.9, pose, 1.7);
      const stack =
        pop(t, tTiles, 0.5) > 0
          ? Places.tileStack(C, 4.3, -2.4, Math.min(7, Math.floor(prog(t, tTiles, 1.2) * 7) + 1))
          : null;
      s += W3.paint([...Places.clubProps(C, t), font, om, stack]);
      // labels and the question
      if (stack) {
        const p = C.P(4.3, 0.9, -2.4);
        s += HUD.timedPill(t, p.x, p.y - 40, 'new tiles', tTiles + 0.3, { tone: 'sky', size: 40 });
      }
      s += HUD.bubble(t, tDrain + 0.6, 'Glug, glug…', 980, 250, 980, 420, {
        out: tTiles,
        size: 46,
      });
      s += HUD.card(t, {
        a: tHow,
        x: 1310,
        y: 50,
        w: 560,
        title: 'Tiles needed',
        big: { text: '? m²', colour: HUD.C.brass, a: tHow },
      });
      s += HUD.banner(t, tTitle, 'The area of a circle', { size: 76, y: 150, x: 680 });
      return s;
    },
  });
})();
