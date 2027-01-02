// Question types of the papers that the chapter banks do not have yet: shapes and measures.
import { DEG, R, cu, fr, frac, long, q, sg, sq } from '../lib.mjs';
const PI = Math.PI;
const d1 = (x) => x.toFixed(1);
const pick = (lesson, marks, items) =>
  q(lesson, marks, items, ([s, right, wrong, sol]) => ({ s, m: [right, ...wrong], sol }));
const at = ([x, y]) => [`(${R(x)}, ${R(y)})`];
const vec = ([x, y]) => `$\\begin{pmatrix} ${x} \\\\ ${y} \\end{pmatrix}$`;

// Angles
const ANGLES = [
  ['above_left', 'above_right', 'below_left', 'below_right'].map((spot, i) => ({
    line: 1,
    spot,
    text: 'abdc'[i],
  })),
  ['above_left', 'above_right', 'below_left', 'below_right'].map((spot, i) => ({
    line: 2,
    spot,
    text: 'efhg'[i],
  })),
].flat();
q(
  '5:5-1-0b',
  1,
  [
    ['vertically opposite', 'vertically_opposite', 'b', 'd', ['a', 'c', 'f']],
    ['alternate', 'alternate', 'd', 'f', ['h', 'b', 'e']],
    ['vertically opposite', 'vertically_opposite', 'e', 'g', ['f', 'h', 'a']],
    ['alternate', 'alternate', 'c', 'e', ['g', 'a', 'f']],
  ],
  ([w, pair, x, y, wrong]) => ({
    s: `The lines with arrows are parallel.\n\nWhich angle is ${w} to angle $${x}$?`,
    m: [`$${y}$`, ...wrong.map((t) => `$${t}$`)],
    f: { kind: 'lines', figure: { form: 'parallel', angle: 62, labels: ANGLES } },
    c: { pair, of: [x, y] },
    sol:
      w === 'alternate'
        ? `Alternate angles are between the parallel lines, on opposite sides of the crossing line. For $${x}$ that is $${y}$.`
        : `Vertically opposite angles are at the same crossing and face each other. For $${x}$ that is $${y}$. The angles beside $${x}$ make a straight line with it.`,
  }),
);
q('5:5-1-0a', 2, [[70], [65], [80], [75]], ([g]) => ({
  s: 'Three identical rhombuses meet at one point. The diagram shows the angles at this point.\n\nWork out the size of angle $x$.',
  a: 360 - 3 * g,
  k: { units: DEG },
  f: {
    kind: 'lines',
    scale: 'sketch',
    figure: {
      form: 'point',
      angles: [{ size: g }, { size: g }, { size: g }, { size: 360 - 3 * g, text: 'x' }],
    },
  },
  c: { measure: 'angle', of: 'x' },
  sol: `The angles around a point add up to $360^\\circ$.\n\n$3 \\times ${g} = ${3 * g}$ and $360 - ${3 * g} = ${360 - 3 * g}$. $180^\\circ$ is the total on a straight line, not around a point.`,
}));
q(
  '105:5-1-0a',
  2,
  [
    [110, 40],
    [125, 30],
    [64, 20],
    [72, 35],
  ],
  ([g, k]) => ({
    s: `The two lines with arrows are parallel. The sizes of the marked angles are in degrees.\n\nWork out the value of $x$.`,
    a: g + k,
    k: { units: DEG },
    f: {
      kind: 'lines',
      scale: 'sketch',
      figure: {
        form: 'parallel',
        angle: g,
        labels: [
          { line: 1, spot: 'above_right' },
          { line: 2, spot: 'above_right', text: `x − ${k}` },
        ],
      },
    },
    c: { by_eye: `x - ${k} = ${g}, so x = ${g + k}` },
    sol: `The two angles are corresponding, so they are equal: $x - ${k} = ${g}$.\n\nAdd $${k}$ to both sides: $x = ${g + k}$. $${g}$ is the size of the angle, not the value of $x$.`,
  }),
);
q('105:5-1-0a', 3, [[40], [35], [50], [28]], ([g]) => ({
  s: '$AB$ is parallel to $DC$, and $AC = BC$.\n\nWork out the size of angle $x$.',
  a: 180 - 2 * g,
  k: { units: DEG },
  f: {
    kind: 'shape',
    scale: 'sketch',
    parts: [
      {
        shape: 'trapezium',
        base: 12,
        top: 7,
        height: R(6 * Math.tan((g * PI) / 180)),
        shift: -1,
        names: ['A', 'B', 'C', 'D'],
      },
    ],
    lines: [{ from: 'A', to: 'C' }],
    angles: [{ at: 'DCA' }, { at: 'ACB', text: 'x' }],
    equal: [['AC', 'BC']],
    parallel: [['AB', 'DC']],
    names_shown: true,
  },
  c: { measure: 'angle', of: 'ACB' },
  sol: `Angle $BAC$ is alternate to angle $DCA$, so it is $${g}^\\circ$.\n\n$AC = BC$, so angle $ABC$ is also $${g}^\\circ$.\n\nThe angles of triangle $ABC$ add up to $180^\\circ$: $x = 180 - ${g} - ${g} = ${180 - 2 * g}$.`,
}));
pick('105:5-2-0a', 1, [
  [
    'A regular polygon tessellates on its own. Which could be the size of one interior angle?',
    '$120^\\circ$',
    ['$108^\\circ$', '$135^\\circ$', '$140^\\circ$'],
    'The angles that meet at a point must add up to $360^\\circ$, so the angle must divide $360$. $360 \\div 120 = 3$. The others do not divide $360$ exactly.',
  ],
  [
    'One interior angle of a regular polygon is given. Which regular polygon does not tessellate on its own?',
    'One with an angle of $108^\\circ$',
    [
      'One with an angle of $60^\\circ$',
      'One with an angle of $90^\\circ$',
      'One with an angle of $120^\\circ$',
    ],
    'The angle must divide $360$ exactly. $360 \\div 60 = 6$, $360 \\div 90 = 4$ and $360 \\div 120 = 3$, but $360 \\div 108$ is not a whole number.',
  ],
  [
    'Which regular polygon tessellates on its own?',
    'A hexagon',
    ['A pentagon', 'An octagon', 'A decagon'],
    'One interior angle of a regular hexagon is $120^\\circ$, and three of them make $360^\\circ$. The angles of the others are $108^\\circ$, $135^\\circ$ and $144^\\circ$, which do not divide $360$.',
  ],
  [
    'Six identical regular polygons meet at a point with no gap. Which polygon is it?',
    'An equilateral triangle',
    ['A square', 'A pentagon', 'A hexagon'],
    '$360 \\div 6 = 60$, so one interior angle is $60^\\circ$. That is an equilateral triangle. Only three hexagons fit around a point.',
  ],
]);
q(
  '105:5-4-0c',
  1,
  [
    [8, 'octagon'],
    [6, 'hexagon'],
    [12, 'polygon with $12$ sides'],
    [5, 'pentagon'],
  ],
  ([n, w]) => ({
    s: `A regular ${w} is drawn inside a circle, with all its corners on the circle. A line is drawn from the centre to each corner.\n\nWork out the size of the angle at the centre between two lines that are next to each other.`,
    a: 360 / n,
    k: { units: DEG },
    sol: `The lines share the full turn at the centre equally: $360 \\div ${n} = ${360 / n}$ degrees. This is not the interior angle of the polygon.`,
  }),
);
q('5:5-3-0a', 1, [[10], [12], [16], [18]], ([l]) => ({
  s: `$AB$ is $${l}$ cm long. Yara draws the perpendicular bisector of $AB$ with compasses. She draws two arcs from $A$ and two from $B$, all with the same radius.\n\nWhich radius can she use?`,
  m: [l / 2 + 2, l / 2, l / 2 - 1, l / 2 - 2].map((r) => `$${r}$ cm`),
  sol: `The arcs from $A$ and $B$ must cross at two points, so the radius must be more than half of $AB$.\n\nHalf of $AB$ is $${l / 2}$ cm. With exactly $${l / 2}$ cm the arcs only touch, and with less they do not meet.`,
}));
pick('8:8-1-0c', 1, [
  [
    'Which statement is true?',
    'Every rectangle is a parallelogram',
    ['Every parallelogram is a rectangle', 'Every rhombus is a square', 'Every kite is a rhombus'],
    'A rectangle has two pairs of parallel sides, so it is a parallelogram. A parallelogram needs right angles to be a rectangle, so the first wrong statement turns the rule round.',
  ],
  [
    'Which statement is true?',
    'Every square is a rhombus',
    [
      'Every rhombus is a square',
      'Every rectangle is a square',
      'Every trapezium is a parallelogram',
    ],
    'A square has four equal sides, so it is a rhombus. A rhombus needs right angles to be a square.',
  ],
  [
    'Which statement is true?',
    'Every square is a rectangle',
    [
      'Every rectangle is a rhombus',
      'Every parallelogram is a rhombus',
      'Every kite is a parallelogram',
    ],
    'A square has four right angles, so it is a rectangle. A rectangle can have two different side lengths, so it need not be a rhombus.',
  ],
  [
    'Which statement is true?',
    'Every rhombus is a kite',
    ['Every kite is a square', 'Every rectangle is a kite', 'Every parallelogram is a rectangle'],
    'A kite has two pairs of equal sides that are next to each other. A rhombus has four equal sides, so it is a kite. A kite need not have right angles.',
  ],
]);
q('8:8-1-0b', 1, [[68], [54], [71], [63]], ([g]) => ({
  s: 'The shape is a parallelogram.\n\nWork out the size of angle $x$.',
  a: 180 - g,
  k: { units: DEG },
  f: {
    kind: 'shape',
    scale: 'sketch',
    parts: [
      {
        shape: 'parallelogram',
        base: 9,
        height: 5,
        shift: R(5 / Math.tan((g * PI) / 180)),
        names: ['A', 'B', 'C', 'D'],
      },
    ],
    angles: [{ at: 'DAB' }, { at: 'ABC', text: 'x' }],
  },
  c: { measure: 'angle', of: 'ABC' },
  sol: `Two angles next to each other in a parallelogram add up to $180^\\circ$: $180 - ${g} = ${180 - g}$. Only opposite angles are equal.`,
}));
q(
  '105:5-5-0a',
  1,
  [
    [56, 34, 66, 44, 72, 28],
    [24, 66, 36, 64, 48, 52],
    [39, 51, 41, 59, 30, 50],
    [17, 73, 27, 73, 45, 55],
  ],
  ([a, b, c, d, e, f]) => ({
    ok: a + b === 90 && c + d !== 90 && e + f !== 90,
    s: 'The rule $a^2 + b^2 = c^2$ is true for one of these triangles, where $c$ is the longest side. Two angles of each triangle are given.\n\nWhich triangle is it?',
    m: [
      [a, b],
      [c, d],
      [e, f],
      [60, 60],
    ].map(([x, y]) => `$${x}^\\circ$ and $${y}^\\circ$`),
    sol: `The rule is true only for a right-angled triangle, so the third angle must be $90^\\circ$.\n\n$180 - ${a} - ${b} = 90$. In the others the third angles are $${180 - c - d}^\\circ$, $${180 - e - f}^\\circ$ and $60^\\circ$.`,
  }),
);
q(
  '105:5-5-0b',
  3,
  [
    [9, 5, 12],
    [16, 5, 12],
    [6, 15, 8],
    [5, 35, 12],
  ],
  ([a, b, h]) => {
    const p = Math.hypot(a, h);
    const r = Math.hypot(b, h);
    return {
      s: `The height $h$ of the triangle is $${h}$ cm.\n\nWork out the length of $AB$, which is marked $x$.`,
      a: a + b,
      k: { units: ['cm'] },
      f: {
        kind: 'shape',
        unit: 'cm',
        scale: 'sketch',
        parts: [
          {
            shape: 'polygon',
            points: [
              [0, 0],
              [a + b, 0],
              [a, h],
            ],
            names: ['A', 'B', 'C'],
          },
        ],
        lengths: [{ of: 'AB', text: 'x' }, { of: 'BC' }, { of: 'CA' }],
        heights: [{ from: 'C', to: 'AB', text: 'h' }],
        names_shown: true,
      },
      c: { measure: 'length', of: 'AB' },
      sol: `The dashed line makes two right-angled triangles.\n\nLeft: $\\sqrt{${p}^2 - ${h}^2} = \\sqrt{${a * a}} = ${a}$ cm. Right: $\\sqrt{${r}^2 - ${h}^2} = \\sqrt{${b * b}} = ${b}$ cm.\n\n$AB = ${a} + ${b} = ${a + b}$ cm. $${p}$ and $${r}$ are the longest sides of their triangles, so subtract.`,
    };
  },
);

// Circles
pick('8:8-2-0a', 1, [
  [
    'Which part of a circle is not a straight line?',
    'The circumference',
    ['A radius', 'A chord', 'A diameter'],
    'The circumference is the curved line all the way round. A radius, a chord and a diameter are all straight.',
  ],
  [
    'A straight line joins two points on a circle and does not go through the centre. What is it called?',
    'A chord',
    ['A diameter', 'A radius', 'A tangent'],
    'A chord joins two points on the circle. When it goes through the centre it is a diameter. A tangent only touches the circle at one point.',
  ],
  [
    'A straight line touches a circle at exactly one point. What is it called?',
    'A tangent',
    ['A chord', 'A radius', 'An arc'],
    'A tangent touches the circle once and stays outside. A chord meets the circle at two points. An arc is curved.',
  ],
  [
    'What is part of the circumference of a circle called?',
    'An arc',
    ['A chord', 'A sector', 'A radius'],
    'An arc is a piece of the curved line. A sector is an area, like a slice, between two radii and an arc.',
  ],
]);
q('8:8-2-0c', 3, [[23.8], [15.5], [31.2], [18.4]], ([a]) => ({
  s: `A wire is bent into a square with sides of $${a}$ cm. The same wire is then bent into a circle.\n\nWork out the radius of the circle. Give your answer correct to $1$ decimal place. Use the $\\pi$ key on your calculator.`,
  a: (4 * a) / (2 * PI),
  k: { decimal_places: 1, units: ['cm'] },
  calc: true,
  sol: `The length of the wire stays the same: $4 \\times ${a} = ${R(4 * a)}$ cm.\n\n$2 \\pi r = ${R(4 * a)}$, so $r = ${R(4 * a)} \\div (2 \\times \\pi) = ${((4 * a) / (2 * PI)).toFixed(3)}\\ldots$, which is $${d1((4 * a) / (2 * PI))}$ cm.`,
}));
q(
  '8:8-2-0d',
  3,
  [
    [20, 8],
    [14, 9],
    [12, 11],
    [18, 7],
  ],
  ([w, h]) => ({
    s: 'The shape is a rectangle joined to a semicircle.\n\nWork out the perimeter of the whole shape. Give your answer correct to $1$ decimal place. Use the $\\pi$ key on your calculator.',
    a: w + 2 * h + (PI * w) / 2,
    k: { decimal_places: 1, units: ['cm'] },
    calc: true,
    f: {
      kind: 'shape',
      unit: 'cm',
      parts: [
        { shape: 'rectangle', width: w, height: h },
        { shape: 'semicircle', at: [w / 2, h], radius: w / 2 },
      ],
      lengths: [{ of: 'AB' }, { of: 'BC' }],
    },
    c: { by_eye: `${w} + 2*${h} + pi*${w}/2 = ${d1(w + 2 * h + (PI * w) / 2)}` },
    sol: `The outside has three sides of the rectangle and the curved part.\n\nStraight: $${w} + ${h} + ${h} = ${w + 2 * h}$ cm. Curved: $\\frac{1}{2} \\times \\pi \\times ${w} = ${((PI * w) / 2).toFixed(3)}\\ldots$ cm.\n\nTotal: $${d1(w + 2 * h + (PI * w) / 2)}$ cm. The line between the two parts is inside, so do not count it.`,
  }),
);
q('107:7-1-0c', 2, [[3], [4.5], [6.2], [7.8]], ([r]) => ({
  s: 'Work out the area of the semicircle. Give your answer correct to $1$ decimal place. Use the $\\pi$ key on your calculator.',
  a: (PI * r * r) / 2,
  k: { decimal_places: 1, units: sq('cm') },
  calc: true,
  f: {
    kind: 'shape',
    unit: 'cm',
    parts: [{ shape: 'semicircle', radius: r }],
    round: [{ part: 0, show: 'radius' }],
  },
  c: { measure: 'area' },
  sol: `The area of the whole circle is $\\pi \\times ${r}^2 = ${(PI * r * r).toFixed(3)}\\ldots$\n\nHalf of it is $${d1((PI * r * r) / 2)}$ cm². Do not forget to halve.`,
}));
q('107:7-2-0a', 2, [[138], [150], [96], [114]], ([a]) => ({
  s: `The large shape is an equilateral triangle. It is made from a regular hexagon and three identical small equilateral triangles. The area of the hexagon is $${a}$ cm².\n\nWork out the area of the large triangle.`,
  a: 1.5 * a,
  k: { units: sq('cm') },
  f: {
    kind: 'shape',
    parts: [
      {
        shape: 'triangle',
        given: { base: 12, height: 10.3923, apex: 6 },
        fill: 'shaded',
      },
      { shape: 'regular', sides: 6, side: 4, at: [4, 0] },
    ],
  },
  c: { by_eye: `hexagon is 6 small triangles: ${a} + 3*${a / 6} = ${1.5 * a}` },
  sol: `The hexagon can be cut into $6$ equilateral triangles from its centre. They have the same sides as the small triangles in the corners.\n\nOne small triangle: $${a} \\div 6 = ${a / 6}$ cm². The three corners: $3 \\times ${a / 6} = ${a / 2}$ cm².\n\nTotal: $${a} + ${a / 2} = ${1.5 * a}$ cm².`,
}));

// Area and volume
q(
  '15:15-2-0a',
  1,
  [
    [12.5, 7],
    [11.5, 8],
    [9.5, 8],
    [8.5, 6],
  ],
  ([b, h]) => ({
    s: 'Work out the area of the parallelogram.',
    a: b * h,
    k: { units: sq('cm') },
    f: {
      kind: 'shape',
      unit: 'cm',
      parts: [{ shape: 'parallelogram', base: b, height: h, shift: 2, fill: 'shaded' }],
      lengths: [{ of: 'AB' }, { of: 'BC' }],
      heights: [{ from: 'D', to: 'AB', text: `${h} cm` }],
    },
    c: { measure: 'area' },
    sol: `Area $=$ base $\\times$ height, and the height is at right angles to the base.\n\n$${b} \\times ${h} = ${b * h}$ cm². The sloping side is not the height.`,
  }),
);
q(
  '107:7-2-0a',
  2,
  [
    [10, 7, 6],
    [10, 6, 4],
    [12, 5, 6],
    [6, 9, 4],
  ],
  ([w, h, t]) => ({
    s: 'The shape is a rectangle with a triangle on top.\n\nWork out its area.',
    a: w * h + (w * t) / 2,
    k: { units: sq('cm') },
    f: {
      kind: 'shape',
      unit: 'cm',
      parts: [
        { shape: 'rectangle', width: w, height: h, fill: 'shaded' },
        {
          shape: 'triangle',
          at: [0, h],
          given: { base: w, height: t, apex: w / 2 },
          fill: 'shaded',
          names: ['E', 'F', 'G'],
        },
      ],
      lengths: [{ of: 'AB' }, { of: 'BC' }],
      heights: [{ from: 'G', to: 'EF', text: `${t} cm` }],
    },
    c: { measure: 'area' },
    sol: `Rectangle: $${w} \\times ${h} = ${w * h}$. Triangle: $\\frac{1}{2} \\times ${w} \\times ${t} = ${(w * t) / 2}$.\n\nTotal: $${w * h} + ${(w * t) / 2} = ${w * h + (w * t) / 2}$ cm². The triangle needs the half.`,
  }),
);
q(
  '107:7-2-0a',
  4,
  [
    [80, 50, 30, 600],
    [60, 40, 20, 700],
    [100, 30, 40, 800],
    [50, 60, 24, 500],
  ],
  ([w, h, t, g]) => {
    const a = w * h + (w * t) / 2;
    return {
      s: `The field is a rectangle joined to a triangle. One bag of grass seed covers $${g}$ m².\n\nHow many bags are needed to cover the whole field?`,
      a: Math.ceil(a / g),
      k: { units: ['bags'] },
      calc: true,
      f: {
        kind: 'shape',
        unit: 'm',
        parts: [
          { shape: 'rectangle', width: w, height: h, fill: 'shaded' },
          {
            shape: 'triangle',
            at: [0, h],
            given: { base: w, height: t, apex: w / 2 },
            fill: 'shaded',
            names: ['E', 'F', 'G'],
          },
        ],
        lengths: [{ of: 'AB' }, { of: 'BC' }],
        heights: [{ from: 'G', to: 'EF', text: `${t} m` }],
      },
      c: { by_eye: `(${w}*${h} + ${w}*${t}/2) / ${g} = ${(a / g).toFixed(2)}, round up` },
      sol: `Rectangle: $${w} \\times ${h} = ${w * h}$. Triangle: $\\frac{1}{2} \\times ${w} \\times ${t} = ${(w * t) / 2}$. Together $${a}$ m².\n\n$${a} \\div ${g} ${long(a / g, 2)}$\n\n$${Math.floor(a / g)}$ bags are not enough, so round up to $${Math.ceil(a / g)}$.`,
    };
  },
);
q('107:7-3-0b', 1, [[1200], [350], [4800], [90]], ([n]) => ({
  s: `Change $${n}$ mm² to cm².`,
  a: n / 100,
  k: { units: sq('cm') },
  sol: `$1$ cm is $10$ mm, so $1$ cm² is $10 \\times 10 = 100$ mm².\n\n$${n} \\div 100 = ${n / 100}$ cm². Dividing by $10$ changes only a length.`,
}));
pick('107:7-3-0a', 1, [
  [
    'Which unit is best for the mass of a ship?',
    'tonnes',
    ['milligrams', 'light years', 'megabytes'],
    'A ship is very heavy, and $1$ tonne is $1000$ kg. A light year is a distance, and a megabyte measures computer memory.',
  ],
  [
    'Which unit is best for the volume of a drop of rain?',
    'microlitres',
    ['tonnes', 'micrometres', 'litres'],
    'A drop is very small, and $1$ microlitre is a millionth of a litre. A micrometre is a length, not a volume.',
  ],
  [
    'Which unit is best for the distance to a star?',
    'light years',
    ['nanometres', 'kilometres per hour', 'tonnes'],
    'Stars are very far away, and a light year is the distance that light travels in one year. Kilometres per hour measure a speed.',
  ],
  [
    'Which unit is best for the thickness of a hair?',
    'micrometres',
    ['light years', 'microlitres', 'megabytes'],
    'A hair is much thinner than $1$ mm, and $1$ micrometre is a thousandth of a millimetre. A microlitre is a volume, not a length.',
  ],
]);
q('15:15-1-0a', 1, [[35], [45], [60], [85]], ([m]) => ({
  s: `Use $5$ miles $\\approx 8$ km.\n\nHow many kilometres are about the same as $${m}$ miles?`,
  a: (m / 5) * 8,
  k: { units: ['km', 'kilometres'], unit_asked: true },
  sol: `$${m} \\div 5 = ${m / 5}$, so there are $${m / 5}$ lots of $5$ miles.\n\n$${m / 5} \\times 8 = ${(m / 5) * 8}$ km. The number of kilometres is larger, because a kilometre is shorter than a mile.`,
}));
const wedge = (b, h, l, show = { base: true, height: true, length: true }) => ({
  kind: 'solid',
  unit: 'cm',
  solid: { form: 'triangular_prism', base: b, height: h, apex: 0, length: l },
  show,
});
q(
  '15:15-3-0a',
  2,
  [
    [7, 4, 5],
    [6, 5, 9],
    [8, 3, 11],
    [10, 7, 6],
  ],
  ([b, h, l]) => ({
    s: 'The end of the prism is a right-angled triangle.\n\nWork out the volume of the prism.',
    a: (b * h * l) / 2,
    k: { units: cu('cm') },
    f: wedge(b, h, l),
    c: { measure: 'volume' },
    sol: `Area of the end: $\\frac{1}{2} \\times ${b} \\times ${h} = ${(b * h) / 2}$ cm².\n\nVolume: $${(b * h) / 2} \\times ${l} = ${(b * h * l) / 2}$ cm³. $${b} \\times ${h} \\times ${l}$ is the volume of a cuboid, twice as much.`,
  }),
);
q(
  '15:15-4-0a',
  3,
  [
    [12, 9, 7],
    [4, 3, 10],
    [8, 6, 7],
    [15, 8, 5],
  ],
  ([b, h, l]) => {
    const s = Math.hypot(b, h);
    return {
      s: `The end of the prism is a right-angled triangle. The sloping side of the triangle is $${s}$ cm.\n\nWork out the total surface area of the prism.`,
      a: b * h + (b + h + s) * l,
      k: { units: sq('cm') },
      f: wedge(b, h, l),
      c: { measure: 'surface_area' },
      sol: `The two ends: $2 \\times \\frac{1}{2} \\times ${b} \\times ${h} = ${b * h}$.\n\nThe three rectangles: $${b} \\times ${l} = ${b * l}$, $${h} \\times ${l} = ${h * l}$ and $${s} \\times ${l} = ${s * l}$.\n\nTotal: $${b * h} + ${b * l} + ${h * l} + ${s * l} = ${b * h + (b + h + s) * l}$ cm².`,
    };
  },
);
q(
  '15:15-3-0c',
  2,
  [
    [4, 8, 16, 8],
    [3, 9, 8, 6],
    [5, 5, 40, 10],
    [2, 4, 8, 4],
  ],
  ([a, b, c, s]) => ({
    ok: s ** 3 === a * b * c,
    s: 'A cube has the same volume as the cuboid.\n\nWork out the length of one edge of the cube.',
    a: s,
    k: { units: ['cm'] },
    f: {
      kind: 'solid',
      unit: 'cm',
      solid: { form: 'cuboid', width: c, height: a, depth: b },
      show: { width: true, height: true, depth: true },
    },
    c: { by_eye: `cbrt(${a}*${b}*${c}) = cbrt(${a * b * c}) = ${s}` },
    reads: [a, b, c].includes(s) || undefined,
    sol: `Volume of the cuboid: $${c} \\times ${b} \\times ${a} = ${a * b * c}$ cm³.\n\nThe edge of the cube is the cube root: $\\sqrt[3]{${a * b * c}} = ${s}$ cm, because $${s} \\times ${s} \\times ${s} = ${a * b * c}$. Do not divide by $3$.`,
  }),
);
q(
  '15:15-3-0c',
  4,
  [
    [12, 10, 28, 21, 20],
    [15, 8, 30, 25, 12],
    [14, 10, 24, 16, 15],
    [9, 16, 20, 18, 10],
  ],
  ([b, h, l, p, w]) => {
    const v = (b * h * l) / 2;
    return {
      ok: Number.isInteger(v / (p * w)),
      s: `The container is a prism, and its end is a right-angled triangle. It is full of water. All the water is poured into a tray in the shape of a cuboid. The tray is $${p}$ cm long and $${w}$ cm wide, and the water fills it exactly.\n\nWork out the height of the tray.`,
      a: v / (p * w),
      k: { units: ['cm'] },
      calc: true,
      f: wedge(b, h, l),
      c: { by_eye: `${b}*${h}/2*${l} / (${p}*${w}) = ${v / (p * w)}` },
      sol: `The volume of the water stays the same.\n\nPrism: $\\frac{1}{2} \\times ${b} \\times ${h} \\times ${l} = ${v}$ cm³.\n\nTray: $${p} \\times ${w} = ${p * w}$, so the height is $${v} \\div ${p * w} = ${v / (p * w)}$ cm. Do not forget the half for the triangle.`,
    };
  },
);
q(
  '15:15-3-0c',
  4,
  [
    [4, 3, 5, 6, 8, 4],
    [2, 5, 6, 10, 6, 3],
    [3, 3, 4, 8, 6, 2],
    [4, 4, 3, 12, 10, 2],
  ],
  ([a, b, c, w, h, l]) => {
    const x = frac(a * b * c, (w * h * l) / 2);
    return {
      s: `A box is a cuboid with edges of $${a}$ cm, $${b}$ cm and $${c}$ cm. It is full of water. All the water is poured into the empty prism. The end of the prism is a right-angled triangle.\n\nWhat fraction of the prism is filled? Give your answer in its simplest form.`,
      a: x.a,
      k: x.k,
      f: wedge(w, h, l),
      c: { by_eye: `${a}*${b}*${c} / (${w}*${h}*${l}/2) = ${a * b * c}/${(w * h * l) / 2}` },
      sol: `Water: $${a} \\times ${b} \\times ${c} = ${a * b * c}$ cm³.\n\nPrism: $\\frac{1}{2} \\times ${w} \\times ${h} \\times ${l} = ${(w * h * l) / 2}$ cm³.\n\n$${fr(a * b * c, (w * h * l) / 2)} = ${x.text}$.`,
    };
  },
);
q(
  '114:14-1-0b',
  3,
  [
    [9, 23, 400],
    [5, 24, 250],
    [6, 20, 210],
    [8, 25, 270],
  ],
  ([r, h, g]) => {
    const v = PI * r * r * h;
    return {
      s: `A jug is a cylinder and is full of water. One glass holds $${g}$ cm³.\n\nHow many glasses can be filled completely from the jug? Use the $\\pi$ key on your calculator.`,
      a: Math.floor(v / g),
      k: { units: ['glasses'] },
      calc: true,
      f: {
        kind: 'solid',
        unit: 'cm',
        solid: { form: 'cylinder', radius: r, height: h },
        show: { radius: true, height: true },
      },
      c: { by_eye: `floor(pi*${r}^2*${h}/${g}) = ${Math.floor(v / g)}` },
      sol: `Volume of the jug: $\\pi \\times ${r}^2 \\times ${h} = ${v.toFixed(2)}\\ldots$ cm³.\n\n$${v.toFixed(2)} \\div ${g} = ${(v / g).toFixed(2)}\\ldots$\n\nOnly $${Math.floor(v / g)}$ glasses are full, so round down.`,
    };
  },
);
q(
  '8:8-3-0b',
  1,
  [
    [
      [
        [3, 1, 1],
        [1, 0, 0],
      ],
    ],
    [
      [
        [2, 1],
        [1, 1],
        [1, 0],
      ],
    ],
    [[[3, 2, 1]]],
    [
      [
        [2, 1, 1, 1],
        [1, 1, 0, 0],
      ],
    ],
  ],
  ([g]) => {
    const n = g.flat().filter((x) => x > 0).length;
    return {
      s: 'The shape is made from cubes with edges of $1$ cm. No cubes are hidden.\n\nHow many squares are in its plan view?',
      a: n,
      k: { units: ['squares'] },
      f: { kind: 'solid', solid: { form: 'cubes', heights: g, paper: true } },
      c: { measure: 'plan_squares' },
      sol: `The plan is the view from above. Each pile of cubes shows one square, however high it is.\n\nThere are $${n}$ piles, so the plan has $${n}$ squares. It is not the number of cubes, $${g.flat().reduce((a, b) => a + b)}$.`,
    };
  },
);
q(
  '8:8-3-0c',
  1,
  [
    [5, 3.2],
    [4, 6.5],
    [20, 4.5],
    [8, 2.5],
  ],
  ([k, d]) => ({
    s: `The front view of a box is drawn to scale. $1$ cm on the drawing is $${k}$ cm on the real box. The box is $${d}$ cm high on the drawing.\n\nWork out the real height of the box.`,
    a: R(k * d),
    k: { units: ['cm'] },
    sol: `Each centimetre of the drawing is $${k}$ cm in real life: $${d} \\times ${k} = ${R(k * d)}$ cm. The real box is larger than the drawing, so multiply.`,
  }),
);

// Position and transformations
q(
  '14:14-1-0a',
  1,
  [
    [305, 'west', 'north'],
    [160, 'east', 'south'],
    [215, 'south', 'west'],
    [48, 'north', 'east'],
  ],
  ([b, x, y]) => ({
    s: `A ship sails on a bearing of $${String(b).padStart(3, '0')}^\\circ$.\n\nBetween which two directions does it sail?`,
    m: [
      `${x} and ${y}`,
      ...[
        ['north', 'east'],
        ['east', 'south'],
        ['south', 'west'],
        ['west', 'north'],
      ]
        .filter(([p]) => p !== x)
        .map(([p, r]) => `${p} and ${r}`),
    ].map((t) => t[0].toUpperCase() + t.slice(1)),
    sol: `Bearings are measured clockwise from north: east is $090^\\circ$, south is $180^\\circ$ and west is $270^\\circ$.\n\n$${b}$ is between $${Math.floor(b / 90) * 90}$ and $${Math.floor(b / 90) * 90 + 90}$, so the ship sails between ${x} and ${y}.`,
  }),
);
q(
  '14:14-2-0a',
  1,
  [
    [6, -5, -4, 8],
    [-3, 7, 5, -2],
    [-8, -1, 2, 6],
    [9, -3, -5, 8],
  ],
  ([a, b, c, d]) => ({
    s: `$A$ is the point $(${a}, ${b})$ and $B$ is the point $(${c}, ${d})$.\n\nWork out the coordinates of the midpoint of $AB$.`,
    e: at([(a + c) / 2, (b + d) / 2]),
    sol: `Add the two $x$-coordinates and halve: $${a + c} \\div 2 = ${(a + c) / 2}$.\n\nDo the same with $y$: $${b + d} \\div 2 = ${(b + d) / 2}$. The midpoint is $(${(a + c) / 2}, ${(b + d) / 2})$.`,
  }),
);
q(
  '14:14-2-0a',
  2,
  [
    [5, 4, 6, 1],
    [3, 5, 7, 2],
    [4, 6, 9, 3],
    [2, 7, 5, 4],
  ],
  ([m, n, c, d]) => ({
    s: `$ABCD$ is a rectangle. $M(${m}, ${n})$ is the midpoint of the diagonal $BD$, and $C$ is the point $(${c}, ${d})$.\n\nWork out the coordinates of $A$.`,
    e: at([2 * m - c, 2 * n - d]),
    sol: `The two diagonals of a rectangle cross in the middle, so $M$ is also the midpoint of $AC$.\n\nFrom $C$ to $M$ is $${m - c}$ across and $${n - d}$ up. Go the same way again from $M$: $A$ is $(${2 * m - c}, ${2 * n - d})$.`,
  }),
);
q(
  '14:14-3-0a',
  2,
  [
    [5, 1, -7, 3, 2, -8],
    [4, -1, 2, 6, -7, 1],
    [-2, 5, 6, -3, 1, 4],
    [3, 3, -4, -6, 9, 2],
  ],
  ([x, y, a, b, c, d]) => ({
    s: `The point $A(${x}, ${y})$ is translated by ${vec([a, b])} to the point $B$. Then $B$ is translated by ${vec([c, d])} to the point $C$.\n\nWork out the coordinates of $C$.`,
    e: at([x + a + c, y + b + d]),
    sol: `The top number moves across and the bottom number moves up.\n\n$B$ is $(${x + a}, ${y + b})$. Then $C$ is $(${x + a + c}, ${y + b + d})$.`,
  }),
);
q(
  '14:14-3-0a',
  1,
  [
    [16, -29],
    [18, -7],
    [-6, -13],
    [32, 9],
  ],
  ([a, b]) => ({
    s: `The vector ${vec([a, b])} translates the point $C$ to the point $D$.\n\nWhich vector translates $D$ back to $C$?`,
    m: [vec([-a, -b]), vec([b, a]), vec([a, -b]), vec([-a, b])],
    sol: `To go back, move the opposite way in both directions, so both signs change: ${vec([-a, -b])}.`,
  }),
);
q(
  '14:14-4-0a',
  2,
  [
    [-4, 13, 3],
    [4, 11, 1],
    [6, -2, 8],
    [-5, 3, -7],
  ],
  ([x, y, z]) => ({
    s: `The point $P(${x}, ${y})$ is reflected in the line $y = k$. The image is the point $(${x}, ${z})$.\n\nWork out the value of $k$.`,
    a: (y + z) / 2,
    k: { form: 'number' },
    sol: `The mirror line is halfway between the point and its image.\n\n$(${y} ${sg(z)}) \\div 2 = ${(y + z) / 2}$, so the line is $y = ${(y + z) / 2}$.`,
  }),
);
q(
  '14:14-5-0a',
  2,
  [
    [5, 3, 2, 1],
    [6, 4, 1, 2],
    [4, 7, 3, 3],
    [7, 6, 2, 4],
  ],
  ([x, y, a, b]) => ({
    s: `The point $P(${x}, ${y})$ is rotated $90^\\circ$ anticlockwise about the point $(${a}, ${b})$.\n\nWork out the coordinates of its image.`,
    e: at([a - (y - b), b + (x - a)]),
    sol: `From the centre to $P$ is $${x - a}$ across and $${y - b}$ up.\n\nAfter a quarter turn anticlockwise, across becomes up, and up becomes left. So go $${y - b}$ to the left and $${x - a}$ up: $(${a - (y - b)}, ${b + (x - a)})$.`,
  }),
);
q(
  '113:13-3-0a',
  2,
  [
    [6, 3, 5],
    [4, 1, 2],
    [-3, 6, 4],
    [5, -2, 1],
  ],
  ([x, y, c]) => ({
    s: `The point $P(${x}, ${y})$ is rotated $180^\\circ$ about $(0, 0)$. Its image is then rotated $180^\\circ$ about $(0, -${c})$ to the point $Q$.\n\nWork out the coordinates of $Q$.`,
    e: at([x, y - 2 * c]),
    sol: `A half turn about $(0, 0)$ changes both signs: $(${-x}, ${-y})$.\n\nFor the second half turn the centre is the midpoint: $0 - (${-x}) = ${x}$ and $-${2 * c} - (${-y}) = ${y - 2 * c}$. $Q$ is $(${x}, ${y - 2 * c})$.\n\nThe two rotations together are one translation down.`,
  }),
);
q(
  '113:13-3-0a',
  2,
  [
    [2, 7, 5, 0, -4],
    [3, 7, 4, -5, 2],
    [-2, 1, 3, 4, -6],
    [6, 4, 1, -3, 5],
  ],
  ([x, y, k, a, b]) => ({
    s: `The point $P(${x}, ${y})$ is reflected in the line $y = ${k}$. Its image is then translated by ${vec([a, b])}.\n\nWork out the coordinates of the final point.`,
    e: at([x + a, 2 * k - y + b]),
    sol: `$P$ is $${Math.abs(y - k)}$ ${y > k ? 'above' : 'below'} the line, so the image is $${Math.abs(y - k)}$ ${y > k ? 'below' : 'above'} it: $(${x}, ${2 * k - y})$.\n\nThen translate: $(${x} ${sg(a)}, ${2 * k - y} ${sg(b)}) = (${x + a}, ${2 * k - y + b})$.`,
  }),
);
const big = ([cx, cy], k, pts) => pts.map(([x, y]) => [cx + k * (x - cx), cy + k * (y - cy)]);
const ENLARGED = [
  [
    [1, 2],
    3,
    [
      [2, 3],
      [4, 3],
      [2, 4],
    ],
  ],
  [
    [2, 1],
    2,
    [
      [4, 2],
      [6, 2],
      [4, 5],
    ],
  ],
  [
    [0, 3],
    3,
    [
      [1, 4],
      [3, 4],
      [3, 5],
    ],
  ],
  [
    [1, 0],
    4,
    [
      [2, 1],
      [3, 1],
      [2, 2],
    ],
  ],
];
const enlarged = ([c, k, p]) => {
  const w = big(c, k, p);
  return {
    f: {
      kind: 'grid',
      x: { min: 0, max: 12, step: 1 },
      y: { min: 0, max: 11, step: 1 },
      shapes: [
        { points: p, name: 'P' },
        { points: w, name: 'Q', style: 'image' },
      ],
    },
    c: { transform: 'enlargement', of: 'P', to: 'Q', centre: c, factor: k },
  };
};
q(
  '14:14-6-0a',
  1,
  ENLARGED.map((e) => [e]),
  ([e]) => {
    const [, k, p] = e;
    const side = Math.abs(p[1][0] - p[0][0]);
    const bys = { by_eye: `matching sides ${side * k} and ${side}` };
    return {
      s: 'Triangle $Q$ is an enlargement of triangle $P$.\n\nWork out the scale factor.',
      a: k,
      k: { form: 'number' },
      ...enlarged(e),
      c: bys,
      reads: true,
      sol: `Compare two matching sides. The horizontal side of $P$ is $${side}$ ${side === 1 ? 'unit' : 'units'} long, and that of $Q$ is $${side * k}$ units.\n\n$${side * k} \\div ${side} = ${k}$. Divide, do not subtract.`,
    };
  },
);
q(
  '113:13-4-0a',
  2,
  ENLARGED.map((e) => [e]),
  ([e]) => ({
    s: 'Triangle $Q$ is an enlargement of triangle $P$.\n\nWork out the coordinates of the centre of enlargement.',
    e: at(e[0]),
    ...enlarged(e),
    c: { by_eye: `lines through matching corners meet at (${e[0].join(', ')}), factor ${e[1]}` },
    reads: true,
    sol: `Draw straight lines through the matching corners of $Q$ and $P$, and make them longer. They all meet at the centre: $(${e[0].join(', ')})$.\n\nCheck: every corner of $Q$ is $${e[1]}$ times as far from this point as the matching corner of $P$.`,
  }),
);
q(
  '14:14-6-0a',
  2,
  [
    [5, 6, 15],
    [6, 9, 15],
    [5, 8, 20],
    [3, 11, 12],
  ],
  ([h, w, t]) => ({
    s: `The rectangle is enlarged. The image is $${t}$ cm high.\n\nWork out the length of the image.`,
    a: (w * t) / h,
    k: { units: ['cm'] },
    f: {
      kind: 'shape',
      unit: 'cm',
      parts: [{ shape: 'rectangle', width: w, height: h, fill: 'shaded' }],
      lengths: [{ of: 'AB' }, { of: 'BC' }],
    },
    c: { by_eye: `${w}*${t}/${h} = ${(w * t) / h}` },
    sol: `The scale factor is $${t} \\div ${h} = ${t / h}$.\n\nMultiply the length by it too: $${w} \\times ${t / h} = ${(w * t) / h}$ cm. Adding $${t - h}$ cm to the length does not keep the shape.`,
  }),
);
q(
  '113:13-2-0a',
  1,
  [
    [24, 8, 3],
    [20, 5, 2],
    [18, 6, 5],
    [14, 7, 3],
  ],
  ([x, y, b]) => ({
    s: `$A$ is the point $(0, 0)$ and $C$ is the point $(${x}, ${y})$. The point $B(x, ${b})$ is on the line segment $AC$.\n\nWork out the value of $x$.`,
    a: (x / y) * b,
    k: { form: 'number' },
    sol: `$B$ is $${fr(b, y)}$ of the way up from $A$ to $C$, so it is also $${fr(b, y)}$ of the way across.\n\n$${fr(b, y)} \\times ${x} = ${(x / y) * b}$.`,
  }),
);
q(
  '11:11-2-0b',
  1,
  [
    [5, 'x'],
    [3, 'y'],
    [-2, 'x'],
    [-3, 'y'],
  ],
  ([n, l]) => {
    const o = l === 'x' ? 'y' : 'x';
    return {
      s: 'What is the equation of the line?',
      m: [`$${l} = ${n}$`, `$${o} = ${n}$`, `$y = ${n}x$`, `$x + y = ${n}$`],
      f: {
        kind: 'grid',
        x: { min: -5, max: 6, step: 1 },
        y: { min: -5, max: 5, step: 1 },
        lines: [l === 'x' ? { x: n } : { m: 0, c: n }],
      },
      c: { by_eye: `every point has ${l} = ${n}` },
      reads: true,
      sol: `Every point on the line has the same $${l}$-coordinate, $${n}$, so the equation is $${l} = ${n}$. A ${l === 'x' ? 'vertical' : 'horizontal'} line crosses the $${l}$-axis, not the $${o}$-axis.`,
    };
  },
);
q(
  '114:14-1-0a',
  1,
  [
    [18, 14],
    [24, 8],
    [32, 12],
    [45, 6],
  ],
  ([a, l]) => ({
    s: `The end of a prism has an area of $${a}$ cm². The prism is $${l}$ cm long.\n\nWork out the volume of the prism.`,
    a: a * l,
    k: { units: cu('cm') },
    f: {
      kind: 'solid',
      unit: 'cm',
      solid: {
        form: 'prism',
        section: [
          [1, 0],
          [5, 0],
          [6, 3],
          [3, 5],
          [0, 3],
        ],
        length: 7,
        sides: [],
      },
      show: {},
    },
    c: { by_eye: `${a} * ${l} = ${a * l}` },
    sol: `Volume of a prism $=$ area of the end $\\times$ length, whatever the shape of the end.\n\n$${a} \\times ${l} = ${a * l}$ cm³.`,
  }),
);
