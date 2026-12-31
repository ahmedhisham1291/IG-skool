// Exam questions for chapters 9 and 10 of Learner 9.
import { MONEY, R, co, fr, q, sg } from '../lib.mjs';

// 9 Sequences and functions
q(
  '109:9-1-0b',
  2,
  [
    [11, 1],
    [2, 1],
    [5, 3],
    [7, 2],
  ],
  ([a, k]) => {
    const t = [0];
    for (let i = 0; i < 6; i += 1) t.push(t[i] + 2 * i + 2 * k - 1 + (k === 1 ? 2 : 0));
    const v = t.map((x) => x + a);
    return {
      s: `Here are the first five terms of a sequence.\n\n$${v.slice(0, 5).join(', \\; ')}$\n\nWork out the next two terms. Give them in order.`,
      e: [`${v[5]}, ${v[6]}`, `${v[5]} and ${v[6]}`],
      sol: `Look at the differences: $${[0, 1, 2, 3].map((i) => v[i + 1] - v[i]).join(', ')}$. They go up by $2$ each time.\n\nThe next differences are $${v[5] - v[4]}$ and $${v[6] - v[5]}$.\n\nSo the next terms are $${v[4]} + ${v[5] - v[4]} = ${v[5]}$ and $${v[5]} + ${v[6] - v[5]} = ${v[6]}$.`,
    };
  },
);
q('109:9-2-0c', 1, [[1], [-1], [3], [4]], ([c]) => ({
  s: `Here are the first five terms of a sequence.\n\n$${[1, 2, 3, 4, 5].map((n) => n * n + c).join(', \\; ')}$\n\nWrite an expression for the $n$th term.`,
  e: [`n^2${c < 0 ? c : `+${c}`}`],
  k: { form: 'formula' },
  sol: `Compare the terms with the square numbers $1, 4, 9, 16, 25$.\n\nEach term is $${Math.abs(c)}$ ${c < 0 ? 'less' : 'more'}, so the $n$th term is $n^2 ${sg(c)}$.`,
}));
q(
  '109:9-1-0a',
  2,
  [
    [3, 'square then subtract 5', (x) => x * x - 5, 3],
    [2, 'square then subtract 1', (x) => x * x - 1, 4],
    [4, 'square then subtract 13', (x) => x * x - 13, 3],
    [2, 'cube then subtract 5', (x) => x ** 3 - 5, 3],
  ],
  ([a, w, f, n]) => {
    const t = [a];
    while (t.length < n) t.push(f(t[t.length - 1]));
    return {
      s: `The first term of a sequence is $${a}$. The rule from term to term is "${w}".\n\nWork out the ${n === 3 ? '3rd' : '4th'} term.`,
      a: t[n - 1],
      sol: `Use the rule on each term to get the next one.\n\n${t
        .slice(1)
        .map((x, i) => `Term ${i + 2}: $${x}$`)
        .join('. ')}.\n\nUse the rule on the last term you found, not on the first term again.`,
    };
  },
);
q(
  '109:9-3-0a',
  2,
  [
    [2, -64],
    [3, 216],
    [2, 1000],
    [4, -512],
  ],
  ([m, o]) => ({
    s: `A function machine multiplies the input by $${m}$ and then cubes the result.\n\nThe output is $${o}$. Work out the input.`,
    a: R(Math.cbrt(o) / m),
    k: { allow_fraction: true },
    sol: `Work backwards with the opposite steps in the opposite order.\n\nCube root first: $\\sqrt[3]{${o}} = ${Math.round(Math.cbrt(o))}$. Then divide by $${m}$: $${Math.round(Math.cbrt(o))} \\div ${m} = ${R(Math.round(Math.cbrt(o)) / m)}$.`,
  }),
);
q(
  '109:9-3-0a',
  2,
  [
    [4, 100],
    [4, 36],
    [5, 180],
    [3, 147],
  ],
  ([a, y]) => ({
    s: `A function is $y = ${a}x^2$.\n\nWork out the two inputs that give the output $${y}$. Give the smaller one first.`,
    e: [
      `-${Math.sqrt(y / a)}, ${Math.sqrt(y / a)}`,
      `-${Math.sqrt(y / a)} and ${Math.sqrt(y / a)}`,
    ],
    sol: `Divide by $${a}$ first: $x^2 = ${y / a}$.\n\nThen take the square root. A positive and a negative number both work: $-${Math.sqrt(y / a)}$ and $${Math.sqrt(y / a)}$.`,
  }),
);

// 10 Graphs
q(
  '110:10-1-0a',
  1,
  [
    [3, 5, 86],
    [9, 11, 129],
    [4, 7, 93],
    [6, 5, 82],
  ],
  ([a, b, t]) => ({
    s: `Small packets hold $${a}$ pencils and large packets hold $${b}$ pencils. Ali buys $m$ small packets and $n$ large packets. He gets $${t}$ pencils.\n\nWhich equation shows this?`,
    m: [
      `$${a}m + ${b}n = ${t}$`,
      `$${b}m + ${a}n = ${t}$`,
      `$${a + b}(m + n) = ${t}$`,
      `$m + n = ${t}$`,
    ],
    sol: `Work out the pencils in each kind of packet, then add.\n\n$m$ small packets hold $${a} \\times m$ pencils and $n$ large packets hold $${b} \\times n$ pencils. Check that each letter stands beside the size of its own packet.`,
  }),
);
q(
  '110:10-1-0a',
  2,
  [
    [3, 5, 12, 86],
    [9, 11, 7, 129],
    [4, 7, 13, 87],
    [6, 5, 7, 82],
  ],
  ([a, b, m, t]) => ({
    s: `$${a}m + ${b}n = ${a * m + b * Math.round((t - a * m) / b)}$\n\nWork out the value of $n$ when $m = ${m}$.`,
    a: Math.round((t - a * m) / b),
    sol: `Put $m = ${m}$ into the equation: $${a * m} + ${b}n = ${a * m + b * Math.round((t - a * m) / b)}$.\n\nSubtract $${a * m}$, then divide by $${b}$: $n = ${Math.round((t - a * m) / b)}$.`,
  }),
);
q(
  '110:10-2-0a',
  2,
  [
    [3, 5, 60],
    [4, 5, 40],
    [2, 7, 28],
    [3, 4, 36],
  ],
  ([a, b, c]) => ({
    s: `The graph of $${a}x + ${b}y = ${c}$ crosses the $x$-axis at $P$ and the $y$-axis at $Q$.\n\nWork out the coordinates of $P$ and $Q$, in this order.`,
    e: [
      `(${c / a}, 0), (0, ${c / b})`,
      `(${c / a}, 0) and (0, ${c / b})`,
      `P(${c / a}, 0), Q(0, ${c / b})`,
    ],
    sol: `On the $x$-axis $y = 0$: $${a}x = ${c}$, so $x = ${c / a}$ and $P = (${c / a}, 0)$.\n\nOn the $y$-axis $x = 0$: $${b}y = ${c}$, so $y = ${c / b}$ and $Q = (0, ${c / b})$.`,
  }),
);
q(
  '110:10-2-0b',
  2,
  [
    [1, 3],
    [2, 4],
    [-3, 2],
    [-1, 5],
  ],
  ([c, x]) => ({
    s: `The curve $y = x^2 ${sg(c)}$ passes through the points $(-${x}, p)$ and $(${x - 1}, q)$.\n\nWork out the value of $p - q$.`,
    a: x * x - (x - 1) ** 2,
    sol: `Put each $x$ into the equation.\n\n$p = (-${x})^2 ${sg(c)} = ${x * x + c}$ and $q = ${x - 1}^2 ${sg(c)} = ${(x - 1) ** 2 + c}$.\n\n$p - q = ${x * x - (x - 1) ** 2}$. The square of $-${x}$ is positive.`,
  }),
);
q('110:10-2-0b', 1, [[1], [2], [-1], [3]], ([c]) => {
  const y = (x) => x * x + c;
  return {
    s: 'The diagram shows a curve.\n\nWhat is its equation?',
    m: [
      `$y = x^2 ${sg(c)}$`,
      `$y = x^2 ${sg(-c)}$`,
      `$y = ${Math.abs(c) === 1 ? '2x' : `${Math.abs(c)}x`} ${sg(c)}$`,
      `$y = (x ${sg(c)})^2$`,
    ],
    f: {
      kind: 'grid',
      square: false,
      x: { min: -3, max: 3, step: 1 },
      y: { min: -2, max: 12, step: 2 },
      curves: [{ a: 1, b: 0, c }],
    },
    c: { by_eye: `lowest point (0, ${c}), so y = x^2 ${sg(c)}` },
    reads: true,
    sol: `The curve is the shape of $y = x^2$, moved up or down. Read where it crosses the $y$-axis: at $${y(0)}$.\n\nCheck with one more point: when $x = 2$, $y = ${y(2)}$.`,
  };
});
q(
  '110:10-3-0a',
  2,
  [
    [7, 3],
    [9, 4],
    [5, 2],
    [8, 5],
  ],
  ([a, b]) => ({
    s: `The equation of a line is $${a} = ${b}x + y$.\n\nWork out its gradient and its $y$-intercept, in this order.`,
    e: [`-${b}, ${a}`, `-${b} and ${a}`, `gradient = -${b}, y-intercept = ${a}`],
    sol: `Make $y$ the subject: subtract $${b}x$ from both sides.\n\n$y = ${a} - ${b}x = -${b}x + ${a}$\n\nThe gradient is $-${b}$ and the $y$-intercept is $${a}$. Read them only when $y$ is alone.`,
  }),
);
q(
  '110:10-3-0a',
  1,
  [
    [4, 5, 16],
    [2, 3, 10],
    [5, 2, 35],
    [3, 7, 12],
  ],
  ([a, b, c]) => ({
    s: `Work out the $y$-intercept of the line $${a}y = ${b}x + ${c}$.`,
    a: c / a,
    sol: `Divide every term by $${a}$, so that $y$ is alone: $y = ${fr(b, a)}x + ${c / a}$.\n\nThe number on its own is the $y$-intercept: $${c / a}$. It is not $${c}$.`,
  }),
);
q(
  '110:10-3-0a',
  2,
  [
    [2, -1],
    [-2, 3],
    [3, -2],
    [-1, 4],
  ],
  ([m, c]) => ({
    s: 'Write the equation of the line in the form $y = mx + c$.',
    e: [`y=${co(m, 'x')}${c < 0 ? c : `+${c}`}`],
    k: { form: 'simplest' },
    f: {
      kind: 'grid',
      x: { min: -4, max: 5, step: 1 },
      y: { min: -4, max: 7, step: 1 },
      lines: [{ m, c }],
    },
    c: { by_eye: `crosses at ${c}, goes ${m} up for 1 across` },
    sol: `Read the $y$-intercept: the line crosses the $y$-axis at $${c}$.\n\nFor the gradient, move $1$ to the right and see how far the line goes up or down: $${m}$.\n\nThe equation is $y = ${co(m, 'x')} ${sg(c)}$.`,
  }),
);
q(
  '110:10-2-0a',
  2,
  [
    [5, -2, 3, 11],
    [7, -3, 2, 13],
    [4, -1, 5, 9],
    [9, -4, 1, 13],
  ],
  ([c, m, k]) => ({
    s: `The point $(-${k}, y)$ is on the line $y = ${c} ${sg(m, 'x')}$.\n\nWork out the value of $y$.`,
    a: c - m * k,
    sol: `Put $x = -${k}$ into the equation.\n\n$${m} \\times (-${k}) = ${-m * k}$, so $y = ${c} + ${-m * k} = ${c - m * k}$. Two negatives multiply to a positive.`,
  }),
);
q(
  '110:10-4-0a',
  2,
  [
    [2, -5, -1, 4],
    [3, -4, 1, 2],
    [1, 3, -2, 9],
    [4, -7, 1, 5],
  ],
  ([m, c, n, d]) => {
    const x = (d - c) / (m - n);
    return {
      s: `The lines $y = ${co(m, 'x')} ${sg(c)}$ and $y = ${co(n, 'x')} ${sg(d)}$ cross at one point.\n\nWork out the coordinates of this point.`,
      e: [`(${x}, ${m * x + c})`],
      sol: `At the crossing point both equations give the same $y$: $${co(m, 'x')} ${sg(c)} = ${co(n, 'x')} ${sg(d)}$.\n\n$${co(m - n, 'x')} = ${d - c}$, so $x = ${x}$.\n\nThen $y = ${m} \\times ${x} ${sg(c)} = ${m * x + c}$. The point is $(${x}, ${m * x + c})$.`,
    };
  },
);
q(
  '110:10-4-0a',
  2,
  [
    [2, 1, 7, -1],
    [3, 2, 1, 4],
    [5, -2, 2, 7],
    [4, 3, 6, -3],
  ],
  ([a, b, c, d]) => ({
    s: `$y = ${co(a, 'x')} ${sg(b)}$ and $y = ${co(c, 'x')} ${sg(d)}$ are drawn on the same grid.\n\nHow far apart are the points where they cross the $y$-axis?`,
    a: Math.abs(b - d),
    sol: `A line $y = mx + c$ crosses the $y$-axis at $c$.\n\nThe lines cross it at $${b}$ and $${d}$. The distance between these is $${Math.abs(b - d)}$.`,
  }),
);
q(
  '110:10-4-0b',
  2,
  [
    [60, 3, 180],
    [50, 2.5, 125],
    [80, 1.5, 120],
    [45, 4, 180],
  ],
  ([v, t, d]) => ({
    s: `The graph shows a journey. It is a straight line.\n\nWork out the speed in km/h.`,
    a: v,
    k: { units: ['km/h'], unit_asked: true },
    f: {
      kind: 'grid',
      title: 'A journey',
      square: false,
      x: { min: 0, max: 5, step: 0.5, label: 'Time (hours)' },
      y: { min: 0, max: 200, step: 20, label: 'Distance (km)' },
      paths: [
        {
          points: [
            [0, 0],
            [t, d],
          ],
        },
      ],
    },
    c: { by_eye: `${d} / ${t} = ${v}` },
    sol: `Speed is distance divided by time. Read a point where both are easy: $${d}$ km after $${t}$ hours.\n\n$${d} \\div ${t} = ${v}$ km/h.`,
  }),
);
q(
  '110:10-4-0b',
  3,
  [
    [12, 20, 10],
    [15, 30, 10],
    [10, 40, 20],
    [20, 15, 5],
  ],
  ([v, a, b]) => ({
    s: `The speed-time graph shows a tram between two stops.\n\nWork out the distance it travels.`,
    a: v * (a + b / 1),
    k: { units: ['m', 'metres'] },
    f: {
      kind: 'grid',
      title: 'A tram between two stops',
      square: false,
      x: { min: 0, max: 80, step: 10, label: 'Time (seconds)' },
      y: { min: 0, max: 25, step: 5, label: 'Speed (metres per second)' },
      paths: [
        {
          points: [
            [0, 0],
            [b, v],
            [b + a, v],
            [2 * b + a, 0],
          ],
        },
      ],
    },
    c: { by_eye: `${v}*${a} + ${v}*${b} = ${v * (a + b)}` },
    sol: `The distance is the area under a speed-time graph.\n\nThe rectangle in the middle: $${a} \\times ${v} = ${a * v}$. The two triangles: $\\frac{1}{2} \\times ${b} \\times ${v} = ${(b * v) / 2}$ each.\n\nTotal: $${a * v} + ${b * v} = ${v * (a + b)}$ m.`,
  }),
);
q(
  '110:10-4-0b',
  2,
  [
    [25, 3300, 40],
    [100, 720, 35],
    [50, 1900, 30],
    [20, 1540, 45],
  ],
  ([a, b, c]) => ({
    s: `A graph for changing dollars into pounds is a straight line through $(0, 0)$ and $(${a}, ${b})$, with dollars across and pounds up.\n\nHow many pounds do you get for $${c}$ dollars?`,
    a: R((b / a) * c),
    k: { units: MONEY },
    sol: `The gradient is the exchange rate: $${b} \\div ${a} = ${R(b / a)}$ pounds for each dollar.\n\n$${c} \\times ${R(b / a)} = ${R((b / a) * c)}$ pounds.`,
  }),
);
