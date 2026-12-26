// The phone survey's graph, drawn the same way in every scene that uses it.
window.PhoneGraph = (over = {}) =>
  Plot({
    x: 930,
    y: 805,
    w: 890,
    h: 650,
    xs: [0, 7, 1],
    ys: [0, 24, 2],
    xTitle: 'Age of phone (years)',
    yTitle: 'Battery life (hours)',
    title: 'Ten phones',
    ...over,
  });
