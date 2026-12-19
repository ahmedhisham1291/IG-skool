// Ahmed, the teacher: a small presenter in the lower right corner, in screen space (not on the
// pitch). He talks while his captions show, points, counts the sides, steps aside when the runner
// passes the near corner, and reacts at the end. The captions are his words.
window.Teacher = (() => {
  const { ease, prog, clamp } = TL;
  const lines = [
    [0.4, 3.9, 'This is Youssef. He will run once round the edge of this pitch.'],
    [4.0, 8.9, 'First, a long side: 50 metres.'],
    [9.0, 12.5, 'Then a short side: 30 metres.'],
    [12.6, 17.5, 'Another long side: 50 more metres.'],
    [17.6, 21.3, 'And the last short side: 30 metres.'],
    [21.4, 27.3, 'All the way round: 50 + 30 + 50 + 30 = 160 metres.'],
    [30.2, 33.1, 'Good news, Youssef: next time we find the area. No running!'],
    [33.2, 35.0, 'The distance all the way round a shape is its perimeter.'],
  ];
  TL.captions.splice(0, TL.captions.length, ...lines);
  const X0 = 1745,
    XA = 1895,
    FEET = 962,
    K = 0.74;
  const talking = (t) => lines.some(([a, b]) => t >= a + 0.1 && t < b - 0.3);
  const hand = (p, h) => ({ ...p, arms: { ...p.arms, R: { ...p.arms.R, hand: h } } });

  function state(t) {
    const walk = (t0, t1, x0, x1) => ({
      x: x0 + (x1 - x0) * prog(t, t0, t1 - t0),
      pose: { ...Cast.walk(2 * Math.PI * 1.6 * t), turn: x1 > x0 ? 90 : -90, face: 'happy' },
    });
    if (t >= 7.4 && t < 8.2) return walk(7.4, 8.2, X0, XA);
    if (t >= 12.6 && t < 13.4) return walk(12.6, 13.4, XA, X0);
    const x = t >= 8.2 && t < 12.6 ? XA : X0;
    let pose;
    if (t < 4.0) pose = { ...Cast.pose('present'), face: 'explaining' };
    else if (t < 12.6) pose = { ...Cast.pose('point'), face: 'explaining' };
    else if (t < 17.6) pose = { ...hand(Cast.pose('count'), 'count2'), face: 'explaining' };
    else if (t < TL.tTotal) pose = { ...hand(Cast.pose('count'), 'count3'), face: 'explaining' };
    else if (t < TL.tFormula) pose = { ...Cast.pose('celebrate'), face: 'laughing' };
    else if (t < TL.tJoke) pose = { ...Cast.pose('present'), face: 'proud' };
    else if (t < TL.tJoke + 2.8) pose = { ...Cast.pose('armsFolded'), face: 'surprised' };
    else if (t < 33.2) pose = { ...Cast.pose('thumbsUp'), face: 'laughing' };
    else pose = { ...Cast.pose('present'), face: 'happy' };
    return { x, pose: { ...pose, turn: -35 } };
  }

  function draw(t) {
    const s = state(t);
    const pose = { ...s.pose, blink: Cast.blink(t, 3.6, 1.3) };
    if (talking(t) && pose.turn !== 90 && pose.turn !== -90) pose.mouth = Cast.talk(t, 1);
    pose.bob = (pose.bob || 0) + 1.5 * Math.sin(t * 2.2);
    const pop = ease.back(prog(t, 0.3, 0.5));
    return `<g transform="translate(${s.x.toFixed(1)},${FEET}) scale(${(K * clamp(pop, 0, 2)).toFixed(4)})">${Cast.draw('ahmed', pose)}</g>`;
  }
  return { draw, state };
})();
