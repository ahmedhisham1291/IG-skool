// Level 8: kinds of question that give every chapter exam the same number of questions and the same
// mix of marks (docs/adr/0188). In the exams only, never in a quiz.
import { MONEY, R, frac } from '../exam-bank/lib.mjs';
import { DEG_UNITS, around, exterior, parallel } from '../quiz-bank/figures.mjs';
import { ex, lesson, mc, num } from '../quiz-bank/template.mjs';

const r = String.raw;
const money = { units: MONEY };
const sum = (list) => list.reduce((a, b) => a + b, 0);
const point = (x, y) => [`(${x}, ${y})`];
const br = (n) => (n < 0 ? `(${n})` : `${n}`);
/** "left" or "right", "up" or "down", for a move. */
const across = (n) => `${Math.abs(n)}$ ${n < 0 ? 'left' : 'right'}`;
const upright = (n) => `${Math.abs(n)}$ ${n < 0 ? 'down' : 'up'}`;
const mixed = ([w, n, d]) => r`${w}\frac{${n}}{${d}}`;
/** The sum of mixed numbers with signs, over the denominator `over`. */
const total = (parts, over) => sum(parts.map(([s, [w, n, d]]) => s * (w * over + (n * over) / d)));

// Chapter 1: integers.
lesson('1:1-2-0c', 'exam');
num(
  3,
  [
    [8, 5, 4, -6, 10],
    [7, 6, 2, -8, 12],
    [9, 4, 6, -5, 2],
    [6, 9, 5, -7, 15],
  ],
  (a, b, c, d, e) => [
    r`Work out $(-${a} \times ${b} + ${c}) \div (${d}) - ${e}$.`,
    (-a * b + c) / d - e,
    r`The bracket comes first, and the multiplication in it before the addition: $-${a * b} + ${c} = ${-a * b + c}$.¶Divide: $${-a * b + c} \div (${d}) = ${(-a * b + c) / d}$. Two negative numbers give a positive answer.¶Then subtract $${e}$.`,
    {},
  ],
);
lesson('1:1-3-0a', 'exam');
num(
  3,
  [
    [14, 5, 5],
    [9, 7, 4],
    [15, 4, 3],
    [11, 6, 2],
  ],
  (a, b, c) => [
    r`Work out $\sqrt{${a * a}} + ${b}^2 - \sqrt[3]{${c ** 3}}$.`,
    a + b * b - c,
    r`Work out the roots and the power first: $\sqrt{${a * a}} = ${a}$, $${b}^2 = ${b * b}$ and $\sqrt[3]{${c ** 3}} = ${c}$.¶Add: $${a} + ${b * b} = ${a + b * b}$.¶Then subtract $${c}$.`,
    {},
  ],
);
lesson('1:1-3-0b', 'exam');
num(
  3,
  [
    [13, -4],
    [9, -5],
    [12, -3],
    [15, -2],
  ],
  (x, y) => [
    r`$x$ is positive and $x^2 = ${x * x}$. Also $y^3 = ${y ** 3}$.¶Work out the value of $x + y$.`,
    x + y,
    r`$x$ is the positive square root of $${x * x}$, which is $${x}$.¶$y$ is the cube root of $${y ** 3}$. The cube of a negative number is negative, so $y = ${y}$.¶Add the two values.`,
    {},
  ],
);

// Chapter 2: expressions, formulae and equations.
lesson('2:2-2-0a', 'exam');
num(
  3,
  [
    [-3, 4, -5],
    [-4, 3, -6],
    [-2, 5, -7],
    [-5, 2, -9],
  ],
  (a, b, c) => [
    r`Work out the value of $2a^2 - bc$ when $a = ${a}$, $b = ${b}$ and $c = ${c}$.`,
    2 * a * a - b * c,
    r`Square $a$ first: $(${a})^2 = ${a * a}$, so $2a^2 = ${2 * a * a}$.¶$bc = ${b} \times (${c}) = ${b * c}$.¶Subtract a negative number: $${2 * a * a} - (${b * c})$.`,
    {},
  ],
);
lesson('2:2-5-0c', 'exam');
num(
  3,
  [
    [6, 62],
    [8, 56],
    [10, 90],
    [5, 65],
  ],
  (a, t) => {
    const x = (t - a) / 4;
    return [
      r`Nour has $x$ marbles. Ziad has $${a}$ marbles more than Nour. Hana has twice as many as Nour. Together they have $${t}$ marbles.¶How many marbles does Hana have?`,
      2 * x,
      r`Write each number with $x$: $x$, $x + ${a}$ and $2x$. Together they are $4x + ${a} = ${t}$.¶Subtract $${a}$ from both sides and divide by $4$: $4x = ${t - a}$ and $x = ${x}$.¶Hana has $2x$ marbles.`,
      { units: ['marbles'] },
    ];
  },
);

// Chapter 3: place value and rounding.
lesson('3:3-1-0a', 'exam');
num(1, [[350], [275], [480], [90]], (n) => [
  r`A tank holds $${n}$ litres of water. A cup takes $0.01$ of the water.¶How many litres are in the cup?`,
  R(n / 100),
  r`Work out $${n} \times 0.01$. Multiplying by $0.01$ is the same as dividing by $100$.`,
  { units: ['litres'] },
]);
lesson('3:3-1-0b', 'exam');
num(1, [[6.3], [0.47], [12], [0.9]], (n) => [
  r`$${n}$ kg of gold is made into coins of $0.01$ kg each.¶How many coins are there?`,
  R(n * 100),
  r`Work out $${n} \div 0.01$. Dividing by $0.01$ is the same as multiplying by $100$.`,
  { units: ['coins'] },
]);
mc(
  1,
  [
    [5.6, 0.01, 100, 10],
    [73, 0.1, 10, 100],
    [0.4, 0.01, 100, 10],
    [2.9, 0.1, 10, 100],
  ],
  (n, d, k, other) => [
    r`Which calculation has the same answer as $${n} \div ${d}$?`,
    [r`$${n} \times ${k}$`, r`$${n} \div ${k}$`, r`$${n} \times ${d}$`, r`$${n} \times ${other}$`],
    r`$${k}$ pieces of $${d}$ fit into $1$.¶So dividing by $${d}$ is the same as multiplying by $${k}$.`,
  ],
);
num(
  3,
  [
    [0.6, 45],
    [0.35, 80],
    [1.2, 250],
    [0.09, 12],
  ],
  (a, b) => [
    r`Work out $${a} \div 0.01 - ${b} \times 0.1$.`,
    R(a * 100 - b / 10),
    r`The division and the multiplication come before the subtraction.¶$${a} \div 0.01 = ${a} \times 100 = ${R(a * 100)}$ and $${b} \times 0.1 = ${b} \div 10 = ${R(b / 10)}$.¶Subtract the second result from the first.`,
    {},
  ],
);
lesson('3:3-2-0a', 'exam');
num(
  1,
  [
    ['0.0502', 3],
    ['40.06', 4],
    ['0.009', 1],
    ['7.020', 4],
  ],
  (n, a) => [
    r`How many significant figures does $${n}$ have?`,
    a,
    r`Begin to count at the first digit that is not zero. Zeros before it do not count.¶Zeros between other digits count, and so do zeros at the end of a decimal.`,
    { units: ['significant figures', 'figures'] },
  ],
);
num(
  1,
  [
    [5964000, 6000000],
    [27800, 30000],
    [4390, 4000],
    [86500, 90000],
  ],
  (n, a) => [
    r`Write $${n}$ correct to $1$ significant figure.`,
    a,
    r`Keep the first digit, and look at the digit after it: $5$ or more rounds up.¶Fill the other places with zeros, so that the number keeps its size.`,
    {},
  ],
);
num(
  3,
  [
    [4.96, 0.0386, 5, 0.04],
    [5.87, 0.0314, 6, 0.03],
    [3.12, 0.0189, 3, 0.02],
    [8.14, 0.0408, 8, 0.04],
  ],
  (x, y, a, b) => [
    r`$x = ${x}$ and $y = ${y}$.¶Round each number to $1$ significant figure. Then work out an estimate of $x^2 \div y$.`,
    R((a * a) / b),
    r`$x$ is about $${a}$ and $y$ is about $${b}$.¶$${a}^2 = ${a * a}$.¶Divide $${a * a}$ by $${b}$. This is the same as dividing $${a * a * 100}$ by $${R(b * 100)}$.`,
    {},
  ],
);

// Chapter 4: decimals.
lesson('4:4-2-0a', 'exam');
num(
  3,
  [
    [2.4, 3.5, 1.5, 6.2, 20],
    [1.2, 8.5, 0.8, 12.5, 50],
    [3.2, 4.5, 2.5, 6.4, 50],
    [0.6, 15.5, 1.4, 7.5, 20],
  ],
  (a, p, b, q, t) => [
    r`Salma buys $${a}$ kg of carrots at $${p}$ pounds a kilogram and $${b}$ kg of apples at $${q}$ pounds a kilogram. She pays with $${t}$ pounds.¶How many pounds does she get back?`,
    R(t - a * p - b * q),
    r`Carrots: $${a} \times ${p} = ${R(a * p)}$ pounds. Apples: $${b} \times ${q} = ${R(b * q)}$ pounds.¶Together: $${R(a * p)} + ${R(b * q)} = ${R(a * p + b * q)}$ pounds.¶Subtract this from $${t}$.`,
    money,
  ],
);
lesson('4:4-3-0a', 'exam');
num(
  3,
  [
    [4.2, 0.35, 6.5],
    [3.6, 0.45, 12.5],
    [5.4, 0.6, 7.5],
    [2.8, 0.4, 15.5],
  ],
  (m, b, p) => [
    r`A shop puts $${m}$ kg of nuts into bags of $${b}$ kg. It sells each bag for $${p}$ pounds.¶How many pounds does it get for all the bags?`,
    R((m / b) * p),
    r`Work out the number of bags: $${m} \div ${b} = ${R(m * 100)} \div ${R(b * 100)} = ${R(m / b)}$.¶Multiply $${R(m / b)}$ by the price of one bag, $${p}$ pounds.`,
    money,
  ],
);
lesson('4:4-4-0a', 'exam');
num(
  3,
  [
    [3.6, 6.4, 0.25, 0.5],
    [7.2, 2.8, 0.36, 0.9],
    [1.7, 8.3, 0.42, 0.7],
    [45, 55, 0.06, 0.8],
  ],
  (a, b, k, d) => [
    r`Work out $(${a} \times ${k} + ${b} \times ${k}) \div ${d}$.`,
    R(((a + b) * k) / d),
    r`Both products have the factor $${k}$, so add first: $${a} + ${b} = ${R(a + b)}$.¶$${R(a + b)} \times ${k} = ${R((a + b) * k)}$.¶Divide $${R((a + b) * k)}$ by $${d}$.`,
    {},
  ],
);

// Chapter 5: angles and constructions.
const angleUnits = { units: DEG_UNITS };
lesson('5:5-1-0a', 'exam');
num(
  3,
  [
    [1, 2, 120],
    [2, 3, 110],
    [1, 3, 140],
    [2, 1, 150],
  ],
  (a, b, c) => {
    const x = (360 - c) / (a + b);
    const big = Math.max(a, b);
    const label = (n) => `${n === 1 ? '' : n}x`;
    return [
      r`Three angles meet at a point: $${label(a)}$, $${label(b)}$ and $${c}^\circ$.¶Work out the size of the angle $${label(big)}$, in degrees.`,
      big * x,
      r`The angles round a point add up to $360^\circ$, so $${label(a)} + ${label(b)} = 360 - ${c} = ${360 - c}$.¶$${a + b}x = ${360 - c}$, so $x = ${x}$.¶Put this value into $${label(big)}$.`,
      angleUnits,
      {
        f: around([a * x, label(a)], [b * x, label(b)], c),
        c: { by_eye: `${a}x + ${b}x + ${c} = 360` },
      },
    ];
  },
);
lesson('5:5-1-0b', 'exam');
num(
  3,
  [
    [2, 3, 10],
    [3, 4, 5],
    [2, 5, 12],
    [4, 3, 19],
  ],
  (m, n, k) => {
    const x = (180 - k) / (m + n);
    return [
      r`The lines with arrows are parallel. The marked angles are $${m}x$ degrees and $${n}x + ${k}$ degrees.¶Work out the value of $x$.`,
      x,
      r`The angle $${m}x$ is next to an angle on a straight line that corresponds to the angle $${n}x + ${k}$. So the two marked angles add up to $180^\circ$.¶$${m}x + ${n}x + ${k} = 180$, so $${m + n}x = ${180 - k}$.¶Divide by $${m + n}$.`,
      angleUnits,
      {
        f: parallel(n * x + k, [
          [1, 'below_right', `${m}x`],
          [2, 'above_right', `${n}x + ${k}`],
        ]),
        c: { by_eye: `${m}x + ${n}x + ${k} = 180` },
      },
    ];
  },
);
lesson('5:5-2-0a', 'exam');
num(
  3,
  [
    [5, 2, 63],
    [6, 2, 84],
    [7, 3, 60],
    [4, 1, 75],
  ],
  (m, n, a) => {
    const x = a / (m - n);
    const label = (k) => `${k === 1 ? '' : k}x`;
    return [
      r`$ABD$ is a straight line. Angle $DBC$ is $${m}x$ degrees, angle $ACB$ is $${label(n)}$ degrees and angle $BAC$ is $${a}^\circ$.¶Work out the size of angle $DBC$.`,
      m * x,
      r`The exterior angle is the sum of the two interior angles at the other corners: $${m}x = ${label(n)} + ${a}$.¶Subtract $${label(n)}$ from both sides: $${m - n === 1 ? '' : m - n}x = ${a}$, so $x = ${x}$.¶Angle $DBC$ is $${m} \times ${x}$ degrees.`,
      angleUnits,
      {
        f: exterior(a, 180 - m * x, { BAC: true, DBC: `${m}x`, ACB: label(n) }),
        c: { by_eye: `${m}x = ${n}x + ${a}` },
      },
    ];
  },
);

// Chapter 6: collecting data.
lesson('6:6-1-0a', 'exam');
num(
  3,
  [
    [24, 2, 30, 2],
    [36, 1, 20, 3],
    [48, 3, 45, 5],
    [30, 2, 12, 3],
  ],
  (n, m, s, g) => [
    r`Yara plans to time $${n}$ students. Each run takes $${m}$ minutes, and writing down each result takes $${s}$ seconds. She has $${g}$ teams that measure at the same time.¶How many minutes does she need?`,
    R((n * (m + s / 60)) / g),
    r`One student takes $${m}$ minutes and $${s}$ seconds, which is $${m * 60 + s}$ seconds.¶Each team measures $${n} \div ${g} = ${R(n / g)}$ students: $${R(n / g)} \times ${m * 60 + s} = ${R((n / g) * (m * 60 + s))}$ seconds.¶Divide by $60$ to change seconds into minutes.`,
    { units: ['minutes', 'min'], unit_asked: true },
  ],
);
lesson('6:6-1-0c', 'exam');
num(
  3,
  [
    [80, 26, 30],
    [90, 35, 25],
    [100, 40, 18],
    [75, 20, 28],
  ],
  (t, w, b) => [
    r`A data sheet shows how $${t}$ students come to school. $${w}$ walk, $${b}$ take the bus, and the others come by car. Twice as many girls as boys come by car.¶How many girls come by car?`,
    ((t - w - b) * 2) / 3,
    r`By car: $${t} - ${w} - ${b} = ${t - w - b}$ students.¶For each boy there are $2$ girls, so the students by car make $3$ equal parts of $${t - w - b} \div 3 = ${(t - w - b) / 3}$.¶The girls are $2$ of these parts.`,
    { units: ['girls'] },
  ],
);
lesson('6:6-2-0b', 'exam');
num(
  3,
  [
    [900, 60, 18],
    [1200, 80, 25],
    [640, 40, 14],
    [1500, 50, 21],
  ],
  (n, s, k) => [
    r`There are $${n}$ students in a school. Hady asks $${s}$ of them, chosen at random. $${k}$ of them have a pet.¶Work out an estimate of the number of students in the whole school who have a pet.`,
    (n / s) * k,
    r`The sample was chosen at random, so it should be like the whole school.¶The school is $${n} \div ${s} = ${n / s}$ times as large as the sample.¶Multiply the number in the sample by $${n / s}$.`,
    { units: ['students'] },
  ],
);
lesson('6:6-2-0e', 'exam');
num(
  3,
  [
    [24, 40, 45, 60],
    [18, 50, 27, 60],
    [34, 40, 39, 60],
    [21, 30, 26, 50],
  ],
  (a, m, b, n) => {
    const [p, q] = [(a / m) * 100, (b / n) * 100];
    return [
      r`Two samples test the same conjecture. In the first, $${a}$ of $${m}$ people agree. In the second, $${b}$ of $${n}$ people agree.¶Work out the difference between the two percentages.`,
      R(Math.abs(p - q)),
      r`The samples have different sizes, so compare percentages and not the numbers of people.¶First sample: $${a} \div ${m} \times 100 = ${R(p)}$. Second sample: $${b} \div ${n} \times 100 = ${R(q)}$.¶Subtract the smaller percentage from the larger one.`,
      { units: ['%'] },
    ];
  },
);

// Chapter 7: fractions.
lesson('7:7-3-0a', 'exam');
num(
  3,
  [
    [[5, 1, 2], [1, 3, 4], [2, 1, 3], 12],
    [[6, 1, 4], [2, 1, 2], [1, 2, 3], 12],
    [[7, 2, 3], [3, 1, 2], [1, 5, 6], 6],
    [[8, 1, 6], [2, 3, 4], [3, 1, 2], 12],
  ],
  (a, b, c, over) => {
    const s = frac(
      total(
        [
          [1, a],
          [-1, b],
          [-1, c],
        ],
        over,
      ),
      over,
      'mixed_number',
    );
    const cut = frac(
      total(
        [
          [1, b],
          [1, c],
        ],
        over,
      ),
      over,
      'mixed_number',
    );
    return [
      r`A plank is $${mixed(a)}$ m long. Ali cuts off a piece of $${mixed(b)}$ m and a piece of $${mixed(c)}$ m.¶Work out the length of what is left, in metres. Give your answer as a mixed number.`,
      s.a,
      r`Add the two pieces first. Use the same denominator: $${mixed(b)} + ${mixed(c)} = ${cut.text}$.¶Then subtract $${cut.text}$ from $${mixed(a)}$. Write both with the same denominator, and take $1$ from the whole number if the fraction is too small.`,
      { ...s.k, units: ['m'] },
    ];
  },
);
lesson('7:7-5-0a', 'exam');
num(
  3,
  [
    [12, 2, 3, 4, [2, 1, 2]],
    [15, 3, 4, 6, [1, 1, 2]],
    [14, 7, 8, 3, [3, 1, 3]],
    [10, 5, 6, 4, [1, 1, 4]],
  ],
  (a, n, d, k, m) => {
    const [p, q] = [(a * d) / n, R((k * (m[0] * m[2] + m[1])) / m[2])];
    return [
      r`Work out $${a} \div \frac{${n}}{${d}} - ${k} \times ${mixed(m)}$.`,
      p - q,
      r`Division and multiplication come first. To divide by $\frac{${n}}{${d}}$, multiply by $\frac{${d}}{${n}}$: $${a} \times \frac{${d}}{${n}} = ${p}$.¶$${k} \times ${mixed(m)} = ${q}$: multiply the whole number and the fraction, then add.¶Subtract $${q}$ from $${p}$.`,
      {},
    ];
  },
);

// Chapter 9: sequences and functions.
lesson('9:9-1-0b', 'exam');
num(
  3,
  [
    [3, 2, 1],
    [2, 3, -1],
    [4, 2, -3],
    [1, 3, 2],
  ],
  (a, m, c) => {
    const t = [a];
    while (t.length < 4) t.push(t.at(-1) * m + c);
    return [
      r`The first term of a sequence is $${a}$. The rule from term to term is "multiply by $${m}$, then ${c < 0 ? 'subtract' : 'add'} $${Math.abs(c)}$".¶Work out the sum of the first four terms.`,
      sum(t),
      r`Use the rule on each term to get the next one.¶The first four terms are $${t.join(r`, \; `)}$.¶Add all four, and the first term too.`,
      {},
    ];
  },
);
lesson('9:9-3-0b', 'exam');
num(
  3,
  [
    [5, 2],
    [4, 3],
    [6, -1],
    [3, 8],
  ],
  (d, c) => [
    r`In a linear sequence the $3$rd term is $${3 * d + c}$ and the $7$th term is $${7 * d + c}$.¶Work out the $20$th term.`,
    20 * d + c,
    r`From the $3$rd term to the $7$th there are $4$ equal steps: $${7 * d + c} - ${3 * d + c} = ${4 * d}$, so each step is $${d}$.¶From the $7$th term to the $20$th there are $13$ steps: $13 \times ${d} = ${13 * d}$.¶Add $${13 * d}$ to the $7$th term.`,
    {},
  ],
);

// Chapter 10: percentages.
lesson('10:10-1-0a', 'exam');
num(
  1,
  [
    [15, 80],
    [35, 60],
    [12, 50],
    [65, 40],
  ],
  (p, n) => [
    r`Work out $${p}\%$ of $${n}$.`,
    R((p * n) / 100),
    r`$1\%$ of $${n}$ is $${n} \div 100 = ${n / 100}$.¶Multiply it by $${p}$.`,
    {},
  ],
);
num(
  1,
  [
    [40, 10],
    [60, 5],
    [200, 3],
    [90, 20],
  ],
  (n, p) => [
    r`Increase $${n}$ by $${p}\%$.`,
    R(n * (1 + p / 100)),
    r`$${p}\%$ of $${n}$ is $${R((n * p) / 100)}$.¶Add it to $${n}$.`,
    {},
  ],
);
num(
  3,
  [
    [4000, 5, 10],
    [2000, 10, 20],
    [5000, 4, 5],
    [8000, 25, 30],
  ],
  (n, u, d) => {
    const up = R(n * (1 + u / 100));
    return [
      r`A town has $${n}$ people. In one year the number goes up by $${u}\%$, and in the next year it goes down by $${d}\%$.¶How many people fewer than at the start are there now?`,
      R(n - up * (1 - d / 100)),
      r`After the first year: $${n} + ${R((n * u) / 100)} = ${up}$ people.¶The second change is $${d}\%$ of $${up}$, which is $${R((up * d) / 100)}$. So there are $${R(up * (1 - d / 100))}$ people now.¶Subtract this from $${n}$.`,
      { units: ['people'], comparatives: ['fewer'] },
    ];
  },
);
lesson('10:10-1-0b', 'exam');
num(
  1,
  [
    [12, 48],
    [9, 60],
    [14, 40],
    [27, 50],
  ],
  (a, b) => [
    r`Write $${a}$ as a percentage of $${b}$.`,
    R((a / b) * 100),
    r`Write the part over the whole: $\frac{${a}}{${b}}$.¶Work out $${a} \div ${b} \times 100$.`,
    { units: ['%'] },
  ],
);
num(
  1,
  [
    [50, 6],
    [20, 3],
    [200, 18],
    [80, 20],
  ],
  (n, u) => [
    r`The price of a book was $${n}$ pounds. It goes up by $${u}$ pounds.¶Work out the percentage increase.`,
    R((u / n) * 100),
    r`Compare the change with the first price: $\frac{${u}}{${n}}$.¶Work out $${u} \div ${n} \times 100$.`,
    { units: ['%'] },
  ],
);
lesson('10:10-2-0a', 'exam');
num(1, [[18], [7], [45], [2.5]], (p) => [
  r`To decrease an amount by $${p}\%$ you multiply it by a decimal. Which decimal?`,
  R(1 - p / 100),
  r`After the decrease there is $100\% - ${p}\% = ${100 - p}\%$ of the amount.¶Write this percentage as a decimal: divide it by $100$.`,
  {},
]);
num(1, [[1.35], [1.08], [1.6], [1.125]], (k) => [
  r`A price is multiplied by $${k}$.¶Work out the percentage increase.`,
  R((k - 1) * 100),
  r`The $1$ is the old price, or $100\%$.¶What is above $1$ is the increase. Multiply $${R(k - 1)}$ by $100$.`,
  { units: ['%'] },
]);
num(1, [[0.7], [0.88], [0.95], [0.25]], (k) => [
  r`A price is multiplied by $${k}$.¶Work out the percentage decrease.`,
  R((1 - k) * 100),
  r`The $1$ is the old price, or $100\%$.¶What is missing to $1$ is the decrease: $1 - ${k} = ${R(1 - k)}$. Multiply it by $100$.`,
  { units: ['%'] },
]);
mc(
  1,
  [
    [64, 9],
    [250, 4],
    [90, 7],
    [35, 2],
  ],
  (n, p) => [
    r`Which calculation decreases $${n}$ by $${p}\%$?`,
    [
      r`$${n} \times ${R(1 - p / 100)}$`,
      r`$${n} \times ${p / 100}$`,
      r`$${n} \times ${1 + p / 100}$`,
      r`$${n} \times ${R(1 - p / 10)}$`,
    ],
    r`$100\% - ${p}\% = ${100 - p}\%$ of the amount is left.¶As a decimal this is $${R(1 - p / 100)}$.`,
  ],
);

// Chapter 11: graphs.
const mxc = (m, c) => `y = ${m}x ${c < 0 ? '-' : '+'} ${Math.abs(c)}`;
lesson('11:11-2-0a', 'exam');
num(
  3,
  [
    [3, -2, 4, 7],
    [2, 5, 6, 3],
    [4, -3, 5, 2],
    [-2, 12, 3, 5],
  ],
  (m, c, x, z) => {
    const [p, y] = [m * x + c, m * z + c];
    return [
      r`The line $${mxc(m, c)}$ goes through the points $(${x}, p)$ and $(q, ${y})$.¶Work out the value of $p + q$.`,
      p + z,
      r`For the first point put $x = ${x}$ into the equation: $p = ${m} \times ${x} ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${p}$.¶For the second point $y = ${y}$, so $${m}q ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${y}$. Solve it: $q = ${z}$.¶Add $p$ and $q$.`,
      {},
    ];
  },
);
lesson('11:11-2-0b', 'exam');
num(
  3,
  [
    [2, 7, -1, 3],
    [-3, 5, 1, 4],
    [-2, 4, -3, 2],
    [1, 10, -2, 2],
  ],
  (a, b, c, d) => [
    r`The lines $x = ${a}$, $x = ${b}$, $y = ${c}$ and $y = ${d}$ are the sides of a rectangle on a grid of centimetre squares.¶Work out its area, in cm$^2$.`,
    (b - a) * (d - c),
    r`$x = ${a}$ and $x = ${b}$ are vertical lines. The distance between them is $${b} - ${br(a)} = ${b - a}$ cm.¶$y = ${c}$ and $y = ${d}$ are horizontal lines. The distance between them is $${d} - ${br(c)} = ${d - c}$ cm.¶Multiply the two lengths.`,
    { units: ['cm^2'] },
  ],
);
lesson('11:11-2-0c', 'exam');
num(
  3,
  [
    [15, 4, 12],
    [20, 6, 8],
    [10, 3, 12],
    [25, 5, 9],
  ],
  (c, m, x) => [
    r`A taxi costs $y = ${m}x + ${c}$ pounds for a trip of $x$ km. Karim pays $${m * x + c}$ pounds.¶How many pounds does a trip cost that is twice as long?`,
    2 * m * x + c,
    r`Work out the length of his trip: $${m}x + ${c} = ${m * x + c}$, so $${m}x = ${m * x}$ and $x = ${x}$ km.¶A trip twice as long is $${2 * x}$ km.¶Put $x = ${2 * x}$ into the equation. The $${c}$ pounds are paid only once, so the cost is not doubled.`,
    money,
  ],
);
lesson('11:11-3-0b', 'exam');
num(
  3,
  [
    [4, -3, 7],
    [3, 5, 6],
    [5, -8, 4],
    [2, 9, 11],
  ],
  (m, c, k) => [
    r`A line has the gradient $${m}$ and crosses the $y$-axis at $(0, ${c})$. The point $(k, ${m * k + c})$ is on the line.¶Work out the value of $k$.`,
    k,
    r`The equation of the line is $${mxc(m, c)}$.¶Put in the point: $${m}k ${c < 0 ? '-' : '+'} ${Math.abs(c)} = ${m * k + c}$, so $${m}k = ${m * k}$.¶Divide by $${m}$.`,
    {},
  ],
);

// Chapter 12: ratio and proportion.
lesson('12:12-1-0b', 'exam');
num(
  3,
  [
    [250, 1.5, 4.2],
    [200, 1, 3],
    [300, 1.2, 4],
    [400, 2.8, 3.2],
  ],
  (o, w, t) => {
    const k = R((w * 1000) / o);
    const ml = t * 1000;
    return [
      r`A drink is made from $${o}$ ml of juice and $${w}$ litres of water. Farida makes $${t}$ litres of the same drink.¶How many millilitres of juice does she need?`,
      R(ml / (k + 1)),
      r`Use one unit: $${w}$ litres is $${w * 1000}$ ml, so juice : water is $${o} : ${w * 1000} = 1 : ${k}$.¶The drink has $1 + ${k} = ${k + 1}$ equal parts. $${t}$ litres is $${ml}$ ml.¶The juice is one part: divide $${ml}$ by $${k + 1}$.`,
      { units: ['ml'], unit_asked: true },
    ];
  },
);
lesson('12:12-2-0a', 'exam');
num(
  3,
  [
    [240, 3, 5, 3],
    [280, 3, 4, 4],
    [350, 2, 5, 5],
    [180, 4, 5, 2],
  ],
  (t, a, b, k) => {
    const share = (t / (a + b)) * b;
    return [
      r`Omar and Mona share $${t}$ pounds in the ratio $${a} : ${b}$. Mona gives $\frac{1}{${k}}$ of her share to her brother.¶How many pounds does Mona have left?`,
      share - share / k,
      r`There are $${a} + ${b} = ${a + b}$ equal parts of $${t} \div ${a + b} = ${t / (a + b)}$ pounds. Mona gets $${b}$ of them: $${share}$ pounds.¶She gives away $${share} \div ${k} = ${share / k}$ pounds.¶Subtract this from her share.`,
      money,
    ];
  },
);
lesson('12:12-3-0a', 'exam');
num(
  3,
  [
    [6, 450, 10, 24],
    [4, 300, 14, 20],
    [5, 200, 12, 50],
    [8, 600, 6, 30],
  ],
  (n, g, m, p) => [
    r`A recipe for $${n}$ people needs $${g}$ g of rice. Rice costs $${p}$ pounds a kilogram.¶How many pounds does the rice for $${m}$ people cost?`,
    R((((g / n) * m) / 1000) * p),
    r`One person needs $${g} \div ${n} = ${g / n}$ g, so $${m}$ people need $${(g / n) * m}$ g.¶This is $${((g / n) * m) / 1000}$ kg.¶Multiply it by $${p}$ pounds.`,
    money,
  ],
);

// Chapter 13: probability.
const part = { form: 'fraction' };
lesson('13:13-1-0a', 'exam');
num(
  3,
  [
    [0.35, 0.2],
    [0.1, 0.6],
    [0.25, 0.15],
    [0.5, 0.35],
  ],
  (a, b) => {
    const left = R(1 - a - b);
    return [
      r`A spinner shows red, blue, green or yellow. The probability of red is $${a}$ and of blue is $${b}$. Green is twice as likely as yellow.¶Work out the probability of green.`,
      R((left * 2) / 3),
      r`All four probabilities add up to $1$, so green and yellow together have $1 - ${a} - ${b} = ${left}$.¶Green is two parts and yellow is one part. One part is $${left} \div 3 = ${R(left / 3)}$.¶Green has two of these parts.`,
      {},
    ];
  },
);
lesson('13:13-1-0b', 'exam');
num(
  3,
  [
    [5, 7, 8, 4],
    [3, 5, 7, 5],
    [2, 7, 6, 5],
    [4, 9, 5, 2],
  ],
  (a, b, c, d) => {
    const s = frac(a + d, a + b + c + d);
    return [
      r`A bag has $${a}$ red, $${b}$ blue and $${c}$ green balls. Dina puts $${d}$ more red balls into the bag. Then she takes one ball at random.¶Work out the probability that it is red. Give your answer as a fraction in its simplest form.`,
      s.a,
      r`Now there are $${a} + ${d} = ${a + d}$ red balls.¶The number of all the balls goes up too: $${a} + ${b} + ${c} + ${d} = ${a + b + c + d}$.¶The probability is $\frac{${a + d}}{${a + b + c + d}}$. Simplify it.`,
      { ...s.k, ...part },
    ];
  },
);
lesson('13:13-1-0c', 'exam');
num(
  3,
  [
    [9, 4],
    [7, 6],
    [10, 3],
    [6, 5],
  ],
  (t, w) => {
    const s = frac(w, 36);
    return [
      r`Two fair dice with the numbers $1$ to $6$ are rolled, and the two numbers are added.¶Work out the probability that the total is $${t}$. Give your answer as a fraction in its simplest form.`,
      s.a,
      r`List the results in a table: there are $6 \times 6 = 36$ equally likely pairs.¶$${w}$ of the pairs have the total $${t}$. Count a pair such as $(${t - 6 > 0 ? t - 6 : 1}, ${t - 6 > 0 ? 6 : t - 1})$ and its opposite order as two.¶Write $${w}$ over $36$${36 % w === 0 ? ', and simplify' : ''}.`,
      { ...s.k, ...part },
    ];
  },
);
lesson('13:13-2-0a', 'exam');
num(
  3,
  [
    [50, 18, 150, 42],
    [40, 11, 60, 24],
    [80, 30, 120, 50],
    [30, 9, 70, 36],
  ],
  (m, a, n, b) => [
    r`A spinner is spun $${m}$ times and lands on red $${a}$ times. Then it is spun $${n}$ times more and lands on red $${b}$ times.¶Work out the relative frequency of red for all the spins. Give your answer as a decimal.`,
    R((a + b) / (m + n)),
    r`Put the two experiments together: $${a} + ${b} = ${a + b}$ times red.¶There were $${m} + ${n} = ${m + n}$ spins.¶Divide $${a + b}$ by $${m + n}$. The mean of the two separate results is not right, because the experiments have different sizes.`,
    { form: 'decimal' },
  ],
);

// Chapter 14: position and transformation.
lesson('14:14-1-0b', 'exam');
num(3, [[65], [40], [20], [80]], (a) => [
  r`A ship sails on a bearing of $0${a}^\circ$. Then it turns $90^\circ$ clockwise and sails to an island. Later it sails straight back from the island.¶Work out the bearing of the way back from the island, in degrees.`,
  a + 270,
  r`After the turn the bearing is $${a} + 90 = ${a + 90}$ degrees.¶The way back points in the opposite direction, which is a half turn more.¶Add $180$ to $${a + 90}$.`,
  { kind: 'bearing' },
]);
lesson('14:14-2-0a', 'exam');
ex(
  3,
  [
    [-2, 5, 4, 1],
    [3, -4, -1, 2],
    [-5, -3, 1, 4],
    [7, 2, 2, -3],
  ],
  (a, b, m, n) => [
    r`$M(${m}, ${n})$ is the midpoint of the line segment $AB$. $A$ is the point $(${a}, ${b})$.¶Work out the coordinates of $B$.`,
    point(2 * m - a, 2 * n - b),
    r`The step from $A$ to $M$ is the same as the step from $M$ to $B$.¶From $A$ to $M$, $x$ changes by $${m} - ${br(a)} = ${m - a}$ and $y$ changes by $${n} - ${br(b)} = ${n - b}$.¶Make the same changes once more, from $M$.`,
    {},
  ],
);
lesson('14:14-3-0a', 'exam');
ex(
  3,
  [
    [3, -2, -5, 4, 2, -7],
    [-4, 1, 7, -3, -2, 6],
    [0, 5, -3, -8, 6, 2],
    [2, -6, 4, 9, -9, -1],
  ],
  (x, y, a, b, c, d) => [
    r`The point $P(${x}, ${y})$ moves $${across(a)} and $${upright(b)}. Then it moves $${across(c)} and $${upright(d)}.¶Work out the coordinates of its last position.`,
    point(x + a + c, y + b + d),
    r`Left and right change the first coordinate, up and down the second.¶After the first move the point is at $(${x + a}, ${y + b})$.¶Make the second move from there.`,
    {},
  ],
);
lesson('14:14-4-0a', 'exam');
ex(
  3,
  [
    [2, 5, 6, 1],
    [-1, 4, 3, 7],
    [8, -2, 5, 1],
    [3, 6, -1, 2],
  ],
  (x, y, a, b) => [
    r`The point $P(${x}, ${y})$ is reflected in the line $x = ${a}$. Its image is reflected in the line $y = ${b}$.¶Work out the coordinates of the last image.`,
    point(2 * a - x, 2 * b - y),
    r`$x = ${a}$ is a vertical line, so only the first coordinate changes. $P$ is $${Math.abs(a - x)}$ from the line, and the image is $${Math.abs(a - x)}$ on the other side: $(${2 * a - x}, ${y})$.¶$y = ${b}$ is a horizontal line, so only the second coordinate changes. The distance to this line is $${Math.abs(b - y)}$.¶Go the same distance to the other side.`,
    {},
  ],
);

// Chapter 15: distance, area and volume.
lesson('15:15-1-0a', 'exam');
num(1, [[35], [20], [45], [15]], (m) => [
  r`$5$ miles is about $8$ km.¶Work out how many kilometres $${m}$ miles is.`,
  (m / 5) * 8,
  r`$${m} \div 5 = ${m / 5}$, so there are $${m / 5}$ groups of $5$ miles.¶Each group is $8$ km.`,
  { units: ['km'], unit_asked: true },
]);
lesson('15:15-2-0a', 'exam');
num(
  1,
  [
    [9, 6],
    [12, 4.5],
    [7, 11],
    [15, 3.2],
  ],
  (b, h) => [
    r`A parallelogram has a base of $${b}$ cm and a perpendicular height of $${h}$ cm.¶Work out its area, in cm$^2$.`,
    R(b * h),
    r`The area of a parallelogram is the base times the perpendicular height, as for a rectangle.¶The calculation is $${b} \times ${h}$.`,
    { units: ['cm^2'] },
    {
      f: {
        kind: 'shape',
        unit: 'cm',
        parts: [
          {
            shape: 'parallelogram',
            base: b,
            height: h,
            shift: R(Math.min(b * 0.28, h * 0.5)),
            fill: 'shaded',
          },
        ],
        lengths: [{ of: 'AB' }],
        heights: [{ from: 'D', to: 'AB' }],
      },
      c: { measure: 'area' },
    },
  ],
);
lesson('15:15-3-0a', 'exam');
num(
  1,
  [
    [14, 9],
    [25, 6],
    [7.5, 8],
    [32, 5],
  ],
  (a, l) => [
    r`The cross-section of a prism is a triangle with an area of $${a}$ cm$^2$. The prism is $${l}$ cm long.¶Work out its volume, in cm$^3$.`,
    R(a * l),
    r`The volume of a prism is the area of the cross-section times the length.¶The area is given, so do not halve it again. The calculation is $${a} \times ${l}$.`,
    { units: ['cm^3'] },
    {
      f: {
        kind: 'solid',
        unit: 'cm',
        // A triangle of this area, 4 wide for 3 high; its sides are not in the question.
        solid: {
          form: 'triangular_prism',
          base: R(Math.sqrt((a * 8) / 3)),
          height: R(Math.sqrt((a * 3) / 2)),
          apex: R(Math.sqrt((a * 2) / 3)),
          length: l,
        },
        show: { length: true },
        shade: 'section',
      },
      c: { by_eye: `${a} * ${l} = ${R(a * l)}` },
    },
  ],
);
