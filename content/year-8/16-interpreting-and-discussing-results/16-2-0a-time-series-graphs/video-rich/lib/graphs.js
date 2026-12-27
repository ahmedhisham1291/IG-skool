// The three graphs of this lesson, each on its own pair of axes: Noha's screen time, the cat's
// followers and the cups of hot chocolate.
window.Graphs = (() => {
  const make = (o) => ({ ...o, ...Plot(o) });
  const upTo = (n, by) => Array.from({ length: n / by + 1 }, (_, i) => i * by);
  const base = { x: 230, y: 790, x0: 0 };
  return {
    noha: make({
      ...base,
      w: 1060,
      h: 620,
      x1: 6.5,
      y0: 0,
      y1: 30,
      xt: [1, 2, 3, 4, 5, 6],
      yt: upTo(30, 5),
      across: 'Week',
      up: 'Screen time (hours)',
    }),
    cat: make({
      ...base,
      w: 1040,
      h: 660,
      x1: 5.5,
      y0: 0,
      y1: 180,
      xt: [1, 2, 3, 4, 5],
      yt: upTo(180, 20),
      across: 'Month',
      up: 'Followers',
    }),
    cups: make({
      ...base,
      w: 880,
      h: 640,
      x1: 5.5,
      y0: 0,
      y1: 40,
      xt: [1, 2, 3, 4, 5],
      xn: D.days,
      yt: upTo(40, 5),
      across: 'Day',
      up: 'Cups sold',
    }),
  };
})();
