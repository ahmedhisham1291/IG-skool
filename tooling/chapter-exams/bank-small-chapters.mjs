// Templates for the chapter exams that the question bank cannot fill alone (docs/adr/0188): a small
// chapter has too few kinds of question for 40 marks. Written as the quizzes' own templates are
// (tooling/quiz-bank/template.mjs); their questions are in the exam only, never in a quiz.
import { MONEY, R, frac, gcd } from '../exam-bank/lib.mjs';
import { bars } from '../quiz-bank/figures.mjs';
import { ex, lesson, num } from '../quiz-bank/template.mjs';

const r = String.raw;
const money = { units: MONEY };

// Level 8, chapter 3: place value and rounding.
lesson('3:3-1-0a', 'exam');
num(2, [[5200], [830], [46000], [7.5]], (n) => [
  r`Work out $${n} \times 0.1 \times 0.01$.`,
  R(n / 1000),
  r`Multiplying by $0.1$ is the same as dividing by $10$: $${n} \div 10 = ${R(n / 10)}$.¶Multiplying by $0.01$ is the same as dividing by $100$. Do this to $${R(n / 10)}$.`,
  {},
]);
lesson('3:3-1-0b', 'exam');
num(2, [[6.5], [0.82], [34], [0.09]], (n) => [
  r`$n \div 0.01 = ${R(n * 100)}$¶Work out the value of $n$.`,
  n,
  r`Dividing by $0.01$ is the same as multiplying by $100$, so $n \times 100 = ${R(n * 100)}$.¶Go back: divide $${R(n * 100)}$ by $100$.`,
  {},
]);
num(3, [[3.7], [2.4], [5.1], [0.8]], (h) => [
  r`A sheet of card is $0.1$ mm thick. A pile of these sheets is $${h}$ cm high.¶How many sheets are in the pile?`,
  R(h * 100),
  r`Use one unit: $${h}$ cm is $${h} \times 10 = ${R(h * 10)}$ mm.¶Divide by the thickness of one sheet. Dividing by $0.1$ is the same as multiplying by $10$: $${R(h * 10)} \times 10$.`,
  { units: ['sheets'] },
]);
lesson('3:3-2-0a', 'exam');
num(
  2,
  [
    [48260, 48000, 50000],
    [36740, 37000, 40000],
    [7284, 7300, 7000],
    [53900, 54000, 50000],
  ],
  (n, a, b) => [
    r`Round $${n}$ to $2$ significant figures. Then round $${n}$ to $1$ significant figure.¶Work out the difference between your two answers.`,
    Math.abs(a - b),
    r`To $2$ significant figures $${n}$ is $${a}$. To $1$ significant figure it is $${b}$. Both times, go back to the first number.¶Subtract the smaller answer from the larger one.`,
    {},
  ],
);
num(
  3,
  [
    [41.7, 5.8, 0.19, 40, 6, 0.2],
    [28.6, 9.7, 0.52, 30, 10, 0.5],
    [62.3, 2.9, 0.41, 60, 3, 0.4],
    [18.4, 7.2, 0.11, 20, 7, 0.1],
  ],
  (a, b, c, x, y, z) => [
    r`Work out an estimate of $\dfrac{${a} \times ${b}}{${c}}$. Round each number to $1$ significant figure first.`,
    R((x * y) / z),
    r`Round each number: $${a}$ is about $${x}$, $${b}$ is about $${y}$ and $${c}$ is about $${z}$.¶The top is $${x} \times ${y} = ${x * y}$. Divide it by $${z}$.`,
    {},
  ],
);

// Level 8, chapter 10: percentages.
lesson('10:10-1-0a', 'exam');
num(
  3,
  [
    [80, 25, 10],
    [60, 50, 20],
    [200, 15, 20],
    [120, 25, 30],
  ],
  (p, u, d) => {
    const up = (p * (100 + u)) / 100;
    return [
      r`A shop buys a toy for $${p}$ pounds and adds $${u}\%$ to get its price. In a sale the price goes down by $${d}\%$.¶Work out the sale price, in pounds.`,
      R((up * (100 - d)) / 100),
      r`$${u}\%$ of $${p}$ is $${R((p * u) / 100)}$, so the price is $${p} + ${R((p * u) / 100)} = ${R(up)}$ pounds.¶The sale takes $${d}\%$ of this new price: $${R((up * d) / 100)}$ pounds.¶Subtract it from $${R(up)}$.`,
      money,
    ];
  },
);
lesson('10:10-1-0b', 'exam');
num(
  3,
  [
    [5, 40, 250],
    [4, 60, 312],
    [8, 25, 240],
    [10, 18, 207],
  ],
  (n, c, s) => [
    r`Mariam buys $${n}$ boxes of pens for $${c}$ pounds each. She sells all the pens for $${s}$ pounds.¶Work out her profit as a percentage of what she paid.`,
    R(((s - n * c) / (n * c)) * 100),
    r`She paid $${n} \times ${c} = ${n * c}$ pounds, so her profit is $${s} - ${n * c} = ${s - n * c}$ pounds.¶Compare the profit with what she paid: $${s - n * c} \div ${n * c} \times 100$.`,
    { units: ['%'] },
  ],
);
lesson('10:10-2-0a', 'exam');
num(
  2,
  [
    [20, 10],
    [10, 30],
    [25, 20],
    [40, 5],
  ],
  (a, b) => [
    r`A price goes up by $${a}\%$. Then the new price goes up by $${b}\%$.¶Work out the percentage increase from the first price to the last price.`,
    R(((1 + a / 100) * (1 + b / 100) - 1) * 100),
    r`Use one multiplier for each step: $${R(1 + a / 100)} \times ${R(1 + b / 100)} = ${R((1 + a / 100) * (1 + b / 100))}$.¶The first price is $1$ whole, or $100\%$. What is above $1$ is the increase.`,
    { units: ['%'] },
  ],
);
num(
  2,
  [
    [20, 96],
    [30, 105],
    [10, 72],
    [35, 130],
  ],
  (d, p) => [
    r`After a decrease of $${d}\%$ a bag costs $${p}$ pounds.¶Work out the price before the decrease, in pounds.`,
    R(p / (1 - d / 100)),
    r`The multiplier of this decrease is $1 - ${d / 100} = ${R(1 - d / 100)}$.¶The old price times $${R(1 - d / 100)}$ is $${p}$, so divide $${p}$ by $${R(1 - d / 100)}$.`,
    money,
  ],
);

// Level 9, chapter 1: number and calculation.
lesson('101:1-1-0b', 'exam');
num(
  2,
  [
    [90, 9],
    [30, 5],
    [150, 12],
    [55, 7],
  ],
  (n, a) => [
    r`$\sqrt{${n}}$ lies between two whole numbers that are next to each other.¶Work out the sum of these two numbers.`,
    2 * a + 1,
    r`Look for the square numbers on each side of $${n}$: $${a}^2 = ${a * a}$ and $${a + 1}^2 = ${(a + 1) ** 2}$.¶So $\sqrt{${n}}$ lies between $${a}$ and $${a + 1}$. Add them.`,
    {},
  ],
);
lesson('101:1-2-0a', 'exam');
ex(
  2,
  [
    [2.5, 4, 6],
    [3.2, 5, 5],
    [4.5, 3, 4],
    [7.5, 6, 2],
  ],
  (m, n, k) => [
    r`A load has a mass of $${m} \times 10^{${n}}$ kg.¶Work out the mass of $${k}$ of these loads, in kg. Write your answer in standard form.`,
    [`${R((m * k) / 10)}*10^${n + 1}`],
    r`Multiply the first number only: $${m} \times ${k} = ${R(m * k)}$, which gives $${R(m * k)} \times 10^{${n}}$.¶$${R(m * k)}$ is not less than $10$. Divide it by $10$, and put one more $10$ in the power.`,
    { form: 'standard_form' },
  ],
);
lesson('101:1-2-0b', 'exam');
num(
  2,
  [
    [9, 5, 400],
    [8, 5, 500],
    [1.2, 4, 300],
    [2.5, 4, 200],
  ],
  (m, n, k) => [
    r`A sheet of paper is $${m} \times 10^{-${n}}$ m thick.¶Work out the height of a pile of $${k}$ sheets, in metres. Write your answer as an ordinary number.`,
    R(m * 10 ** -n * k),
    r`Write the thickness as an ordinary number: $${m} \times 10^{-${n}} = ${R(m * 10 ** -n).toFixed(n + (m % 1 ? 1 : 0))}$.¶Multiply it by $${k}$.`,
    { units: ['m'], form: 'decimal' },
  ],
);
lesson('101:1-3-0a', 'exam');
num(
  2,
  [
    [2, 3, 4, 1],
    [3, 2, 3, 1],
    [2, 4, 2, 2],
    [5, 1, 10, 1],
  ],
  (a, m, b, n) => {
    const [p, q] = [a ** m, b ** n];
    const s = frac(p + q, p * q);
    return [
      r`Work out $${a}^{-${m}} + ${b}^{-${n}}$.¶Give your answer as a fraction.`,
      s.a,
      r`A negative index means one over the power: $${a}^{-${m}} = \frac{1}{${p}}$ and $${b}^{-${n}} = \frac{1}{${q}}$.¶Write both with the same denominator, and then add them.`,
      s.k,
    ];
  },
);

// Level 9, chapter 11: ratio and proportion.
lesson('111:11-1-0a', 'exam');
num(
  3,
  [
    [2, 3, 4, 360],
    [1, 4, 5, 400],
    [3, 5, 7, 450],
    [2, 5, 8, 600],
  ],
  (a, b, c, t) => [
    r`Three friends share $${t}$ pounds in the ratio $${a} : ${b} : ${c}$.¶Work out the difference between the largest share and the smallest share, in pounds.`,
    ((c - a) * t) / (a + b + c),
    r`There are $${a} + ${b} + ${c} = ${a + b + c}$ equal parts, so one part is $${t} \div ${a + b + c} = ${t / (a + b + c)}$ pounds.¶The largest share has $${c} - ${a} = ${c - a}$ parts more than the smallest. Multiply one part by $${c - a}$.`,
    money,
  ],
);
num(
  3,
  [
    [2, 7, 12, 35],
    [3, 5, 18, 25],
    [1, 4, 9, 28],
    [3, 4, 15, 16],
  ],
  (a, b, x, y) => [
    r`A builder mixes cement and sand in the ratio $${a} : ${b}$. She has $${x}$ kg of cement and $${y}$ kg of sand.¶Work out the greatest mass of the mix that she can make, in kg.`,
    y + (y / b) * a,
    r`All the cement would need $${x} \div ${a} \times ${b} = ${(x / a) * b}$ kg of sand, and she has only $${y}$ kg. So the sand runs out first.¶One part is $${y} \div ${b} = ${y / b}$ kg, so $${y}$ kg of sand needs $${(y / b) * a}$ kg of cement.¶Add the two masses.`,
    { units: ['kg'] },
  ],
);
ex(
  2,
  [
    [3, 4, 6, 5],
    [2, 3, 5, 4],
    [5, 6, 4, 3],
    [1, 2, 4, 7],
  ],
  (a, b, c, d) => {
    const g = gcd(a * c, b * d);
    return [
      r`Red : blue $= ${a} : ${b}$ and blue : green $= ${c} : ${d}$.¶Work out red : green. Give your answer in its simplest form.`,
      [`${(a * c) / g}:${(b * d) / g}`],
      r`Make the blue parts equal. Multiply the first ratio by $${c}$: $${a * c} : ${b * c}$. Multiply the second by $${b}$: $${b * c} : ${b * d}$.¶Now blue is $${b * c}$ in both, so red : green is $${a * c} : ${b * d}$.${g > 1 ? r` Divide both numbers by $${g}$.` : ' No number divides both.'}`,
      { form: 'ratio' },
    ];
  },
);
lesson('111:11-2-0a', 'exam');
num(
  2,
  [
    [5, 75, 8, 88],
    [4, 50, 6, 63],
    [3, 45, 10, 120],
    [6, 99, 4, 46],
  ],
  (a, p, b, q) => [
    r`Shop A sells $${a}$ pens for $${p}$ pounds. Shop B sells $${b}$ of the same pens for $${q}$ pounds.¶Work out the difference between the prices of one pen, in pounds.`,
    R(p / a - q / b),
    r`Work out the price of one pen in each shop: $${p} \div ${a} = ${p / a}$ and $${q} \div ${b} = ${q / b}$.¶Subtract the smaller price from the larger one.`,
    money,
  ],
);
num(
  2,
  [
    [90, 4, 315],
    [48, 3, 112],
    [75, 5, 240],
    [64, 4, 176],
  ],
  (n, t, m) => [
    r`A printer prints $${n}$ pages in $${t}$ minutes, always at the same speed.¶How many minutes does it need for $${m}$ pages?`,
    (m * t) / n,
    r`Work out the pages for one minute: $${n} \div ${t} = ${n / t}$.¶Divide $${m}$ by $${n / t}$.`,
    { units: ['minutes', 'min'], unit_asked: true },
  ],
);
lesson('111:11-2-0b', 'exam');
num(
  3,
  [
    [6, 10, 4, 2],
    [8, 12, 3, 2],
    [10, 9, 3, 4],
    [5, 8, 5, 2],
  ],
  (w, d, t, l) => [
    r`$${w}$ painters need $${d}$ days to paint a school. After $${t}$ days, $${l}$ of them leave. All the painters work at the same speed.¶How many days does the rest of the work take?`,
    (w * (d - t)) / (w - l),
    r`After $${t}$ days there is work left for $${w}$ painters for $${d} - ${t} = ${d - t}$ days. That is $${w} \times ${d - t} = ${w * (d - t)}$ days of work for one painter.¶Now there are $${w} - ${l} = ${w - l}$ painters. Divide the work by $${w - l}$.`,
    { units: ['days'], unit_asked: true },
  ],
);
num(
  2,
  [
    [12, 35, 15],
    [8, 45, 10],
    [20, 18, 24],
    [9, 40, 15],
  ],
  (a, t, b) => [
    r`A pump moves $${a}$ litres each minute and fills a tank in $${t}$ minutes.¶How many minutes does a pump that moves $${b}$ litres each minute need for the same tank?`,
    (a * t) / b,
    r`The tank stays the same. It holds $${a} \times ${t} = ${a * t}$ litres.¶Divide $${a * t}$ by $${b}$.`,
    { units: ['minutes', 'min'], unit_asked: true },
  ],
);

// Level 9, chapter 12: probability.
lesson('112:12-1-0a', 'exam');
num(
  2,
  [
    [0.35, 0.25],
    [0.4, 0.3],
    [0.2, 0.3],
    [0.6, 0.3],
  ],
  (a, b) => [
    r`Every student comes to school in one way only. For a student picked at random, the probability of the bus is $${a}$ and of walking is $${b}$. A bike and a car are equally likely, and there is no other way.¶Work out the probability that the student comes by bike.`,
    R((1 - a - b) / 2),
    r`All the probabilities add up to $1$. Take the bus and walking away: $1 - ${a} - ${b} = ${R(1 - a - b)}$.¶This is shared equally between the bike and the car. Divide it by $2$.`,
    {},
  ],
);
lesson('112:12-3-0a', 'exam');
num(3, [[0.2], [0.3], [0.1], [0.4]], (p) => [
  r`The probability that a bus is late is $${p}$ on any day. One day does not change the next.¶Work out the probability that the bus is late on exactly one of two days.`,
  R(2 * p * (1 - p)),
  r`It can be late on the first day only, or on the second day only. Each of these has the probability $${p} \times ${R(1 - p)} = ${R(p * (1 - p))}$.¶The two cannot happen together, so add them.`,
  {},
]);
num(
  2,
  [
    [0.4, 0.35],
    [0.6, 0.25],
    [0.8, 0.15],
    [0.5, 0.46],
  ],
  (a, b) => [
    r`Events $A$ and $B$ are independent. The probability of $A$ is $${a}$ and the probability of $B$ is $${b}$.¶Work out the probability that both happen.`,
    R(a * b),
    r`For two independent events, multiply along the branches of the tree.¶The calculation is $${a} \times ${b}$.`,
    {},
  ],
);
lesson('112:12-4-0a', 'exam');
num(
  2,
  [
    [4, 200, 58],
    [5, 400, 88],
    [4, 300, 96],
    [5, 300, 75],
  ],
  (k, n, x) => [
    r`A spinner has $${k}$ equal parts, and one of them is red. It is spun $${n}$ times and lands on red $${x}$ times.¶Work out the difference between the relative frequency of red and the probability of red, if the spinner is fair.`,
    R(x / n - 1 / k),
    r`The relative frequency is $${x} \div ${n} = ${R(x / n)}$.¶The probability is $1 \div ${k} = ${1 / k}$. Subtract the smaller number from the larger one.`,
    {},
  ],
);

// Level 9, chapter 6: statistical investigations.
lesson('106:6-1-0a', 'exam');
num(
  2,
  [
    [
      [12, 15, 18, 11],
      [9, 13, 10, 12],
    ],
    [
      [7, 9, 8, 12],
      [4, 5, 6, 5],
    ],
    [
      [21, 25, 20, 22],
      [18, 19, 15, 16],
    ],
    [
      [3, 5, 6, 10],
      [2, 4, 7, 3],
    ],
  ],
  (a, b) => {
    const sum = (v) => v.reduce((x, y) => x + y, 0);
    return [
      r`Nour predicts that team A scores more points on average than team B. These are the points in four games.¶Team A: $${a.join(', ')}$¶Team B: $${b.join(', ')}$¶Work out the difference between the two means, to test her prediction.`,
      (sum(a) - sum(b)) / 4,
      r`The mean is the total divided by the number of games. Team A: $${sum(a)} \div 4 = ${sum(a) / 4}$. Team B: $${sum(b)} \div 4 = ${sum(b) / 4}$.¶Team A has the larger mean, so the results support the prediction. Subtract the two means.`,
      { units: ['points'] },
    ];
  },
);
lesson('106:6-2-0c', 'exam');
num(
  3,
  [
    [120, 80, 200, 50],
    [90, 60, 150, 60],
    [200, 100, 500, 40],
    [140, 60, 300, 25],
  ],
  (a, b, c, s) => {
    const t = a + b + c;
    return [
      r`A club has $${a}$ children, $${b}$ teenagers and $${c}$ adults. A sample of $${s}$ members must have the same proportions.¶Work out the difference between the number of adults and the number of children in the sample.`,
      ((c - a) * s) / t,
      r`The club has $${a} + ${b} + ${c} = ${t}$ members, and the sample is $\frac{${s}}{${t}} = \frac{1}{${t / s}}$ of them.¶Adults: $${c} \div ${t / s} = ${(c * s) / t}$. Children: $${a} \div ${t / s} = ${(a * s) / t}$.¶Subtract the two numbers.`,
      {},
    ];
  },
);
lesson('106:6-2-0d', 'exam');
num(
  2,
  [
    ['Points', ['Red team', 'Blue team'], [84, 92], 80, 100, 4],
    ['Visitors', ['Museum A', 'Museum B'], [205, 220], 200, 225, 5],
    ['Rain in mm', ['March', 'April'], [44, 52], 42, 56, 2],
    ['Price of a ticket', ['2025', '2026'], [510, 520], 500, 530, 10],
  ],
  (t, c, v, lo, hi, s) => [
    r`The vertical axis of the bar chart does not start at zero.¶How many times as tall does the second bar look as the first one?`,
    (v[1] - lo) / (v[0] - lo),
    r`A bar begins at $${lo}$, so its height on the page is its value minus $${lo}$.¶The first bar: $${v[0]} - ${lo} = ${v[0] - lo}$. The second bar: $${v[1]} - ${lo} = ${v[1] - lo}$.¶Divide the second height by the first. The values themselves, $${v[0]}$ and $${v[1]}$, are nearly the same.`,
    { units: ['times'] },
    { f: bars(t, c, v, lo, hi, s, t), c: { by_eye: '(second - start) / (first - start)' } },
  ],
);

// Level 9, chapter 9: sequences and functions.
lesson('109:9-1-0a', 'exam');
num(
  2,
  [
    [2, 3, 5],
    [3, 4, 4],
    [2, 5, 8],
    [4, 6, 3],
  ],
  (m, c, a) => {
    const b = m * a - c;
    const d = m * b - c;
    return [
      r`The rule of a sequence from term to term is "multiply by $${m}$, then subtract $${c}$". The third term is $${d}$.¶Work out the first term.`,
      a,
      r`Go back with the opposite steps in the opposite order: add $${c}$, then divide by $${m}$.¶The second term: $(${d} + ${c}) \div ${m} = ${b}$.¶Do the same once more: $(${b} + ${c}) \div ${m}$.`,
      {},
    ];
  },
);
lesson('109:9-2-0a', 'exam');
num(
  2,
  [
    [60, 7],
    [50, 4],
    [33, 5],
    [75, 8],
  ],
  (a, d) => [
    r`The $n$th term of a sequence is $${a} - ${d}n$.¶How many terms of the sequence are greater than $0$?`,
    Math.floor(a / d),
    r`The terms go down by $${d}$ each time. A term is greater than $0$ while $${d}n$ is less than $${a}$.¶$${d} \times ${Math.floor(a / d)} = ${d * Math.floor(a / d)}$ is less than $${a}$, and $${d} \times ${Math.floor(a / d) + 1} = ${d * (Math.floor(a / d) + 1)}$ is more.`,
    { units: ['terms'] },
  ],
);
lesson('109:9-2-0b', 'exam');
num(
  2,
  [
    [4, 5, 2],
    [3, 4, 3],
    [10, 6, 4],
    [1, 7, 2],
  ],
  (a, d, s) => [
    r`The first two terms of a sequence are $${a}$ and $${a + d}$. All its second differences are $${s}$.¶Work out the fourth term.`,
    a + 3 * d + 3 * s,
    r`The first difference is $${a + d} - ${a} = ${d}$. Each difference is $${s}$ more than the one before, so the next two are $${d + s}$ and $${d + 2 * s}$.¶The third term is $${a + d} + ${d + s} = ${a + 2 * d + s}$. Add $${d + 2 * s}$ to it.`,
    {},
  ],
);
lesson('109:9-3-0b', 'exam');
num(
  2,
  [
    [2, 5, -3],
    [3, 4, -2],
    [4, 1, -3],
    [5, 6, -2],
  ],
  (a, c, x) => [
    r`A function machine squares the input, then multiplies by $${a}$, then subtracts $${c}$.¶Work out the output when the input is $${x}$.`,
    a * x * x - c,
    r`Square the input first: $(${x})^2 = ${x * x}$. The square of a negative number is positive.¶Multiply by $${a}$: $${x * x} \times ${a} = ${a * x * x}$.¶Then subtract $${c}$.`,
    {},
  ],
);

// Level 9, chapter 8: fractions.
lesson('108:8-1-0b', 'exam');
num(
  2,
  [
    [4, 6],
    [2, 15],
    [5, 6],
    [7, 12],
  ],
  (d, m) => {
    const s = frac(d * m, 9, 'mixed_number');
    return [
      r`Work out $0.\dot{${d}} \times ${m}$.¶Give your answer as a mixed number in its simplest form.`,
      s.a,
      r`Write the recurring decimal as a fraction first: $0.\dot{${d}} = \frac{${d}}{9}$.¶$\frac{${d}}{9} \times ${m} = \frac{${d * m}}{9}$. Write it as a mixed number, and then simplify.`,
      s.k,
    ];
  },
);
lesson('108:8-5-0b', 'exam');
num(
  2,
  [
    [36, 0.75, 1, 3],
    [60, 0.35, 1, 6],
    [48, 0.75, 1, 6],
    [90, 0.3, 2, 9],
  ],
  (n, d, p, q) => [
    r`Work out $${n} \times ${d} - ${n} \times \frac{${p}}{${q}}$.`,
    R(n * d - (n * p) / q),
    r`Work with the decimal and the fraction apart, each in its easier form.¶$${n} \times ${d} = ${R(n * d)}$ and $${n} \times \frac{${p}}{${q}} = ${(n * p) / q}$.¶Subtract the second result from the first.`,
    {},
  ],
);
