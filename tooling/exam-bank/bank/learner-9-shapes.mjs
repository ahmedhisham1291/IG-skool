// Exam questions for chapters 5, 7, 13 and 14 of Level 9.
import { DEG, MONEY, R, cu, fr, q, sq } from '../lib.mjs';
const PI = Math.PI;
const d1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
const pad = (b) => String(b).padStart(3, '0');
const right = (b, h, lengths, names = ['A', 'B', 'C']) => ({
  kind: 'shape',
  scale: 'sketch',
  unit: 'cm',
  parts: [{ shape: 'triangle', given: { base: b, height: h, apex: 0 }, names }],
  angles: [{ at: 'BAC', right: true }],
  lengths,
  names_shown: true,
});

// 5 Angles
q('105:5-1-0a', 2, [[40], [52], [64], [36]], ([o]) => {
  const b = (180 - o) / 2;
  return {
    s: '$ABD$ is a straight line and $AC = BC$.\n\nWork out the size of angle $x$.',
    a: 180 - b,
    k: { units: DEG },
    f: {
      kind: 'shape',
      scale: 'sketch',
      parts: [
        {
          shape: 'triangle',
          given: { base: 6, left_angle: b, right_angle: b },
          names: ['A', 'B', 'C'],
        },
      ],
      points: [{ name: 'D', on: 'AB', ratio: 1.45 }],
      lines: [{ from: 'B', to: 'D' }],
      angles: [{ at: 'ACB' }, { at: 'DBC', text: 'x' }],
      equal: [['AC', 'BC']],
      names_shown: true,
    },
    c: { measure: 'angle', of: 'DBC' },
    sol: `$AC = BC$, so the angles at $A$ and $B$ are equal: $(180 - ${o}) \\div 2 = ${b}^\\circ$.\n\n$x$ is on a straight line with the angle at $B$: $180 - ${b} = ${180 - b}^\\circ$. The angle of $${o}^\\circ$ is not one of the equal ones.`,
  };
});
q('105:5-1-0a', 1, [[112], [47], [136], [63]], ([g]) => ({
  s: 'The two lines with arrows are parallel.\n\nWork out the size of angle $x$.',
  a: 180 - g,
  k: { units: DEG },
  f: {
    kind: 'lines',
    scale: 'sketch',
    figure: {
      form: 'parallel',
      angle: g,
      labels: [
        { line: 1, spot: 'above_right' },
        { line: 2, spot: 'above_left', text: 'x' },
      ],
    },
  },
  c: { measure: 'angle', of: 'x' },
  sol: `The corresponding angle at the second line is also $${g}^\\circ$.\n\nIt makes a straight line with $x$, so $x = 180 - ${g} = ${180 - g}$. The two angles are not equal.`,
}));
q(
  '105:5-1-0a',
  2,
  [
    [7, 9, 2],
    [2, 5, 3],
    [4, 9, 5],
    [1, 6, 5],
  ],
  ([a, b, c]) => {
    const t = a + b + c,
      m = Math.max(a, b, c),
      g = (180 / t) * m;
    return {
      s: `The angles of a triangle are in the ratio $${a} : ${b} : ${c}$.\n\nWork out the size of the largest angle.`,
      a: R(g),
      k: { units: DEG },
      ok: Number.isInteger(g * 2),
      sol: `The angles of a triangle add up to $180^\\circ$ and there are $${t}$ parts, so one part is $${R(180 / t)}^\\circ$.\n\nThe largest angle is $${m} \\times ${R(180 / t)} = ${R(g)}^\\circ$.`,
    };
  },
);
q(
  '105:5-2-0a',
  2,
  [
    [9, 1145],
    [6, 610],
    [8, 962],
    [5, 432],
  ],
  ([n, t]) => ({
    s: `A polygon has $${n}$ sides. The sizes of $${n - 1}$ of its interior angles add up to $${t}^\\circ$.\n\nWork out the size of the other interior angle.`,
    a: (n - 2) * 180 - t,
    k: { units: DEG },
    sol: `The interior angles add up to $(n - 2) \\times 180$: $${n - 2} \\times 180 = ${(n - 2) * 180}^\\circ$.\n\nSubtract the angles you know: $${(n - 2) * 180} - ${t} = ${(n - 2) * 180 - t}^\\circ$.`,
  }),
);
q(
  '105:5-2-0a',
  3,
  [
    [9, 133],
    [6, 112],
    [8, 126],
    [5, 94],
  ],
  ([n, m]) => ({
    s: `A polygon has $${n}$ sides. The mean of its $${n - 1}$ smallest interior angles is $${m}^\\circ$.\n\nWork out the size of the largest interior angle.`,
    a: (n - 2) * 180 - (n - 1) * m,
    k: { units: DEG },
    ok: (n - 2) * 180 - (n - 1) * m < 360 && (n - 2) * 180 - (n - 1) * m > m,
    sol: `All the interior angles add up to $${n - 2} \\times 180 = ${(n - 2) * 180}^\\circ$.\n\nThe $${n - 1}$ smallest add up to $${n - 1} \\times ${m} = ${(n - 1) * m}^\\circ$.\n\nThe largest is $${(n - 2) * 180} - ${(n - 1) * m} = ${(n - 2) * 180 - (n - 1) * m}^\\circ$.`,
  }),
);
q('105:5-3-0a', 2, [[168], [165], [144], [162]], ([i]) => ({
  s: `Each interior angle of a regular polygon is $${i}^\\circ$.\n\nHow many sides does the polygon have?`,
  a: 360 / (180 - i),
  k: { units: ['sides'] },
  sol: `Find the exterior angle first: $180 - ${i} = ${180 - i}^\\circ$.\n\nThe exterior angles add up to $360^\\circ$, so there are $360 \\div ${180 - i} = ${360 / (180 - i)}$ sides.`,
}));
q('105:5-3-0a', 1, [[24], [12], [9], [15]], ([n]) => ({
  s: `Work out the size of one exterior angle of a regular polygon with $${n}$ sides.`,
  a: 360 / n,
  k: { units: DEG },
  sol: `The exterior angles of any polygon add up to $360^\\circ$. In a regular polygon they are all equal.\n\n$360 \\div ${n} = ${360 / n}^\\circ$.`,
}));
q(
  '105:5-3-0a',
  2,
  [
    [5, 62],
    [3, 88],
    [5, 54],
    [4, 81],
  ],
  ([k, g]) => ({
    s: `A polygon has $${k + 1}$ sides. $${k}$ of its exterior angles are $${g}^\\circ$ each.\n\nWork out the size of the other exterior angle.`,
    a: 360 - k * g,
    k: { units: DEG },
    sol: `The exterior angles add up to $360^\\circ$, whatever the number of sides.\n\n$${k} \\times ${g} = ${k * g}$ and $360 - ${k * g} = ${360 - k * g}$, so the angle is $${360 - k * g}^\\circ$.`,
  }),
);
q(
  '105:5-4-0a',
  1,
  [
    ['30', '60', 'bisect it'],
    ['15', '60', 'bisect it twice'],
    ['120', '60', 'draw another one beside it'],
    ['30', '60', 'halve it with compasses'],
  ],
  ([t, , w]) => ({
    s: `Hossam draws an angle of $60^\\circ$ with a ruler and compasses only. Then he ${w
      .replace('draw ', 'draws ')
      .replace(/^bisect/, 'bisects')
      .replace(
        /^halve/,
        'halves',
      )}.\n\nWhat is the size of the angle he gets${t === '120' ? ' in total' : ''}?`,
    a: Number(t),
    k: { units: DEG },
    sol:
      'Start from $60^\\circ$ and follow the steps. To bisect or halve an angle is to divide it by $2$. Two equal angles side by side are added.\n\n' +
      (t === '30'
        ? '$60 \\div 2 = 30$.'
        : t === '15'
          ? '$60 \\div 2 = 30$, then $30 \\div 2 = 15$.'
          : '$60 + 60 = 120$.'),
  }),
);
q(
  '105:5-5-0a',
  2,
  [
    [10, 24, 45],
    [9, 12, 20],
    [8, 15, 30],
    [20, 21, 40],
  ],
  ([a, b, l]) => {
    const c = Math.hypot(a, b);
    return {
      s: `A ramp is a prism. Its end is a right-angled triangle. The two shorter sides of the triangle are $${a}$ cm and $${b}$ cm, and the ramp is $${l}$ cm wide. The sloping face is a rectangle.\n\nWork out the area of the sloping face.`,
      a: c * l,
      k: { units: sq('cm') },
      f: {
        kind: 'solid',
        unit: 'cm',
        scale: 'sketch',
        solid: { form: 'triangular_prism', base: b, height: a, apex: 0, length: l },
        show: { base: true, height: true, length: true },
      },
      c: { by_eye: `sqrt(${a}^2+${b}^2)*${l} = ${c * l}` },
      sol: `Find the sloping side of the triangle with Pythagoras.\n\n$${a}^2 + ${b}^2 = ${a * a + b * b}$ and $\\sqrt{${c * c}} = ${c}$ cm.\n\nThe face is a rectangle: $${c} \\times ${l} = ${c * l}$ cm².`,
    };
  },
);
q(
  '105:5-5-0a',
  2,
  [
    [6, 8],
    [5, 12],
    [7, 24],
    [10, 24],
  ],
  ([a, b]) => ({
    s: 'Work out the length of $BC$.',
    a: Math.hypot(a, b),
    k: { units: ['cm'] },
    f: right(b, a, [{ of: 'AB' }, { of: 'CA' }, { of: 'BC', text: 'x' }]),
    c: { measure: 'length', of: 'BC' },
    sol: `$BC$ is opposite the right angle, so it is the hypotenuse.\n\n$BC^2 = ${a}^2 + ${b}^2 = ${a * a + b * b}$\n\n$BC = \\sqrt{${a * a + b * b}} = ${Math.hypot(a, b)}$ cm. Do not just add the two sides.`,
  }),
);
q(
  '105:5-5-0b',
  2,
  [
    [12, 13],
    [15, 17],
    [24, 25],
    [16, 20],
  ],
  ([a, c]) => {
    const b = Math.sqrt(c * c - a * a);
    return {
      s: 'Work out the length of $AC$.',
      a: b,
      k: { units: ['cm'] },
      f: right(a, b, [{ of: 'AB' }, { of: 'BC' }, { of: 'CA', text: 'x' }]),
      c: { measure: 'length', of: 'CA' },
      sol: `$BC$ is the hypotenuse, so subtract the squares.\n\n$AC^2 = ${c}^2 - ${a}^2 = ${c * c} - ${a * a} = ${b * b}$\n\n$AC = \\sqrt{${b * b}} = ${b}$ cm. Adding the squares would make $AC$ longer than the hypotenuse.`,
    };
  },
);
q(
  '105:5-5-0a',
  4,
  [
    [13, 19, 15, 11, 18],
    [12, 17, 8, 11, 15],
    [14, 22, 12, 13, 20],
    [10, 20, 16, 8, 25],
  ],
  ([w, h, e, s, p]) => {
    const c = Math.hypot(e, h - s),
      t = w + h + w + s + e + c;
    return {
      s: `A garden has the shape of a rectangle with a right-angled triangle on its right side, as the diagram shows. A fence goes all round it and costs $${p}$ pounds for each metre.\n\nWork out the total cost of the fence.`,
      a: R(t * p),
      k: { units: MONEY },
      ok: Number.isInteger(c),
      f: {
        kind: 'shape',
        unit: 'm',
        parts: [
          {
            shape: 'polygon',
            points: [
              [0, 0],
              [w, 0],
              [w, s],
              [w + e, s],
              [w, h],
              [0, h],
            ],
            fill: 'shaded',
          },
        ],
        lengths: [{ of: 'AB' }, { of: 'BC' }, { of: 'CD' }, { of: 'FA' }],
      },
      c: { by_eye: `(${w}+${s}+${e}+${c}+${w}+${h})*${p} = ${t * p}` },
      sol: `One side is not marked. It is the hypotenuse of a right-angled triangle with sides $${e}$ m and $${h} - ${s} = ${h - s}$ m.\n\n$\\sqrt{${e}^2 + ${h - s}^2} = \\sqrt{${c * c}} = ${c}$ m.\n\nThe top is $${w}$ m. The fence is $${w} + ${s} + ${e} + ${c} + ${w} + ${h} = ${t}$ m long.\n\nCost: $${t} \\times ${p} = ${t * p}$ pounds.`,
    };
  },
);

// 7 Shapes and measurements
const semi = (r, h) => ({
  kind: 'shape',
  unit: 'cm',
  parts: [
    { shape: 'semicircle', at: [r, 0], radius: r, turn: 0, fill: 'shaded' },
    {
      shape: 'polygon',
      points: [
        [0, 0],
        [2 * r, 0],
        [2 * r, -h],
      ],
      names: ['A', 'B', 'C'],
      fill: 'shaded',
    },
  ],
  lengths: [
    { of: 'AB', arrows: true },
    { of: 'BC', arrows: true },
  ],
});
q(
  '107:7-2-0a',
  3,
  [
    [6, 15],
    [11, 31],
    [4, 13],
    [7, 18],
  ],
  ([r, h]) => ({
    s: `The shape is a semicircle joined to a right-angled triangle.\n\nWork out its area. Give your answer correct to $1$ decimal place. Use the $\\pi$ key on your calculator.`,
    a: (PI * r * r) / 2 + r * h,
    k: { decimal_places: 1, units: sq('cm') },
    calc: true,
    f: semi(r, h),
    c: { by_eye: `pi*${r}^2/2 + ${2 * r}*${h}/2 = ${d1((PI * r * r) / 2 + r * h)}` },
    sol: `Add the two areas.\n\nThe diameter is $${2 * r}$ cm, so the radius is $${r}$ cm. Semicircle: $\\frac{1}{2} \\times \\pi \\times ${r}^2 = ${((PI * r * r) / 2).toFixed(3)}\\ldots$\n\nTriangle: $\\frac{1}{2} \\times ${2 * r} \\times ${h} = ${r * h}$.\n\nTotal: $${d1((PI * r * r) / 2 + r * h)}$ cm². Use the radius, not the diameter.`,
  }),
);
q('107:7-1-0a', 2, [[8.7], [11.4], [5.3], [9.6]], ([r]) => ({
  s: `Work out the area of the circle. Give your answer correct to $1$ decimal place. Use the $\\pi$ key on your calculator.`,
  a: PI * r * r,
  k: { decimal_places: 1, units: sq('cm') },
  calc: true,
  f: {
    kind: 'shape',
    unit: 'cm',
    parts: [{ shape: 'circle', at: [0, 0], radius: r }],
    round: [{ part: 0, show: 'radius' }],
  },
  c: { measure: 'area' },
  sol: `Area $= \\pi r^2$. Square the radius first.\n\n$\\pi \\times ${r}^2 = ${(PI * r * r).toFixed(3)}\\ldots$, which is $${d1(PI * r * r)}$ cm². $2 \\pi r$ is the circumference, not the area.`,
}));
q('107:7-1-0c', 2, [[14.3], [18], [9.6], [22.4]], ([d]) => ({
  s: `Work out the perimeter of the semicircle. Give your answer correct to $1$ decimal place. Use the $\\pi$ key on your calculator.`,
  a: (PI * d) / 2 + d,
  k: { decimal_places: 1, units: ['cm'] },
  calc: true,
  f: {
    kind: 'shape',
    unit: 'cm',
    parts: [{ shape: 'semicircle', radius: d / 2 }],
    round: [{ part: 0, show: 'diameter' }],
  },
  c: { measure: 'perimeter' },
  sol: `The perimeter is the curved part and the straight part.\n\nCurved: $\\frac{1}{2} \\times \\pi \\times ${d} = ${((PI * d) / 2).toFixed(3)}\\ldots$ Straight: $${d}$.\n\nTotal: $${d1((PI * d) / 2 + d)}$ cm. Do not forget the diameter.`,
}));
q(
  '107:7-1-0b',
  2,
  [
    [6, 14],
    [5, 12],
    [3, 13],
    [8, 15],
  ],
  ([a, b]) => ({
    s: `Two circles have the same centre. Their radii are $${a}$ cm and $${b}$ cm.\n\nHow much longer is the circumference of the larger circle? Give your answer in terms of $\\pi$.`,
    e: [`${2 * (b - a)}pi`],
    k: { form: 'in_terms_of_pi', units: ['cm'] },
    sol: `Use $C = 2 \\pi r$ for each circle.\n\n$2 \\times \\pi \\times ${b} = ${2 * b}\\pi$ and $2 \\times \\pi \\times ${a} = ${2 * a}\\pi$.\n\nThe difference is $${2 * b}\\pi - ${2 * a}\\pi = ${2 * (b - a)}\\pi$ cm.`,
  }),
);
q(
  '107:7-3-0a',
  1,
  [
    ['1 TB', '500 000 MB', '32 GB', '4000 KB'],
    ['3 TB', '900 GB', '70 000 MB', '8 GB'],
    ['2 TB', '1500 GB', '600 000 MB', '90 GB'],
    ['5 TB', '700 GB', '400 000 MB', '64 GB'],
  ],
  ([a, b, c, d]) => ({
    s: 'Which is the largest amount of computer memory?',
    m: [a, b, c, d],
    sol: 'Each unit is about $1000$ times the one before it: KB, MB, GB, TB.\n\nChange them all to GB to compare. A big number in front does not make a big amount when the unit is small.',
  }),
);
q(
  '107:7-3-0b',
  1,
  [
    ['65 cm', '300 nm', '0.7 m', '8 mm'],
    ['25 cm', '900 nm', '0.3 m', '60 mm'],
    ['8 cm', '200 nm', '0.05 m', '4 mm'],
    ['45 cm', '750 nm', '0.6 m', '20 mm'],
  ],
  ([a, b, c, d]) => ({
    s: 'Which length is the shortest?',
    m: [b, d, a, c],
    sol: 'Look at the units first. A nanometre (nm) is one thousand-millionth of a metre, so even hundreds of nanometres are far less than a millimetre.\n\nThe number in front matters only when the units are equal.',
  }),
);

// 13 Position and transformation
q(
  '113:13-2-0a',
  3,
  [
    [-8, -3, 27, 12, 3, 2],
    [-6, -1, 9, 14, 1, 4],
    [-4, 7, 10, -7, 3, 4],
    [2, -8, 14, 10, 1, 2],
  ],
  ([a, b, c, d, m, n]) => ({
    s: `$A$ is the point $(${a}, ${b})$ and $C$ is the point $(${c}, ${d})$. $B$ is on the line segment $AC$, and $AB : BC = ${m} : ${n}$.\n\nWork out the coordinates of $B$.`,
    e: [`(${a + ((c - a) * m) / (m + n)}, ${b + ((d - b) * m) / (m + n)})`],
    sol: `There are $${m + n}$ parts, so $B$ is $${fr(m, m + n)}$ of the way from $A$ to $C$.\n\nAcross: $${fr(m, m + n)} \\times ${c - a} = ${((c - a) * m) / (m + n)}$. Up: $${fr(m, m + n)} \\times ${d - b < 0 ? `(${d - b})` : d - b} = ${((d - b) * m) / (m + n)}$.\n\nAdd these to $A$: $B = (${a + ((c - a) * m) / (m + n)}, ${b + ((d - b) * m) / (m + n)})$. The fraction is not $${fr(m, n)}$.`,
  }),
);
q(
  '113:13-2-0a',
  2,
  [
    [51, 8],
    [45, 6],
    [36, 9],
    [27, 13],
  ],
  ([x, y]) => ({
    s: `$A$ is on the $y$-axis and $B$ is on the $x$-axis. $M$ is the midpoint of $AB$, and $P$ is the midpoint of $MB$. $P$ is the point $(${x}, ${y})$.\n\nWork out the coordinates of $A$ and $B$, in this order.`,
    e: [
      `(0, ${4 * y}), (${(4 * x) / 3}, 0)`,
      `(0, ${4 * y}) and (${(4 * x) / 3}, 0)`,
      `A(0, ${4 * y}), B(${(4 * x) / 3}, 0)`,
    ],
    sol: `$P$ is three quarters of the way from $A$ to $B$.\n\nAcross: $x$ goes from $0$, and three quarters of the way is $${x}$, so $B$ is at $${x} \\div 3 \\times 4 = ${(4 * x) / 3}$.\n\nUp: $y$ goes down to $0$, and one quarter is left at $P$, so $A$ is at $${y} \\times 4 = ${4 * y}$.`,
  }),
);
q(
  '113:13-3-0a',
  1,
  [
    [
      [2, 1],
      [-3, 7],
    ],
    [
      [4, -2],
      [1, 5],
    ],
    [
      [-5, 3],
      [2, -8],
    ],
    [
      [6, 1],
      [-9, -4],
    ],
  ],
  ([u, v]) => {
    const V = (x, y) => `$\\begin{pmatrix} ${x} \\\\ ${y} \\end{pmatrix}$`;
    return {
      s: `Triangle $A$ is translated by ${V(...u)} to give triangle $B$. Triangle $B$ is translated by ${V(...v)} to give triangle $C$.\n\nWhich single translation takes $A$ to $C$?`,
      m: [
        V(u[0] + v[0], u[1] + v[1]),
        V(u[0] - v[0], u[1] - v[1]),
        V(-u[0] - v[0], -u[1] - v[1]),
        V(u[0] + v[1], u[1] + v[0]),
      ],
      sol: `Add the two vectors: the top numbers together and the bottom numbers together.\n\n$${u[0]} + (${v[0]}) = ${u[0] + v[0]}$ across and $${u[1]} + (${v[1]}) = ${u[1] + v[1]}$ up. Two translations are always the same as one translation.`,
    };
  },
);
q(
  '113:13-3-0a',
  1,
  [
    ['a reflection, then a translation'],
    ['a rotation, then a reflection'],
    ['a translation, then a rotation'],
    ['two reflections, one after the other'],
  ],
  ([w]) => ({
    s: `A triangle is changed by ${w}.\n\nWhich statement about the image is true?`,
    m: [
      'It is always congruent to the first triangle',
      'It is larger than the first triangle',
      'Its angles are different',
      'Its sides are shorter',
    ],
    sol: 'Reflections, rotations and translations move a shape or turn it over. They do not change its lengths or its angles, so the image has the same size and shape.\n\nOnly an enlargement changes the size.',
  }),
);
q(
  '113:13-3-0b',
  1,
  [
    [2, 1],
    [3, 2],
    [1, 3],
    [2, 2],
  ],
  ([a, b]) => {
    const P = [
        [a, b],
        [a + 3, b],
        [a, b + 2],
      ],
      T = P.map(([x, y]) => [-y, x]);
    return {
      s: 'Triangle $Q$ is the image of triangle $P$.\n\nWhich transformation takes $P$ to $Q$?',
      m: [
        'A rotation of $90^\\circ$ anticlockwise about $(0, 0)$',
        'A rotation of $90^\\circ$ clockwise about $(0, 0)$',
        'A rotation of $180^\\circ$ about $(0, 0)$',
        'A reflection in the $y$-axis',
      ],
      f: {
        kind: 'grid',
        x: { min: -6, max: 7, step: 1 },
        y: { min: 0, max: 7, step: 1 },
        shapes: [
          { points: P, name: 'P' },
          { points: T, name: 'Q', style: 'image' },
        ],
      },
      c: { transform: 'rotation', of: 'P', to: 'Q', centre: [0, 0], angle: 90 },
      sol: `The triangle has turned, and it has not been turned over, so this is a rotation.\n\nFollow one corner: $(${a}, ${b})$ goes to $(${-b}, ${a})$. That is a quarter turn to the left about the origin.`,
    };
  },
);
q(
  '113:13-4-0b',
  1,
  [
    [3, 75],
    [5, 80],
    [3, 147],
    [4, 100],
  ],
  ([a, b]) => ({
    s: `A rectangle has an area of $${a}$ m². It is enlarged, and the image has an area of $${b}$ m².\n\nWork out the scale factor.`,
    a: Math.sqrt(b / a),
    k: { kind: 'multiplier' },
    sol: `The area is multiplied by the square of the scale factor.\n\n$${b} \\div ${a} = ${b / a}$, so the scale factor is $\\sqrt{${b / a}} = ${Math.sqrt(b / a)}$. $${b / a}$ is the factor for the area, not for the lengths.`,
  }),
);
q(
  '113:13-4-0b',
  2,
  [
    [5, 4],
    [7, 3],
    [3, 6],
    [6, 5],
  ],
  ([a, k]) => ({
    s: `A shape has an area of $${a}$ cm². It is enlarged by scale factor $${k}$.\n\nWork out the area of the image.`,
    a: a * k * k,
    k: { units: sq('cm') },
    sol: `Every length is multiplied by $${k}$, so the area is multiplied by $${k}^2 = ${k * k}$.\n\n$${a} \\times ${k * k} = ${a * k * k}$ cm². Multiplying by $${k}$ only once is the usual mistake.`,
  }),
);
q('113:13-4-0b', 2, [[250], [100], [50], [300]], ([p]) => ({
  s: `Each side of a square is increased by $${p}\\%$.\n\nWork out the percentage increase in its area.`,
  a: R(((1 + p / 100) ** 2 - 1) * 100),
  k: { units: ['%'] },
  sol: `The sides are multiplied by $${1 + p / 100}$, so the area is multiplied by $${1 + p / 100}^2 = ${(1 + p / 100) ** 2}$.\n\nThat is $${R((1 + p / 100) ** 2 * 100)}\\%$ of the old area, an increase of $${R(((1 + p / 100) ** 2 - 1) * 100)}\\%$.`,
}));
q(
  '113:13-4-0b',
  1,
  [
    [18, 162],
    [12, 60],
    [20, 140],
    [16, 48],
  ],
  ([a, b]) => ({
    s: `A square has a perimeter of $${a}$ cm. It is enlarged so that the image has a perimeter of $${b}$ cm.\n\nWork out the scale factor.`,
    a: b / a,
    k: { kind: 'multiplier' },
    sol: `The perimeter is a length, so it is multiplied by the scale factor itself.\n\n$${b} \\div ${a} = ${b / a}$. You square the scale factor only for areas.`,
  }),
);
q(
  '113:13-4-0c',
  2,
  [
    [[2, 5], [4, 8], 3],
    [[3, 2], [5, 3], 2],
    [[4, 6], [3, 8], 3],
    [[7, 4], [6, 1], 2],
  ],
  ([c, p, k]) => ({
    s: `A shape is enlarged by scale factor $${k}$ with centre $(${c.join(', ')})$. One corner of the shape is the point $(${p.join(', ')})$.\n\nWork out the coordinates of the image of this corner.`,
    e: [`(${c[0] + k * (p[0] - c[0])}, ${c[1] + k * (p[1] - c[1])})`],
    sol: `Find the step from the centre to the corner: $${p[0] - c[0]}$ across and $${p[1] - c[1]}$ up.\n\nMultiply it by $${k}$: $${k * (p[0] - c[0])}$ across and $${k * (p[1] - c[1])}$ up.\n\nStart again from the centre: $(${c[0] + k * (p[0] - c[0])}, ${c[1] + k * (p[1] - c[1])})$. Count from the centre, not from the corner.`,
  }),
);
q(
  '113:13-1-0a',
  2,
  [
    [30, 225],
    [20, 170],
    [25, 160],
    [40, 420],
  ],
  ([k, m]) => ({
    s: `On a map, $1$ cm represents $${k}$ m. A restaurant is $${m}$ m from a library.\n\nHow far apart are they on the map, in centimetres?`,
    a: R(m / k),
    k: { units: ['cm'], unit_asked: true },
    sol: `Every $${k}$ m is $1$ cm on the map, so divide.\n\n$${m} \\div ${k} = ${R(m / k)}$ cm.`,
  }),
);
q('113:13-1-0c', 1, [[250], [235], [198], [214]], ([b]) => ({
  s: `A ship sails from $P$ to $Q$ on a bearing of $${b}^\\circ$. Then it sails straight back to $P$.\n\nWork out the bearing for the return journey.`,
  a: b - 180,
  k: { kind: 'bearing' },
  f: {
    kind: 'bearings',
    scale: 'sketch',
    start: 'P',
    legs: [{ from: 'P', to: 'Q', bearing: b, distance: 5 }],
    north: ['P', 'Q'],
    angles: [{ at: 'P', to: 'Q' }],
  },
  c: { measure: 'bearing', from: 'Q', to: 'P' },
  sol: `To go back the ship turns through $180^\\circ$. Adding $180$ would pass $360^\\circ$, so subtract.\n\n$${b} - 180 = ${b - 180}$, written with three figures: $${pad(b - 180)}^\\circ$.`,
}));

// 14 Volume, surface area and symmetry
q(
  '114:14-1-0b',
  2,
  [
    [3.7, 8.5],
    [5.2, 14],
    [3.2, 9],
    [6.8, 5],
  ],
  ([r, h]) => ({
    s: `Work out the volume of the cylinder. Give your answer correct to $1$ decimal place. Use the $\\pi$ key on your calculator.`,
    a: PI * r * r * h,
    k: { decimal_places: 1, units: cu('cm') },
    calc: true,
    f: {
      kind: 'solid',
      unit: 'cm',
      solid: { form: 'cylinder', radius: r, height: h },
      show: { radius: true, height: true },
    },
    c: { measure: 'volume' },
    sol: `Volume $= \\pi r^2 \\times$ height.\n\n$\\pi \\times ${r}^2 \\times ${h} = ${(PI * r * r * h).toFixed(3)}\\ldots$, which is $${d1(PI * r * r * h)}$ cm³. Only the radius is squared.`,
  }),
);
q(
  '114:14-1-0b',
  3,
  [
    [4.6, 8, 2],
    [5, 12, 3],
    [6, 9.5, 4],
    [3.5, 11, 2],
  ],
  ([r, h, c]) => ({
    s: `A metal cylinder has a radius of $${r}$ cm and a height of $${h}$ cm. It is melted and made into cubes with sides of $${c}$ cm.\n\nHow many whole cubes can be made?`,
    a: Math.floor((PI * r * r * h) / c ** 3),
    k: { units: ['cubes', 'whole cubes'] },
    calc: true,
    f: {
      kind: 'solid',
      unit: 'cm',
      solid: { form: 'cylinder', radius: r, height: h },
      show: { radius: true, height: true },
    },
    c: { by_eye: `floor(pi*${r}^2*${h}/${c ** 3}) = ${Math.floor((PI * r * r * h) / c ** 3)}` },
    sol: `The metal keeps its volume.\n\nCylinder: $\\pi \\times ${r}^2 \\times ${h} = ${(PI * r * r * h).toFixed(2)}\\ldots$ cm³. One cube: $${c}^3 = ${c ** 3}$ cm³.\n\n$${(PI * r * r * h).toFixed(2)} \\div ${c ** 3} = ${((PI * r * r * h) / c ** 3).toFixed(2)}\\ldots$, so $${Math.floor((PI * r * r * h) / c ** 3)}$ whole cubes. Round down, because a part of a cube is not a cube.`,
  }),
);
q(
  '114:14-1-0a',
  1,
  [
    [32, 288],
    [36, 324],
    [28, 420],
    [45, 540],
  ],
  ([a, v]) => ({
    s: `The end of a prism is a regular hexagon with an area of $${a}$ cm². The volume of the prism is $${v}$ cm³.\n\nWork out the length of the prism.`,
    a: v / a,
    k: { units: ['cm'] },
    f: {
      kind: 'solid',
      unit: 'cm',
      scale: 'sketch',
      solid: {
        form: 'prism',
        section: [
          [2, 0],
          [6, 0],
          [8, 3.5],
          [6, 7],
          [2, 7],
          [0, 3.5],
        ],
        length: 6,
        sides: [],
      },
      show: {},
    },
    c: { by_eye: `${v}/${a} = ${v / a}` },
    sol: `Volume of a prism $=$ area of the end $\\times$ length, so divide the volume by the area.\n\n$${v} \\div ${a} = ${v / a}$ cm.`,
  }),
);
q(
  '114:14-2-0a',
  3,
  [
    [14, 740],
    [12, 520],
    [15, 930],
    [20, 1100],
  ],
  ([h, a]) => {
    const r = a / (2 * PI * h);
    return {
      s: `A solid cylinder has a height of $${h}$ cm. The area of its curved surface is $${a}$ cm².\n\nWork out the area of its circular top. Give your answer correct to $1$ decimal place. Use the $\\pi$ key on your calculator.`,
      a: PI * r * r,
      k: { decimal_places: 1, units: sq('cm') },
      calc: true,
      f: {
        kind: 'solid',
        unit: 'cm',
        scale: 'sketch',
        solid: { form: 'cylinder', radius: Math.round(r * 10) / 10, height: h },
        show: { height: true },
      },
      c: { by_eye: `r = ${a}/(2*pi*${h}), pi*r^2 = ${d1(PI * r * r)}` },
      sol: `The curved surface is $2 \\pi r h$, so find $r$ first.\n\n$r = ${a} \\div (2 \\times \\pi \\times ${h}) = ${r.toFixed(3)}\\ldots$ cm.\n\nTop: $\\pi r^2 = ${(PI * r * r).toFixed(3)}\\ldots$, which is $${d1(PI * r * r)}$ cm². Keep the full value of $r$ on the calculator.`,
    };
  },
);
q(
  '114:14-3-0a',
  1,
  [
    ['heptagon', 7],
    ['hexagon', 6],
    ['octagon', 8],
    ['equilateral triangle', 3],
  ],
  ([w, n]) => ({
    s: `The end of a prism is a regular ${w === 'equilateral triangle' ? 'polygon with $3$ sides' : w}. Its length is different from the sides of the end.\n\nHow many planes of symmetry does the prism have?`,
    a: n + 1,
    k: { units: ['planes'] },
    sol: `Each line of symmetry of the end gives one plane along the prism: $${n}$.\n\nOne more plane cuts the prism in half across its length.\n\n$${n} + 1 = ${n + 1}$. The last one is easy to miss.`,
  }),
);
