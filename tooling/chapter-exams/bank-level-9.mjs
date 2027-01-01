// Level 9: kinds of question that give every chapter exam the same number of questions and the same
// mix of marks (docs/adr/0188). In the exams only, never in a quiz.
import { MONEY, R, frac } from '../exam-bank/lib.mjs';
import { ex, lesson, mc, num } from '../quiz-bank/template.mjs';

const r = String.raw;
const money = { units: MONEY };
const point = (x, y) => [`(${x}, ${y})`];
const br = (n) => (n < 0 ? `(${n})` : `${n}`);
const sgn = (c) => `${c < 0 ? '-' : '+'} ${Math.abs(c)}`;
const median = (v) => [...v].sort((a, b) => a - b)[(v.length - 1) / 2];

// Chapter 1: number and calculation.
lesson('101:1-1-0b', 'exam');
num(
  3,
  [
    [70, 4, 85, 9],
    [130, 5, 50, 7],
    [30, 3, 120, 11],
    [210, 6, 65, 8],
  ],
  (m, a, n, b) => [
    r`$p$ is the whole number closest to $\sqrt[3]{${m}}$, and $q$ is the whole number closest to $\sqrt{${n}}$.¶Work out the value of $pq$.`,
    a * b,
    r`Look for the cube numbers near $${m}$: $${a}^3 = ${a ** 3}$ is the closest, so $p = ${a}$.¶Look for the square numbers near $${n}$: $${b}^2 = ${b * b}$ is the closest, so $q = ${b}$.¶$pq$ means $p \times q$.`,
    {},
  ],
);
lesson('101:1-2-0a', 'exam');
ex(
  3,
  [
    [6, 7, 1.5, 3],
    [9, 8, 4.5, 2],
    [8, 9, 2.5, 4],
    [7.5, 6, 1.5, 3],
  ],
  (a, m, b, n) => [
    r`Work out $(${a} \times 10^{${m}}) \div (${b} \times 10^{${n}})$.¶Write your answer in standard form.`,
    [`${R(a / b)}*10^${m - n}`],
    r`Divide the numbers in front: $${a} \div ${b} = ${R(a / b)}$.¶Divide the powers of $10$: subtract the indices, $${m} - ${n} = ${m - n}$.¶$${R(a / b)}$ is between $1$ and $10$, so nothing else changes.`,
    { form: 'standard_form' },
  ],
);
lesson('101:1-2-0b', 'exam');
ex(
  3,
  [
    [6, 4, 2.5, 3, 3.1, 3],
    [8, 5, 4.1, 4, 4.9, 4],
    [5, 3, 1.2, 2, 1.7, 2],
    [9, 6, 3.5, 5, 4.4, 5],
  ],
  (a, m, b, n, c, k) => [
    r`Work out $${a} \times 10^{-${m}} + ${b} \times 10^{-${n}}$.¶Write your answer in standard form.`,
    [`${c}*10^-${k}`],
    r`The powers are different, so write both numbers with $10^{-${n}}$.¶$${a} \times 10^{-${m}} = ${R(a / 10)} \times 10^{-${n}}$.¶Now add the numbers in front: $${R(a / 10)} + ${b} = ${c}$.`,
    { form: 'standard_form' },
  ],
);
lesson('101:1-3-0a', 'exam');
num(
  3,
  [
    [3, 5, 8, 1],
    [2, 4, 9, 2],
    [5, 3, 6, 2],
    [2, 6, 12, 2],
  ],
  (b, m, n, k) => {
    const e = m - n + k;
    const s = frac(1, b ** -e);
    return [
      r`Work out $${b}^{${m}} \times ${b}^{-${n}} \div ${b}^{-${k}}$.¶Give your answer as a fraction.`,
      s.a,
      r`Add the indices to multiply: $${m} + (-${n}) = ${m - n}$.¶Subtract the index to divide: $${m - n} - (-${k}) = ${e}$. So the result is $${b}^{${e}}$.¶A negative index means one over the power: $\frac{1}{${b}^{${-e}}}$.`,
      s.k,
    ];
  },
);

// Chapter 3: decimals, percentages and rounding.
lesson('103:3-3-0a', 'exam');
num(
  3,
  [
    [5000, 10],
    [2000, 20],
    [8000, 5],
    [10000, 30],
  ],
  (n, p) => {
    const k = 1 + p / 100;
    return [
      r`Hesham puts $${n}$ pounds into a bank. The money grows by $${p}\%$ each year.¶By how many pounds does it grow in $3$ years altogether?`,
      R(n * k ** 3 - n),
      r`The multiplier for one year is $${k}$, and it is used three times: $${n} \times ${k}^3$.¶After each year he has $${R(n * k)}$, $${R(n * k * k)}$ and $${R(n * k ** 3)}$ pounds.¶Subtract the $${n}$ pounds that he had at the start.`,
      money,
    ];
  },
);
lesson('103:3-4-0a', 'exam');
num(
  2,
  [
    [250, 10, 6, 'g'],
    [40, 5, 8, 'kg'],
    [12, 1, 20, 'kg'],
    [3.6, 0.1, 10, 'kg'],
  ],
  (m, d, n, u) => [
    r`The mass of a box is $${m}$ ${u}, correct to the nearest $${d}$ ${u}.¶Work out the upper bound of the mass of $${n}$ of these boxes, in ${u}.`,
    R((m + d / 2) * n),
    r`The mass of one box can be up to half of $${d}$ more: the upper bound is $${m} + ${R(d / 2)} = ${R(m + d / 2)}$ ${u}.¶Multiply this by $${n}$.`,
    { units: [u] },
  ],
);

// Chapter 4: equations and inequalities.
lesson('104:4-1-0a', 'exam');
num(
  1,
  [
    [5, 2, 12],
    [7, 3, 20],
    [9, 4, 35],
    [6, 5, 8],
  ],
  (a, b, c) => [
    r`$${a}x = ${b}x + ${c}$¶Work out the value of $x$.`,
    c / (a - b),
    r`Subtract $${b}x$ from both sides: $${a - b === 1 ? '' : a - b}x = ${c}$.${a - b === 1 ? '' : r`¶Divide both sides by $${a - b}$.`}`,
    {},
  ],
);
lesson('104:4-1-0b', 'exam');
num(
  1,
  [
    [20, 4],
    [42, 6],
    [36, 9],
    [72, 8],
  ],
  (a, b) => [
    r`$\dfrac{${a}}{x} = ${b}$¶Work out the value of $x$.`,
    a / b,
    r`Multiply both sides by $x$: $${a} = ${b}x$.¶Divide both sides by $${b}$.`,
    {},
  ],
);
lesson('104:4-2-0a', 'exam');
num(
  1,
  [
    [3, 2, 11],
    [5, 3, 14],
    [4, 5, 34],
    [7, 2, 21],
  ],
  (x, b, c) => [
    r`$x = ${x}$ and $x + ${b}y = ${c}$.¶Work out the value of $y$.`,
    (c - x) / b,
    r`Put $${x}$ in the place of $x$: $${x} + ${b}y = ${c}$.¶So $${b}y = ${c - x}$. Divide by $${b}$.`,
    {},
  ],
);
lesson('104:4-3-0a', 'exam');
num(
  1,
  [
    [3, 20],
    [4, 30],
    [6, 25],
    [7, 60],
  ],
  (a, b) => [
    r`$x$ is a whole number and $${a}x < ${b}$.¶Work out the largest possible value of $x$.`,
    Math.floor(b / a),
    r`Try multiples of $${a}$: $${a} \times ${Math.floor(b / a)} = ${a * Math.floor(b / a)}$ is less than $${b}$.¶The next one, $${a} \times ${Math.floor(b / a) + 1} = ${a * (Math.floor(b / a) + 1)}$, is too large.`,
    {},
  ],
);
lesson('104:4-3-0b', 'exam');
num(
  1,
  [
    [2, 9],
    [3, 10],
    [4, 7],
    [5, 28],
  ],
  (a, b) => [
    r`$x$ is an integer and $-${a}x < ${b}$.¶Work out the smallest possible value of $x$.`,
    -Math.floor(b / a),
    r`Divide both sides by $-${a}$, and turn the sign round: $x > -${Number.isInteger((b / a) * 4) ? b / a : r`\frac{${b}}{${a}}`}$.¶Look for the first integer to the right of this number on the number line.`,
    {},
  ],
);

// Chapter 6: statistical investigations.
lesson('106:6-1-0a', 'exam');
num(
  2,
  [
    [
      [12, 7, 15, 9, 11],
      [6, 8, 13, 5, 7],
    ],
    [
      [21, 18, 25, 30, 19],
      [14, 16, 20, 12, 15],
    ],
    [
      [3, 8, 6, 5, 9],
      [4, 1, 7, 2, 4],
    ],
    [
      [40, 52, 47, 45, 60],
      [38, 44, 35, 50, 39],
    ],
  ],
  (a, b) => [
    r`Rana predicts that class A reads more pages a day than class B. She asks five students of each class.¶Class A: $${a.join(', ')}$¶Class B: $${b.join(', ')}$¶Work out the difference between the two medians, to test her prediction.`,
    median(a) - median(b),
    r`Put each list in order and take the middle value. Class A: $${median(a)}$. Class B: $${median(b)}$.¶Class A has the larger median, so the results support the prediction. Subtract the two medians.`,
    { units: ['pages'] },
  ],
);
num(
  3,
  [
    [6, 7.5, 4, 9],
    [5, 8, 15, 6],
    [8, 10, 12, 5],
    [10, 4, 10, 7],
  ],
  (m, a, n, b) => [
    r`To test a prediction about sleep, Seif asks $${m}$ adults and $${n}$ children. The adults sleep $${a}$ hours on average, and the children $${b}$ hours.¶Work out the mean time for all the people he asked, in hours.`,
    R((m * a + n * b) / (m + n)),
    r`The groups may have different sizes, so go back to the totals: $${m} \times ${a} = ${R(m * a)}$ hours and $${n} \times ${b} = ${R(n * b)}$ hours.¶Together: $${R(m * a + n * b)}$ hours for $${m} + ${n} = ${m + n}$ people.¶Divide the total by $${m + n}$.`,
    { units: ['hours', 'h'], unit_asked: true },
  ],
);
lesson('106:6-2-0a', 'exam');
num(
  2,
  [
    [400, 18],
    [250, 36],
    [600, 45],
    [150, 14],
  ],
  (n, p) => [
    r`A company sends a survey to $${n}$ people. Only $${p}\%$ of them answer, so the sample may be biased.¶How many people do not answer?`,
    R(n * (1 - p / 100)),
    r`$100\% - ${p}\% = ${100 - p}\%$ of the people do not answer.¶Work out $${100 - p}\%$ of $${n}$: $${n} \div 100 \times ${100 - p}$.`,
    { units: ['people'] },
  ],
);
lesson('106:6-2-0b', 'exam');
num(
  2,
  [
    [160, 65, 40],
    [200, 72, 45],
    [120, 80, 55],
    [80, 75, 30],
  ],
  (n, p, q) => [
    r`A survey asks $${n}$ people a biased question, and $${p}\%$ say yes. Then it asks the same people a fair question, and $${q}\%$ say yes.¶Work out the difference between the numbers of people who say yes.`,
    R((n * (p - q)) / 100),
    r`The same people answer both times, so subtract the percentages: $${p}\% - ${q}\% = ${p - q}\%$.¶Work out $${p - q}\%$ of $${n}$.`,
    { units: ['people'] },
  ],
);
lesson('106:6-2-0c', 'exam');
num(
  3,
  [
    [150, 200, 250, 18],
    [120, 180, 300, 12],
    [90, 60, 150, 15],
    [80, 140, 100, 20],
  ],
  (a, b, c, s) => [
    r`A school has $${a}$ students in Year 7, $${b}$ in Year 8 and $${c}$ in Year 9. A sample has the same proportions as the school, and $${s}$ of the sample are in Year 7.¶How many students are in the whole sample?`,
    ((a + b + c) * s) / a,
    r`The school has $${a} + ${b} + ${c} = ${a + b + c}$ students.¶In Year 7 the sample takes $${s}$ of $${a}$ students.¶The whole sample takes the same fraction of the school: $${a + b + c} \times \frac{${s}}{${a}}$.`,
    { units: ['students'] },
  ],
);

// Chapter 9: sequences and functions.
lesson('109:9-2-0a', 'exam');
num(
  3,
  [
    [50, 6, 12],
    [31, 4, 13],
    [75, 8, 11],
    [20, 3, 15],
  ],
  (a, d, n) => [
    r`A sequence begins $${[0, 1, 2, 3].map((k) => a - k * d).join(r`, \; `)}$ and goes on in the same way.¶Work out the position of the term $${a - (n - 1) * d}$.`,
    n,
    r`The terms go down by $${d}$, so the $n$th term is $${a + d} - ${d}n$.¶Solve $${a + d} - ${d}n = ${a - (n - 1) * d}$: $${d}n = ${a + d} - (${a - (n - 1) * d}) = ${d * n}$.¶Divide by $${d}$.`,
    {},
  ],
);
lesson('109:9-2-0b', 'exam');
num(
  3,
  [
    [3, 5, 2],
    [2, 4, 3],
    [6, 3, 4],
    [10, 1, 2],
  ],
  (a, d, s) => {
    const t = [a];
    for (let k = 0; k < 5; k += 1) t.push(t[k] + d + k * s);
    return [
      r`The second differences of this sequence are all equal.¶$${t.slice(0, 4).join(r`, \; `)}$¶Work out the $6$th term.`,
      t[5],
      r`The first differences are $${d}$, $${d + s}$ and $${d + 2 * s}$. They go up by $${s}$ each time.¶The next two differences are $${d + 3 * s}$ and $${d + 4 * s}$.¶The $5$th term is $${t[3]} + ${d + 3 * s} = ${t[4]}$. Add $${d + 4 * s}$ to it.`,
      {},
    ];
  },
);
lesson('109:9-2-0c', 'exam');
num(
  3,
  [
    [5, 12, 9],
    [3, 10, 7],
    [8, 15, 13],
    [1, 11, 5],
  ],
  (c, m, n) => [
    r`The $n$th term of a sequence is $n^2 + ${c}$.¶Work out the difference between term number $${m}$ and term number $${n}$.`,
    m * m - n * n,
    r`Put the position in the place of $n$, and square before you add.¶Term number $${m}$: $${m * m} + ${c} = ${m * m + c}$.¶Term number $${n}$: $${n * n} + ${c} = ${n * n + c}$. Subtract this from the other one.`,
    {},
  ],
);
lesson('109:9-3-0a', 'exam');
num(
  3,
  [
    [2, 3, 7, -5],
    [3, 2, 4, -4],
    [4, 1, 9, -3],
    [5, 2, -6, -3],
  ],
  (a, x, c, z) => [
    r`A function has the form $y = ${a}x^2 + c$. When $x = ${x}$, $y = ${a * x * x + c}$.¶Work out $y$ when $x = ${z}$.`,
    a * z * z + c,
    r`First find $c$. For $x = ${x}$, $${a}x^2 = ${a} \times ${x * x} = ${a * x * x}$, so $c = ${a * x * x + c} - ${a * x * x} = ${c}$.¶For $x = ${z}$, $(${z})^2 = ${z * z}$ and $${a} \times ${z * z} = ${a * z * z}$.¶Then work out $${a * z * z} ${sgn(c)}$.`,
    {},
  ],
);

// Chapter 10: graphs.
lesson('110:10-2-0a', 'exam');
num(
  3,
  [
    [3, 5, 30],
    [2, 7, 28],
    [4, 3, 24],
    [5, 2, 40],
  ],
  (a, b, c) => [
    r`The line $${a}x + ${b}y = ${c}$ crosses the $x$-axis at $P$ and the $y$-axis at $Q$. $O$ is the point $(0, 0)$.¶Work out the area of the triangle $OPQ$, in square units.`,
    (c / a) * (c / b) * 0.5,
    r`On the $x$-axis $y = 0$: $${a}x = ${c}$, so $P$ is $(${c / a}, 0)$.¶On the $y$-axis $x = 0$: $${b}y = ${c}$, so $Q$ is $(0, ${c / b})$.¶The triangle has a right angle at $O$. Its area is half of $${c / a} \times ${c / b}$.`,
    { units: ['square units'] },
  ],
);
lesson('110:10-2-0b', 'exam');
num(
  3,
  [
    [3, 5, -6],
    [2, -1, -5],
    [4, 3, -7],
    [5, -8, -4],
  ],
  (x, c, z) => [
    r`The curve $y = x^2 + c$ goes through the points $(${x}, ${x * x + c})$ and $(${z}, k)$.¶Work out the value of $k$.`,
    z * z + c,
    r`Use the first point to find $c$: $${x * x + c} = ${x}^2 + c$, so $c = ${x * x + c} - ${x * x} = ${c}$.¶For the second point, $(${z})^2 = ${z * z}$. The square of a negative number is positive.¶Then work out $${z * z} ${sgn(c)}$.`,
    {},
  ],
);
lesson('110:10-3-0a', 'exam');
num(
  3,
  [
    [6, 2, 14],
    [8, 4, 20],
    [15, 3, 12],
    [12, 2, 18],
  ],
  (a, b, c) => [
    r`The line $${a}x + ${b}y = ${c}$ has the gradient $m$ and crosses the $y$-axis at $(0, c)$.¶Work out the value of $c - m$.`,
    c / b + a / b,
    r`Make $y$ the subject. Subtract $${a}x$: $${b}y = -${a}x + ${c}$.¶Divide every term by $${b}$: $y = -${a / b}x + ${c / b}$. So $m = -${a / b}$ and $c = ${c / b}$.¶Work out $${c / b} - (-${a / b})$.`,
    {},
  ],
);

// Chapter 11: ratio and proportion.
lesson('111:11-1-0a', 'exam');
num(
  1,
  [
    [3, 8],
    [2, 7],
    [5, 3],
    [4, 9],
  ],
  (a, b) => {
    const s = frac(a, a + b);
    return [
      r`A bag holds white and black beads in the ratio $${a} : ${b}$.¶What fraction of the beads is white?`,
      s.a,
      r`There are $${a} + ${b} = ${a + b}$ equal parts altogether.¶The white beads are $${a}$ of these parts.`,
      s.k,
    ];
  },
);
num(
  1,
  [
    [18, 3, 4],
    [20, 5, 7],
    [12, 2, 9],
    [21, 7, 3],
  ],
  (x, a, b) => [
    r`$${x} : n = ${a} : ${b}$¶Work out the value of $n$.`,
    (x / a) * b,
    r`From $${a}$ to $${x}$ you multiply by $${x / a}$.¶Multiply $${b}$ by the same number.`,
    {},
  ],
);
num(
  1,
  [
    [40, 3, 5],
    [63, 2, 7],
    [55, 4, 7],
    [90, 1, 5],
  ],
  (t, a, b) => [
    r`$${t}$ sweets are shared in the ratio $${a} : ${b}$.¶How many sweets are in the smaller share?`,
    (t / (a + b)) * a,
    r`There are $${a + b}$ equal parts, and each has $${t} \div ${a + b} = ${t / (a + b)}$ sweets.¶The smaller share is $${a}$ of these parts.`,
    { units: ['sweets'] },
  ],
);
lesson('111:11-2-0a', 'exam');
num(
  1,
  [
    [3, 24, 9],
    [4, 14, 12],
    [5, 35, 20],
    [2, 17, 8],
  ],
  (a, p, b) => [
    r`$${a}$ kg of potatoes cost $${p}$ pounds.¶How many pounds do $${b}$ kg cost?`,
    (p / a) * b,
    r`$${b}$ kg is $${b / a}$ times as much as $${a}$ kg.¶So the cost is $${b / a}$ times as much as $${p}$ pounds.`,
    money,
  ],
);
lesson('111:11-2-0b', 'exam');
num(
  1,
  [
    [4, 9],
    [5, 8],
    [3, 14],
    [6, 7],
  ],
  (n, t) => [
    r`$${n}$ machines need $${t}$ hours for a job. All the machines work at the same speed.¶How many hours does one machine need for the same job?`,
    n * t,
    r`With fewer machines the job takes longer.¶One machine does the work of all $${n}$, so multiply $${t}$ by $${n}$.`,
    { units: ['hours', 'h'], unit_asked: true },
  ],
);
num(
  1,
  [
    [8, 6, 4],
    [10, 3, 5],
    [9, 4, 12],
    [15, 2, 6],
  ],
  (x, y, z) => [
    r`$x$ and $y$ are in inverse proportion. When $x = ${x}$, $y = ${y}$.¶Work out the value of $y$ when $x = ${z}$.`,
    (x * y) / z,
    r`In inverse proportion the product stays the same: $${x} \times ${y} = ${x * y}$.¶Divide $${x * y}$ by $${z}$.`,
    {},
  ],
);
mc(
  1,
  [
    [3, 'multiplied', 'divided'],
    [5, 'multiplied', 'divided'],
    [2, 'divided', 'multiplied'],
    [4, 'divided', 'multiplied'],
  ],
  (k, a, b) => [
    r`$x$ and $y$ are in inverse proportion. $x$ is ${a} by $${k}$. What happens to $y$?`,
    [
      r`It is ${b} by $${k}$`,
      r`It is ${a} by $${k}$`,
      r`It stays the same`,
      a === 'divided' ? r`It goes up by $${k}$` : r`It goes down by $${k}$`,
    ],
    r`The product $xy$ stays the same.¶So when one of them is ${a} by a number, the other is ${b} by it.`,
  ],
);

// Chapter 12: probability.
lesson('112:12-1-0a', 'exam');
num(
  1,
  [
    [0.3, 0.45],
    [0.15, 0.6],
    [0.24, 0.5],
    [0.08, 0.37],
  ],
  (a, b) => [
    r`Events $A$ and $B$ cannot happen together. The probability of $A$ is $${a}$ and of $B$ is $${b}$.¶Work out the probability that $A$ or $B$ happens.`,
    R(a + b),
    r`The events are mutually exclusive, so add their probabilities.¶The calculation is $${a} + ${b}$.`,
    {},
  ],
);
lesson('112:12-2-0a', 'exam');
mc(1, [
  [
    'Which two events are independent?',
    [
      'A coin shows heads, and a die shows $6$',
      'You take a red card, keep it, and take another red card',
      'It rains, and the ground is wet',
      'You miss the bus, and you come late',
    ],
    r`Two events are independent when one does not change the probability of the other.¶A coin knows nothing about a die. In each other pair the first event changes the second.`,
  ],
  [
    'Which two events are **not** independent?',
    [
      'You eat one of the sweets in a bag, then take another from the same bag',
      'You roll a die, then roll it again',
      'You spin two spinners at the same time',
      'You flip a coin, then take a card',
    ],
    r`Ask whether the first event changes what can happen next.¶When a sweet is gone, the bag is different. Dice, coins and spinners do not change.`,
  ],
  [
    r`The probability of $B$ is $0.4$. When $A$ has happened, the probability of $B$ is still $0.4$. What can you say?`,
    [
      '$A$ and $B$ are independent',
      '$A$ and $B$ cannot happen together',
      '$A$ and $B$ always happen together',
      'The probability of $A$ is $0.6$',
    ],
    r`$A$ did not change the probability of $B$.¶This is what the word for such events means.`,
  ],
  [
    'A ball is taken from a bag, and then a second ball. When are the two results independent?',
    [
      'When the first ball goes back into the bag',
      'When the first ball stays out of the bag',
      'When all the balls have different colours',
      'Never, because it is the same bag',
    ],
    r`The second result is independent if the bag is the same as before.¶That needs the same balls in it both times.`,
  ],
]);
lesson('112:12-3-0a', 'exam');
num(
  1,
  [
    [2, 6],
    [4, 5],
    [3, 8],
    [5, 6],
  ],
  (a, b) => {
    const s = frac(1, a * b);
    return [
      r`One spinner has $${a}$ equal parts and another has $${b}$. Each has one red part. Both are spun.¶Work out the probability that both land on red. Give your answer as a fraction.`,
      s.a,
      r`The two spins are independent, so multiply along the branches.¶The calculation is $\frac{1}{${a}} \times \frac{1}{${b}}$.`,
      s.k,
    ];
  },
);
num(
  3,
  [
    [0.7, 0.4],
    [0.5, 0.6],
    [0.2, 0.9],
    [0.3, 0.5],
  ],
  (a, b) => [
    r`Karim plays two games, and the results are independent. He wins the first with a probability of $${a}$ and the second with a probability of $${b}$.¶Work out the probability that he wins at least one game.`,
    R(1 - (1 - a) * (1 - b)),
    r`The only other result is that he wins no game.¶He loses both with the probability $${R(1 - a)} \times ${R(1 - b)} = ${R((1 - a) * (1 - b))}$.¶All the results together have the probability $1$. Subtract from $1$.`,
    {},
  ],
);
lesson('112:12-4-0a', 'exam');
num(
  1,
  [
    [0.45, 80],
    [0.3, 90],
    [0.64, 50],
    [0.15, 160],
  ],
  (p, n) => [
    r`A paper cup is thrown $${n}$ times. The relative frequency of "on its side" is $${p}$.¶How many times does it land on its side?`,
    R(p * n),
    r`The relative frequency is the number of times divided by the number of throws.¶Go back: multiply $${p}$ by $${n}$.`,
    { units: ['times'] },
  ],
);

// Chapter 13: position and transformation.
lesson('113:13-3-0a', 'exam');
ex(
  3,
  [
    [2, -3, 1],
    [4, -1, 5],
    [5, -2, -3],
    [1, -6, 2],
  ],
  (x, y, m) => [
    r`The point $P(${x}, ${y})$ is reflected in the $x$-axis. Then it is rotated $90^\circ$ anticlockwise about $(0, 0)$. Then it moves $${Math.abs(m)}$ ${m < 0 ? 'left' : 'right'}.¶Work out the coordinates of its last position.`,
    point(y + m, x),
    r`A reflection in the $x$-axis changes the sign of the second coordinate: $(${x}, ${-y})$.¶A turn of $90^\circ$ anticlockwise about $(0, 0)$ takes $(a, b)$ to $(-b, a)$: $(${y}, ${x})$.¶The last move changes only the first coordinate, by $${m}$.`,
    {},
  ],
);
lesson('113:13-4-0a', 'exam');
ex(
  3,
  [
    [1, 2, -1, 1, 3],
    [3, 5, 1, 2, 2],
    [2, -1, 4, 0, 3],
    [0, 4, 2, 3, 4],
  ],
  (x, y, a, b, k) => [
    r`A shape is enlarged with a scale factor of $${k}$ from the centre $(${a}, ${b})$. One of its corners is $(${x}, ${y})$.¶Work out the coordinates of the image of this corner.`,
    point(a + k * (x - a), b + k * (y - b)),
    r`Go from the centre to the corner: $x$ changes by $${x} - ${br(a)} = ${x - a}$ and $y$ changes by $${y} - ${br(b)} = ${y - b}$.¶Multiply both changes by $${k}$: $${k * (x - a)}$ and $${k * (y - b)}$.¶Make these changes from the centre, not from the corner.`,
    {},
  ],
);
lesson('113:13-4-0b', 'exam');
num(
  3,
  [
    [12, 3, 16],
    [7, 4, 15],
    [20, 2, 23],
    [6, 5, 11],
  ],
  (s, k, p) => [
    r`A shape has an area of $${s}$ cm$^2$ and a perimeter of $${p}$ cm. After an enlargement its area is $${s * k * k}$ cm$^2$.¶Work out its new perimeter, in cm.`,
    p * k,
    r`The area is multiplied by $${s * k * k} \div ${s} = ${k * k}$.¶This is the square of the scale factor, so the scale factor is $\sqrt{${k * k}} = ${k}$.¶The perimeter is a length. Multiply it by the scale factor: $${p} \times ${k}$.`,
    { units: ['cm'] },
  ],
);

// Chapter 14: volume, surface area and symmetry.
lesson('114:14-1-0a', 'exam');
num(
  1,
  [
    [15, 8],
    [22, 5],
    [9.5, 10],
    [36, 2.5],
  ],
  (a, l) => [
    r`The area of the cross-section of a prism is $${a}$ cm$^2$. The prism is $${l}$ cm long.¶Work out its volume, in cm$^3$.`,
    R(a * l),
    r`The volume of any prism is the area of its cross-section times its length.¶The calculation is $${a} \times ${l}$.`,
    { units: ['cm^3'] },
  ],
);
num(
  1,
  [
    [96, 12],
    [150, 6],
    [84, 7],
    [135, 15],
  ],
  (v, l) => [
    r`A prism has a volume of $${v}$ cm$^3$ and a length of $${l}$ cm.¶Work out the area of its cross-section, in cm$^2$.`,
    v / l,
    r`The area of the cross-section times the length is the volume: area $\times ${l} = ${v}$.¶Divide $${v}$ by $${l}$.`,
    { units: ['cm^2'] },
  ],
);
lesson('114:14-1-0b', 'exam');
num(
  1,
  [
    [5, 4],
    [3, 10],
    [2, 9],
    [6, 5],
  ],
  (a, h) => [
    r`A cylinder has a radius of $${a}$ cm and a height of $${h}$ cm. Its volume is $k\pi$ cm$^3$.¶Work out the value of $k$.`,
    a * a * h,
    r`The volume of a cylinder is $\pi r^2 h$.¶So $k$ is $r^2 \times h$, which is $${a * a} \times ${h}$.`,
    {},
  ],
);
num(
  1,
  [
    [30, 7],
    [12.5, 8],
    [50, 3.2],
    [18, 9],
  ],
  (s, h) => [
    r`The circle at the bottom of a cylinder has an area of $${s}$ cm$^2$. The cylinder is $${h}$ cm high.¶Work out its volume, in cm$^3$.`,
    R(s * h),
    r`The volume of a cylinder is the area of its circle times its height.¶The calculation is $${s} \times ${h}$.`,
    { units: ['cm^3'] },
  ],
);
lesson('114:14-2-0a', 'exam');
num(
  1,
  [
    [20, 6],
    [31.4, 10],
    [15, 8],
    [44, 5],
  ],
  (c, h) => [
    r`A cylinder has a circumference of $${c}$ cm and a height of $${h}$ cm.¶Work out the area of its curved surface, in cm$^2$.`,
    R(c * h),
    r`Unroll the curved surface. It is a rectangle: one side is the circumference, the other is the height.¶The calculation is $${c} \times ${h}$.`,
    { units: ['cm^2'] },
  ],
);
num(
  1,
  [
    [12, 50],
    [28, 95],
    [7.5, 40],
    [50, 160],
  ],
  (s, t) => [
    r`A closed cylinder has two circles with an area of $${s}$ cm$^2$ each, and a curved surface with an area of $${t}$ cm$^2$.¶Work out its total surface area, in cm$^2$.`,
    R(2 * s + t),
    r`Add the areas of all the faces: two circles and the curved surface.¶The calculation is $2 \times ${s} + ${t}$.`,
    { units: ['cm^2'] },
  ],
);
lesson('114:14-2-0b', 'exam');
num(
  2,
  [
    [24, 60, 80, 100],
    [30, 50, 120, 130],
    [6, 21, 28, 35],
    [60, 64, 120, 136],
  ],
  (s, a, b, c) => [
    r`A triangular prism has two triangles with an area of $${s}$ cm$^2$ each. Its three rectangles have the areas $${a}$ cm$^2$, $${b}$ cm$^2$ and $${c}$ cm$^2$.¶Work out its surface area, in cm$^2$.`,
    2 * s + a + b + c,
    r`A triangular prism has five faces: two triangles and three rectangles.¶The two triangles have $2 \times ${s} = ${2 * s}$ cm$^2$.¶Add the three rectangles to it.`,
    { units: ['cm^2'] },
  ],
);
lesson('114:14-2-0c', 'exam');
num(
  2,
  [
    [6, 15],
    [10, 65],
    [8, 24],
    [5, 20],
  ],
  (a, t) => [
    r`The base of a pyramid is a square with sides of $${a}$ cm. Each of its triangles has an area of $${t}$ cm$^2$.¶Work out its surface area, in cm$^2$.`,
    a * a + 4 * t,
    r`The pyramid has five faces: the square base and four equal triangles.¶The base has $${a} \times ${a} = ${a * a}$ cm$^2$, and the triangles $4 \times ${t} = ${4 * t}$ cm$^2$.¶Add the two areas.`,
    { units: ['cm^2'] },
  ],
);
lesson('114:14-3-0a', 'exam');
num(
  1,
  [
    ['pentagon', 5],
    ['hexagon', 6],
    ['octagon', 8],
    ['decagon', 10],
  ],
  (name, n) => [
    r`The cross-section of a prism is a regular ${name}, and the prism is long.¶How many planes of symmetry does the prism have?`,
    n + 1,
    r`A regular ${name} has $${n}$ lines of symmetry, and each one gives a plane along the prism.¶One more plane cuts the prism across the middle.`,
    { units: ['planes'] },
  ],
);

// Chapter 15: interpreting and discussing results.
lesson('115:15-4-0a', 'exam');
num(
  3,
  [
    [4, 6, 10],
    [8, 8, 4],
    [2, 5, 3],
    [10, 5, 10],
  ],
  (a, b, c) => [
    r`The waiting times of some people, $t$ minutes, are in three classes. $${a}$ people are in $0 \le t < 10$, $${b}$ in $10 \le t < 20$ and $${c}$ in $20 \le t < 30$.¶Work out an estimate of the mean time, in minutes.`,
    (a * 5 + b * 15 + c * 25) / (a + b + c),
    r`The exact times are not known, so use the middle of each class: $5$, $15$ and $25$.¶$${a} \times 5 + ${b} \times 15 + ${c} \times 25 = ${a * 5 + b * 15 + c * 25}$.¶Divide by the number of people, $${a} + ${b} + ${c} = ${a + b + c}$.`,
    { units: ['minutes', 'min'], unit_asked: true },
  ],
);
