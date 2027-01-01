// Kinds of question that give every slot of every chapter exam four alternatives, so that the four
// attempts of a kid ask different questions (docs/adr/0192). In the exams only, never in a quiz.
import { MONEY, R, frac, gcd } from '../exam-bank/lib.mjs';
import { DEG_UNITS, exterior } from '../quiz-bank/figures.mjs';
import { ex, lesson, mc, num } from '../quiz-bank/template.mjs';

const r = String.raw;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const range = (v) => Math.max(...v) - Math.min(...v);
const point = (x, y) => [`(${x}, ${y})`];
const ratio = (a, b) => [`${a / gcd(a, b)}:${b / gcd(a, b)}`];
const asRatio = { form: 'ratio' };
const CM = { units: ['cm'], unit_asked: true };

// The pictures of the questions about shapes. A length the kid works out has no label, and the
// solid is a sketch, so the picture never gives it away.
const shape = (parts, more = {}) => ({ kind: 'shape', unit: 'cm', parts, ...more });
const circle = (radius, show = false) =>
  shape(
    [{ shape: 'circle', at: [radius, radius], radius }],
    show ? { round: [{ part: 0, show: 'radius' }] } : {},
  );
/** A circle cut into 2 or 4 equal parts, one of them shaded. */
const parts = (n) =>
  shape(
    (n === 2 ? [0, 180] : [0, 90, 180, -90]).map((turn, i) => ({
      shape: n === 2 ? 'semicircle' : 'quarter',
      at: [0, 0],
      radius: 5,
      turn,
      fill: i === 0 ? 'shaded' : 'none',
    })),
  );
const trapezium = (top, base, height) =>
  shape([{ shape: 'trapezium', base, top, height, shift: R((base - top) / 3) }], {
    lengths: [
      { of: 'AB', arrows: true },
      { of: 'CD', arrows: true },
    ],
    parallel: [['AB', 'CD']],
    heights: [{ from: 'D', to: 'AB' }],
  });
const triangle = (base, height) =>
  shape([{ shape: 'triangle', given: { base, height, apex: base / 2 } }], {
    lengths: [{ of: 'AB', arrows: true }],
    heights: [{ from: 'C', to: 'AB' }],
  });
const solid = (body, show = {}) => ({
  kind: 'solid',
  unit: 'cm',
  scale: 'sketch',
  solid: body,
  show,
});
const prism = (base, height, length, show) =>
  solid(
    { form: 'triangular_prism', base: R(base), height, apex: R(base / 2), length: R(length) },
    show,
  );
const cylinder = (radius, height) =>
  solid({ form: 'cylinder', radius: R(radius), height: R(height) });
const pyramidNet = (base, slant) => ({
  kind: 'net',
  unit: 'cm',
  net: { form: 'square_pyramid', base, slant },
  show: {},
});

// Level 8.
lesson('1:1-4-0c', 'exam');
num(
  3,
  [
    [2, 9, 5, 5, 2],
    [3, 8, 5, 2, 3],
    [4, 7, 5, 3, 2],
    [10, 9, 7, 7, 2],
  ],
  (a, m, n, b, k) => [
    r`Work out $${a}^${m} \div ${a}^${n} + ${b}^${k} \times ${b}^0$.`,
    a ** (m - n) + b ** k,
    r`Subtract the indices to divide: $${a}^${m} \div ${a}^${n} = ${a}^${m - n} = ${a ** (m - n)}$.¶$${b}^0 = 1$, so the second part is $${b}^${k} = ${b ** k}$.¶Add the two parts.`,
    {},
  ],
);
lesson('2:2-2-0a', 'exam');
num(
  3,
  [
    [34, 10, 6],
    [51, 6, 9],
    [20, -4, 8],
    [9, -33, 7],
  ],
  (v, u, t) => [
    r`$v = u + at$¶Work out the value of $a$ when $v = ${v}$, $u = ${u}$ and $t = ${t}$.`,
    (v - u) / t,
    r`Put the values into the formula: $${v} = ${u} + ${t}a$.¶${u < 0 ? r`Add $${-u}$ to` : r`Subtract $${u}$ from`} both sides: $${t}a = ${v - u}$.¶Divide both sides by $${t}$.`,
    {},
  ],
);
lesson('2:2-5-0a', 'exam');
num(
  1,
  [
    [4, 7, 7],
    [6, 5, 3],
    [3, 11, 8],
    [9, 4, 2],
  ],
  (a, b, x) => [
    r`$${a}x - ${b} = ${a * x - b}$¶Work out the value of $x$.`,
    x,
    r`Add $${b}$ to both sides: $${a}x = ${a * x}$.¶Divide both sides by $${a}$.`,
    {},
  ],
);
lesson('2:2-6-0b', 'exam');
num(
  2,
  [
    [-3, 5],
    [-7, 2],
    [4, 15],
    [-12, -4],
  ],
  (a, b) => [
    r`How many integers $x$ satisfy $${a} < x \le ${b}$?`,
    b - a,
    r`$${a}$ itself is not allowed, so the smallest integer is $${a + 1}$.¶$${b}$ is allowed, so it is the largest. Count the integers from $${a + 1}$ to $${b}$${a < 0 && b >= 0 ? ', and do not forget $0$' : ''}.`,
    { units: ['integers'] },
  ],
);
lesson('4:4-3-0a', 'exam');
num(
  3,
  [
    [0.4, 3.6, 0.05, 80],
    [0.6, 4.2, 0.02, 150],
    [0.3, 2.4, 0.25, 24],
    [0.08, 0.96, 0.5, 14],
  ],
  (k, p, d, q) => [
    r`$${k}x = ${p}$ and $y \div ${d} = ${q}$.¶Work out the value of $x + y$.`,
    R(p / k + q * d),
    r`Divide to find $x$: $${p} \div ${k} = ${R(p * 100)} \div ${R(k * 100)} = ${R(p / k)}$.¶Multiply to find $y$: $${q} \times ${d} = ${R(q * d)}$.¶Add the two values.`,
    {},
  ],
);
lesson('5:5-2-0a', 'exam');
num(3, [[118], [125], [110], [132]], (e) => [
  r`$ABD$ is a straight line, and $AC = BC$.¶Work out the size of angle $y$.`,
  2 * e - 180,
  r`Angle $ABC$ is next to the angle of $${e}^\circ$ on a straight line: $180 - ${e} = ${180 - e}$ degrees.¶$AC = BC$, so angle $BAC$ is $${180 - e}^\circ$ too.¶The exterior angle is the sum of the angles at $A$ and $C$: $y = ${e} - ${180 - e}$.`,
  { units: DEG_UNITS },
  {
    f: exterior(180 - e, 180 - e, { DBC: true, ACB: 'y' }, ['AC', 'BC']),
    c: { measure: 'angle', of: 'ACB' },
  },
]);
lesson('6:6-1-0b', 'exam');
num(
  2,
  [
    [['height', 'eye colour', 'age', 'favourite sport', 'number of sisters'], 3],
    [['shoe size', 'mass', 'name of school', 'time to run $100$ m', 'number of pets'], 4],
    [['hair colour', 'favourite food', 'length of arm', 'city', 'type of phone'], 1],
    [
      ['marks in a test', 'favourite subject', 'hours of sleep', 'first language', 'kind of bag'],
      2,
    ],
  ],
  (list, n) => [
    r`Hana writes down five things about each student: ${list.join(', ')}.¶How many of the five are quantitative data?`,
    n,
    r`Quantitative data are numbers that you count or measure.¶Words that describe a student are qualitative. Go through the five one by one, and ask: is the answer a number?`,
    {},
  ],
);
lesson('6:6-1-0c', 'exam');
num(
  2,
  [
    [60, 24, 15],
    [50, 18, 21],
    [80, 36, 20],
    [40, 13, 17],
  ],
  (t, a, b) => [
    r`Ziad asks $${t}$ people about pets. In his table, $${a}$ have a cat, $${b}$ have a bird and the others have no pet. Nobody has both.¶What percentage of the people have no pet?`,
    R(((t - a - b) / t) * 100),
    r`No pet: $${t} - ${a} - ${b} = ${t - a - b}$ people.¶Write this over the total and multiply by $100$: $${t - a - b} \div ${t} \times 100$.`,
    { units: ['%'] },
  ],
);
lesson('6:6-2-0a', 'exam');
num(
  2,
  [
    [4800, 5],
    [1250, 8],
    [3600, 2.5],
    [7400, 3],
  ],
  (n, p) => [
    r`The population of a survey is the $${n}$ people of a town. The sample is $${p}\%$ of them.¶How many people are in the sample?`,
    R((n * p) / 100),
    r`The sample is the part of the population that is asked.¶$1\%$ of $${n}$ is $${n / 100}$. Multiply it by $${p}$.`,
    { units: ['people'] },
  ],
);
lesson('12:12-1-0a', 'exam');
ex(
  1,
  [
    [12, 18],
    [35, 14],
    [24, 40],
    [27, 63],
  ],
  (a, b) => [
    r`Write the ratio $${a} : ${b}$ in its simplest form.`,
    ratio(a, b),
    r`Look for the highest number that divides both: it is $${gcd(a, b)}$.¶Divide $${a}$ and $${b}$ by it.`,
    asRatio,
  ],
);
lesson('12:12-1-0b', 'exam');
ex(
  1,
  [
    [40, 'cm', 2, 'm', 200],
    [300, 'g', 1, 'kg', 1000],
    [45, 'minutes', 2, 'hours', 120],
    [250, 'ml', 3, 'litres', 3000],
  ],
  (a, u, b, w, c) => [
    r`Write the ratio $${a}$ ${u} : $${b}$ ${w} in its simplest form.`,
    ratio(a, c),
    r`Use one unit for both: $${b}$ ${w} is $${c}$ ${u}.¶Now the ratio is $${a} : ${c}$. Divide both numbers by $${gcd(a, c)}$.`,
    asRatio,
  ],
);
lesson('12:12-1-0c', 'exam');
ex(
  1,
  [
    [0.4, 1.6],
    [1.5, 0.6],
    [0.7, 2.1],
    [1.2, 2],
  ],
  (a, b) => {
    const [p, q] = [Math.round(a * 10), Math.round(b * 10)];
    return [
      r`Write the ratio $${a} : ${b}$ in its simplest form, with whole numbers.`,
      ratio(p, q),
      r`Multiply both numbers by $10$, so that they are whole: $${p} : ${q}$.¶Divide both by $${gcd(p, q)}$.`,
      asRatio,
    ];
  },
);
lesson('12:12-2-0b', 'exam');
num(
  1,
  [
    [3, 4, 18],
    [5, 2, 35],
    [2, 7, 12],
    [8, 3, 40],
  ],
  (a, b, x) => [
    r`Two sisters always share money in the ratio $${a} : ${b}$. Today the first sister gets $${x}$ pounds.¶How many pounds does the second sister get?`,
    (x / a) * b,
    r`The first sister has $${a}$ equal parts, so one part is $${x} \div ${a} = ${x / a}$ pounds.¶The second sister has $${b}$ of these parts.`,
    { units: MONEY },
  ],
);
lesson('12:12-3-0a', 'exam');
num(
  1,
  [
    [3, 5],
    [7, 2],
    [4, 1],
    [5, 6],
  ],
  (a, b) => {
    const s = frac(b, a + b);
    return [
      r`In a choir the ratio of boys to girls is $${a} : ${b}$.¶What fraction of the choir are girls?`,
      s.a,
      r`There are $${a} + ${b} = ${a + b}$ equal parts altogether.¶The girls are $${b}$ of these parts.`,
      s.k,
    ];
  },
);
lesson('14:14-5-0a', 'exam');
ex(
  3,
  [
    [3, 1],
    [5, -2],
    [-4, 6],
    [-1, -7],
  ],
  (x, y) => [
    r`The point $P(${x}, ${y})$ is rotated $90^\circ$ clockwise about $(0, 0)$. Its image is rotated $180^\circ$ about $(0, 0)$.¶Work out the coordinates of the last image.`,
    point(-y, x),
    r`A turn of $90^\circ$ clockwise about $(0, 0)$ takes $(a, b)$ to $(b, -a)$: $(${y}, ${-x})$.¶A turn of $180^\circ$ changes the sign of both coordinates.¶Do this to $(${y}, ${-x})$. Both turns together are $90^\circ$ anticlockwise.`,
    {},
  ],
);
lesson('15:15-2-0c', 'exam');
num(
  1,
  [
    [5.9, 10.2, 4.1, 6, 10, 4],
    [7.8, 12.1, 5.1, 8, 12, 5],
    [3.1, 8.9, 7.2, 3, 9, 7],
    [10.8, 19.1, 2.9, 11, 19, 3],
  ],
  (a, b, h, x, y, z) => [
    r`The parallel sides of a trapezium are $${a}$ cm and $${b}$ cm long, and they are $${h}$ cm apart.¶Round each length to the nearest whole number. Then work out an estimate of the area, in cm$^2$.`,
    ((x + y) / 2) * z,
    r`The lengths are about $${x}$ cm, $${y}$ cm and $${z}$ cm.¶The area is half of the sum of the parallel sides, times the distance between them: $\frac{1}{2} \times (${x} + ${y}) \times ${z}$.`,
    { units: ['cm^2'] },
    { f: trapezium(a, b, h), c: { by_eye: `(${x} + ${y}) / 2 * ${z}` } },
  ],
);
lesson('15:15-3-0b', 'exam');
num(
  1,
  [
    [156, 12],
    [240, 16],
    [98, 14],
    [175, 12.5],
  ],
  (v, a) => [
    r`A triangular prism has a volume of $${v}$ cm$^3$. The area of its triangular end is $${a}$ cm$^2$.¶Work out the length of the prism, in cm.`,
    v / a,
    r`The area of the end times the length is the volume: $${a} \times$ length $= ${v}$.¶Divide $${v}$ by $${a}$.`,
    CM,
    { f: prism(a / 3, 6, v / a, {}), c: { by_eye: `${v} / ${a}` } },
  ],
);
num(
  3,
  [
    [6, 8, 360],
    [10, 7, 420],
    [9, 4, 198],
    [12, 5, 240],
  ],
  (b, h, v) => [
    r`The end of a prism is a triangle with a base of $${b}$ cm and a perpendicular height of $${h}$ cm. The volume of the prism is $${v}$ cm$^3$.¶Work out the length of the prism, in cm.`,
    v / ((b * h) / 2),
    r`Work out the area of the end first: $\frac{1}{2} \times ${b} \times ${h} = ${(b * h) / 2}$ cm$^2$.¶The area times the length is the volume: $${(b * h) / 2} \times$ length $= ${v}$.¶Divide $${v}$ by $${(b * h) / 2}$.`,
    CM,
    {
      f: prism(b, h, v / ((b * h) / 2), { base: true, height: true }),
      c: { by_eye: `${v} / (${b} * ${h} / 2)` },
    },
  ],
);
lesson('15:15-4-0a', 'exam');
num(
  1,
  [
    [15, 7],
    [20, 6.5],
    [9, 12],
    [24, 5],
  ],
  (l, s) => [
    r`A triangular prism is $${l}$ cm long. One side of its triangle is $${s}$ cm long.¶Work out the area of the rectangular face at this side, in cm$^2$.`,
    R(l * s),
    r`The face is a rectangle. One side is the length of the prism, and the other is the side of the triangle.¶The calculation is $${l} \times ${s}$.`,
    { units: ['cm^2'] },
    { f: prism(s, 6, l, { base: true, length: true }), c: { by_eye: `${l} * ${s}` } },
  ],
);
lesson('15:15-4-0b', 'exam');
num(
  1,
  [
    [10, 9],
    [12, 11],
    [14, 6],
    [13, 12],
  ],
  (b, h) => [
    r`One face of a pyramid is a triangle with a base of $${b}$ cm and a perpendicular height of $${h}$ cm.¶Work out the area of this face, in cm$^2$.`,
    (b * h) / 2,
    r`The area of a triangle is half of its base times its perpendicular height.¶The calculation is $\frac{1}{2} \times ${b} \times ${h}$.`,
    { units: ['cm^2'] },
    { f: triangle(b, h), c: { measure: 'area' } },
  ],
);
lesson('16:16-1-0b', 'exam');
num(
  1,
  [
    [6, 9, 14, 5],
    [11, 8, 7, 12],
    [4, 13, 10, 9],
    [15, 6, 12, 8],
  ],
  (a, b, c, d) => [
    r`The heights of some plants, $h$ cm, are in four classes. There are $${a}$ plants in $0 \le h < 10$, $${b}$ in $10 \le h < 20$, $${c}$ in $20 \le h < 30$ and $${d}$ in $30 \le h < 40$.¶How many plants are $20$ cm tall or taller?`,
    c + d,
    r`A height of exactly $20$ cm belongs to the class $20 \le h < 30$.¶So add the last two classes: $${c} + ${d}$.`,
    { units: ['plants'] },
  ],
);
lesson('16:16-2-0b', 'exam');
num(
  1,
  [
    [18, 24],
    [31, 25],
    [12, 20],
    [9, 16],
  ],
  (a, b) => [
    r`A time series graph joins its points with straight lines. It shows $${a}$ degrees at $10{:}00$ and $${b}$ degrees at $12{:}00$.¶Work out an estimate of the temperature at $11{:}00$, in degrees.`,
    (a + b) / 2,
    r`$11{:}00$ is halfway between the two times, so read the line halfway between the two points.¶The value there is $(${a} + ${b}) \div 2$. It is only an estimate, because nobody measured at $11{:}00$.`,
    { units: ['degrees'] },
  ],
);
lesson('16:16-5-0a', 'exam');
mc(1, [
  [
    'You want to show what part of a class likes each of four sports best. Which chart fits best?',
    ['A pie chart', 'A line graph', 'A scatter graph', 'A stem-and-leaf diagram'],
    r`The question is about parts of one whole.¶A circle cut into sectors shows each part of the whole.`,
  ],
  [
    'You want to compare the numbers of boys and girls in each of five clubs. Which chart fits best?',
    ['A dual bar chart', 'A pie chart', 'A line graph', 'A scatter graph'],
    r`There are two numbers for each club, and you compare them side by side.¶Two bars next to each other for each club show this.`,
  ],
  [
    'You want to see at once which of six ice cream flavours sells most. Which chart fits best?',
    ['A bar chart', 'A line graph', 'A scatter graph', 'A stem-and-leaf diagram'],
    r`There is one number for each flavour, and you look for the largest.¶The tallest bar is easy to find.`,
  ],
  [
    'You want to show the total number of pets in each of four classes, and how many of them are cats and dogs. Which chart fits best?',
    ['A compound bar chart', 'A pie chart', 'A line graph', 'A scatter graph'],
    r`You need the total of each class and its parts in one picture.¶One bar for each class, cut into parts, shows both.`,
  ],
]);
lesson('16:16-6-0a', 'exam');
num(
  3,
  [
    [12, 9, 14, 11, 8],
    [20, 15, 22, 18, 25],
    [7, 5, 9, 3, 6],
    [15, 12, 19, 16, 10],
  ],
  (m, ...v) => [
    r`The mean of five numbers is $${m}$. Four of the numbers are $${v.join(', ')}$.¶Work out the fifth number.`,
    5 * m - sum(v),
    r`The mean times the number of values is the total: $5 \times ${m} = ${5 * m}$.¶The four numbers add up to $${sum(v)}$.¶Subtract this from the total.`,
    {},
  ],
);
lesson('16:16-6-0b', 'exam');
num(
  3,
  [
    [4, 17, 27],
    [5, 10, 22],
    [9, 8, 18],
    [3, 14, 26],
  ],
  (n, m, x) => [
    r`The mean mark of $${n}$ students is $${m}$. Another student comes, with $${x}$ marks.¶Work out the new mean mark.`,
    (n * m + x) / (n + 1),
    r`Go back to the total: $${n} \times ${m} = ${n * m}$ marks.¶With the new student it is $${n * m} + ${x} = ${n * m + x}$ marks for $${n + 1}$ students.¶Divide the new total by $${n + 1}$.`,
    { units: ['marks'] },
  ],
);

// Level 9.
lesson('102:2-5-0a', 'exam');
ex(
  1,
  [
    [7, '', 3, 4],
    [9, 2, 5, 7],
    [11, 4, 6, 10],
    [5, '', 2, 3],
  ],
  (d, a, b, t) => [
    r`Simplify $\dfrac{${a}x}{${d}} + \dfrac{${b}x}{${d}}$.`,
    [`${t}x/${d}`],
    r`The denominators are the same, so add only the numerators.¶$${a}x + ${b}x = ${t}x$, and the denominator stays $${d}$.`,
    { form: 'simplest' },
  ],
);
lesson('103:3-4-0a', 'exam');
num(
  2,
  [
    [6.4, 0.1, 5],
    [120, 10, 4],
    [35, 1, 8],
    [2.5, 0.1, 20],
  ],
  (m, d, n) => [
    r`A rope is $${m}$ m long, correct to the nearest $${d}$ m.¶Work out the lower bound of the total length of $${n}$ of these ropes, in metres.`,
    R((m - d / 2) * n),
    r`One rope can be up to half of $${d}$ m shorter: the lower bound is $${m} - ${R(d / 2)} = ${R(m - d / 2)}$ m.¶Multiply this by $${n}$.`,
    { units: ['m'], unit_asked: true },
  ],
);
lesson('104:4-1-0b', 'exam');
num(
  1,
  [
    [3, 2, 7],
    [4, 5, 8],
    [5, 1, 7],
    [6, 3, 5],
  ],
  (d, a, b) => [
    r`$\dfrac{x}{${d}} + ${a} = ${b}$¶Work out the value of $x$.`,
    (b - a) * d,
    r`Subtract $${a}$ from both sides: $\frac{x}{${d}} = ${b - a}$.¶Multiply both sides by $${d}$.`,
    {},
  ],
);
lesson('104:4-3-0c', 'exam');
num(
  1,
  [
    [2, 4],
    [5, 3],
    [1, 9],
    [3, 8],
  ],
  (a, b) => [
    r`$-1 < x - ${a} \le ${b}$, and $x$ is an integer.¶Work out the largest possible value of $x$.`,
    a + b,
    r`Add $${a}$ to all three parts: $${a - 1} < x \le ${a + b}$.¶The sign on the right allows its number too.`,
    {},
  ],
);
lesson('107:7-1-0a', 'exam');
num(1, [[6], [9], [11], [4]], (a) => [
  r`A circle has a radius of $${a}$ cm. Its area is $k\pi$ cm$^2$.¶Work out the value of $k$.`,
  a * a,
  r`The area of a circle is $\pi r^2$, so $k$ is the square of the radius.¶The calculation is $${a} \times ${a}$.`,
  {},
  { f: circle(a, true), c: { by_eye: `${a}^2` } },
]);
lesson('107:7-1-0b', 'exam');
num(1, [[7], [8], [12], [5]], (a) => [
  r`The area of a circle is $${a * a}\pi$ cm$^2$.¶Work out its radius, in cm.`,
  a,
  r`The area is $\pi r^2$, so $r^2 = ${a * a}$.¶The radius is the positive square root of $${a * a}$.`,
  CM,
  { f: circle(5), c: { by_eye: `sqrt(${a * a})` } },
]);
num(3, [[18], [14], [24], [10]], (c) => [
  r`The circumference of a circle is $${c}\pi$ cm. Its area is $k\pi$ cm$^2$.¶Work out the value of $k$.`,
  (c / 2) ** 2,
  r`The circumference is $\pi d$, so the diameter is $${c}$ cm.¶The radius is half of it, $${c / 2}$ cm.¶The area is $\pi r^2$, so $k$ is $${c / 2} \times ${c / 2}$.`,
  {},
  { f: circle(5), c: { by_eye: `(${c} / 2)^2` } },
]);
lesson('107:7-1-0c', 'exam');
num(
  1,
  [
    [84, 'quarter-circle', 4],
    [90, 'semicircle', 2],
    [124, 'quarter-circle', 4],
    [57, 'semicircle', 2],
  ],
  (a, name, n) => [
    r`The area of a whole circle is $${a}$ cm$^2$.¶Work out the area of a ${name} with the same radius, in cm$^2$.`,
    a / n,
    r`$${n}$ of these parts make the whole circle.¶Divide $${a}$ by $${n}$.`,
    { units: ['cm^2'] },
    { f: parts(n), c: { by_eye: `${a} / ${n}` } },
  ],
);
lesson('107:7-2-0b', 'exam');
num(
  1,
  [
    [50, 18],
    [81, 36],
    [100, 64],
    [36, 11],
  ],
  (a, b) => [
    r`A round plate has an area of $${a}\pi$ cm$^2$. A round hole with an area of $${b}\pi$ cm$^2$ is cut out of it. The area that is left is $k\pi$ cm$^2$.¶Work out the value of $k$.`,
    a - b,
    r`Subtract the area of the hole from the area of the plate. Both are a number of $\pi$, so $\pi$ stays as it is.¶The calculation is $${a} - ${b}$.`,
    {},
  ],
);
lesson('107:7-3-0a', 'exam');
num(1, [[4.2], [0.75], [13], [2.06]], (t) => [
  r`A lorry carries $${t}$ tonnes of sand.¶How many kilograms is this?`,
  R(t * 1000),
  r`A tonne is $1000$ kg.¶Multiply $${t}$ by $1000$.`,
  { units: ['kg', 'kilograms'], unit_asked: true },
]);
lesson('113:13-1-0b', 'exam');
ex(
  2,
  [
    [2, 3, 9, 8],
    [-4, 1, 5, 6],
    [0, -2, 7, 3],
    [-6, -5, -1, 4],
  ],
  (a, b, c, d) => [
    r`On a grid, north is up. $P$ is the point $(${a}, ${b})$ and $Q$ is the point $(${c}, ${d})$. A boat is on a bearing of $090^\circ$ from $P$ and on a bearing of $180^\circ$ from $Q$.¶Work out the coordinates of the boat.`,
    point(c, b),
    r`$090^\circ$ is east, so the boat is level with $P$: its second coordinate is $${b}$.¶$180^\circ$ is south, so the boat is straight below $Q$: its first coordinate is $${c}$.`,
    {},
  ],
);
lesson('114:14-1-0b', 'exam');
num(
  1,
  [
    [40, 320],
    [25, 175],
    [12.5, 150],
    [60, 540],
  ],
  (a, v) => [
    r`A cylinder has a volume of $${v}$ cm$^3$. Its circular end has an area of $${a}$ cm$^2$.¶Work out its height, in cm.`,
    v / a,
    r`The area of the end times the height is the volume: $${a} \times$ height $= ${v}$.¶Divide $${v}$ by $${a}$.`,
    CM,
    { f: cylinder(Math.sqrt(a / Math.PI), v / a), c: { by_eye: `${v} / ${a}` } },
  ],
);
lesson('114:14-2-0a', 'exam');
num(
  2,
  [
    [200, 30, 20],
    [150, 27, 12],
    [310, 50, 21],
    [96, 16, 16],
  ],
  (t, a, c) => [
    r`The total surface area of a closed cylinder is $${t}$ cm$^2$. Each of its circles has an area of $${a}$ cm$^2$ and a circumference of $${c}$ cm.¶Work out the height of the cylinder, in cm.`,
    (t - 2 * a) / c,
    r`Take the two circles away: $${t} - 2 \times ${a} = ${t - 2 * a}$ cm$^2$ is the curved surface.¶The curved surface is the circumference times the height. Divide $${t - 2 * a}$ by $${c}$.`,
    CM,
    { f: cylinder(c / 2 / Math.PI, (t - 2 * a) / c), c: { by_eye: `(${t} - 2 * ${a}) / ${c}` } },
  ],
);
lesson('114:14-2-0c', 'exam');
num(
  1,
  [
    [96, 36],
    [360, 100],
    [145, 25],
    [208, 64],
  ],
  (t, b) => [
    r`A pyramid has a surface area of $${t}$ cm$^2$. Its square base has an area of $${b}$ cm$^2$, and its four triangles are equal.¶Work out the area of one triangle, in cm$^2$.`,
    (t - b) / 4,
    r`The four triangles have $${t} - ${b} = ${t - b}$ cm$^2$ together.¶Divide this by $4$.`,
    { units: ['cm^2'] },
    { f: pyramidNet(Math.sqrt(b), (t - b) / 2 / Math.sqrt(b)), c: { by_eye: `(${t} - ${b}) / 4` } },
  ],
);
lesson('115:15-3-0a', 'exam');
num(
  3,
  [
    [
      [14, 23, 31, 28, 19],
      [22, 9, 35, 27, 16],
    ],
    [
      [41, 38, 52, 47, 60],
      [33, 45, 49, 36, 39],
    ],
    [
      [7, 18, 12, 25, 10],
      [15, 8, 21, 19, 11],
    ],
    [
      [55, 62, 48, 75, 66],
      [50, 58, 44, 61, 53],
    ],
  ],
  (a, b) => [
    r`These are the marks of five students from each of two classes.¶Class A: $${a.join(', ')}$¶Class B: $${b.join(', ')}$¶Work out the difference between the ranges of the two classes.`,
    Math.abs(range(a) - range(b)),
    r`The range is the largest mark minus the smallest.¶Class A: $${Math.max(...a)} - ${Math.min(...a)} = ${range(a)}$. Class B: $${Math.max(...b)} - ${Math.min(...b)} = ${range(b)}$.¶Subtract the smaller range from the larger one.`,
    { units: ['marks'] },
  ],
);
lesson('115:15-4-0a', 'exam');
num(
  2,
  [
    [8, 12, 20],
    [6, 9, 10],
    [14, 8, 28],
    [5, 9, 6],
  ],
  (a, b, c) => [
    r`The masses of some apples, $m$ grams, are in three classes. $${a}$ apples are in $100 \le m < 110$, $${b}$ in $110 \le m < 120$ and $${c}$ in $120 \le m < 130$.¶What percentage of the apples have a mass of less than $120$ g?`,
    R(((a + b) / (a + b + c)) * 100),
    r`The first two classes are below $120$ g: $${a} + ${b} = ${a + b}$ apples.¶There are $${a + b + c}$ apples altogether. Work out $${a + b} \div ${a + b + c} \times 100$.`,
    { units: ['%'] },
  ],
);
