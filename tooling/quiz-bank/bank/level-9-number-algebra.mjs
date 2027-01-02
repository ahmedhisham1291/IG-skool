// Level 9, chapters 1 to 4: number, expressions, decimals, equations and inequalities.
import { R, co, fr, frac, gcd, sg } from '../../exam-bank/lib.mjs';
import { interval } from '../figures.mjs';
import { ex, lesson, mc, num } from '../template.mjs';

const r = String.raw;
const br = (n) => (n < 0 ? `(${n})` : `${n}`);
/** The ways to write the solution of two equations. */
const pair = (x, y) => [
  `x = ${x}, y = ${y}`,
  `y = ${y}, x = ${x}`,
  `x = ${x} and y = ${y}`,
  `x = ${x} y = ${y}`,
];
/** A whole number as it is read in a text: 45 000 000. */
const spaced = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, r`\,`);

lesson('101:1-1-0a');
mc(1, [
  [
    r`Which of these numbers is rational?`,
    [r`$\sqrt{81}$`, r`$\sqrt{80}$`, r`$\pi$`, r`$\sqrt{8}$`],
    r`A rational number can be written as a fraction of two integers. A root is rational only when the number under it is a perfect square.¶$81 = 9^2$, but $80$ and $8$ are not perfect squares.`,
  ],
  [
    r`Which of these numbers is irrational?`,
    [r`$\sqrt{50}$`, r`$\sqrt{49}$`, r`$0.\dot{5}$`, r`$-\frac{5}{7}$`],
    r`An irrational number has a decimal that never ends and never repeats.¶$\sqrt{49} = 7$. A recurring decimal is a fraction. $50$ is not a perfect square.`,
  ],
  [
    r`Which of these numbers is rational?`,
    [r`$\sqrt[3]{27}$`, r`$\sqrt{27}$`, r`$\sqrt[3]{9}$`, r`$2\pi$`],
    r`A cube root is rational when the number under it is a perfect cube.¶$3^3 = 27$. But $27$ is not a perfect square, and $9$ is not a perfect cube.`,
  ],
  [
    r`Which of these numbers is irrational?`,
    [r`$\sqrt{10} + 1$`, r`$\sqrt{16} + 1$`, r`$\sqrt{9} - 3$`, r`$1.37$`],
    r`Adding a whole number to an irrational number leaves it irrational.¶$\sqrt{16} = 4$ and $\sqrt{9} = 3$ are whole, but $10$ is not a perfect square.`,
  ],
]);
mc(1, [
  [
    r`Karim says: "$0.\dot{3}$ never ends, so it is irrational." Is he right?`,
    [
      r`No, it is equal to $\frac{1}{3}$`,
      'Yes, every decimal that never ends is irrational',
      'No, it is equal to $0.3$',
      r`Yes, it cannot be written exactly`,
    ],
    r`Never ending is not enough: the digits must also never repeat.¶Here they repeat, and $1 \div 3 = 0.333\ldots$`,
  ],
  [
    r`$x$ is irrational. What can you say about $x + 2$?`,
    ['It is irrational', 'It is rational', 'It is a whole number', 'It can be either'],
    r`Suppose that $x + 2$ were a fraction. Then $x$ would be that fraction minus $2$, and that is a fraction too.¶This cannot be, because $x$ is irrational.`,
  ],
  [
    r`Which statement is true?`,
    [
      'Every integer is rational',
      'Every rational number is an integer',
      'Every root is irrational',
      'Every decimal is irrational',
    ],
    r`Look for an example that breaks each sentence: $\frac{1}{2}$, $\sqrt{4}$ and $0.5$.¶An integer $n$ can be written as $\frac{n}{1}$.`,
  ],
  [
    r`The side of a square is irrational. Which area can the square have?`,
    ['$7$ cm²', '$9$ cm²', '$25$ cm²', '$1$ cm²'],
    r`The side is the square root of the area.¶$9$, $25$ and $1$ are perfect squares, so their roots are whole.`,
  ],
]);

lesson('101:1-2-0a');
ex(
  1,
  [
    [4.5, 7],
    [6.02, 5],
    [9.1, 9],
    [3.75, 6],
  ],
  (a, n) => [
    `Write $${spaced(Math.round(a * 10 ** n))}$ in standard form.`,
    [`${a}*10^${n}`],
    r`Put the point after the first digit, so that the number is between $1$ and $10$.¶Then count how many places the point moved to the left. That is the power of $10$.`,
    { form: 'standard_form' },
  ],
);
mc(
  1,
  [
    [
      [7.2, 6],
      [9.8, 5],
      [7.15, 6],
      [1.1, 4],
    ],
    [
      [3.01, 8],
      [3.1, 7],
      [2.99, 8],
      [9.9, 6],
    ],
    [
      [5.6, 9],
      [8.4, 8],
      [5.5, 9],
      [9.99, 7],
    ],
    [
      [1.2, 5],
      [9.6, 4],
      [1.15, 5],
      [8.8, 3],
    ],
  ],
  (...v) => [
    'Which number is the greatest?',
    v.map(([a, n]) => r`$${a} \times 10^{${n}}$`),
    r`Compare the powers of $10$ first: a greater power wins, whatever stands in front.¶When the powers are equal, compare the numbers in front.`,
  ],
);
mc(
  1,
  [
    [34, 5, 3.4, 6],
    [0.8, 7, 8, 6],
    [125, 4, 1.25, 6],
    [0.06, 9, 6, 7],
  ],
  (a, n, b, m) => [
    r`$${a} \times 10^{${n}}$ is not in standard form. What is it in standard form?`,
    [
      [b, m],
      [b, n],
      [b, 2 * n - m],
      [a, m],
    ].map(([x, y]) => r`$${x} \times 10^{${y}}$`),
    r`The number in front must be at least $1$ and less than $10$. So write $${a}$ as $${b} \times 10^{${m - n}}$.¶Then add the powers: $${m - n} + ${n} = ${m}$.`,
  ],
);

lesson('101:1-2-0b');
mc(
  1,
  [
    [
      [2.1, -3],
      [9.8, -5],
      [3.4, -4],
      [1.9, -3],
    ],
    [
      [5, -6],
      [8.8, -7],
      [6.1, -8],
      [4.9, -6],
    ],
    [
      [1.02, -2],
      [9.9, -3],
      [1, -2],
      [8.7, -4],
    ],
    [
      [7.3, -4],
      [7.1, -4],
      [9.5, -6],
      [9.9, -5],
    ],
  ],
  (...v) => [
    'Which number is the greatest?',
    v.map(([a, n]) => r`$${a} \times 10^{${n}}$`),
    r`Compare the powers first. $-3$ is greater than $-5$, so $10^{-3}$ is greater than $10^{-5}$.¶When the powers are equal, compare the numbers in front.`,
  ],
);
mc(
  1,
  [
    [24, -5, 2.4, -4],
    [0.7, -3, 7, -4],
    [360, -8, 3.6, -6],
    [0.05, -2, 5, -4],
  ],
  (a, n, b, m) => [
    r`$${a} \times 10^{${n}}$ is not in standard form. What is it in standard form?`,
    [
      [b, m],
      [b, n],
      [b, 2 * n - m],
      [a, m],
    ].map(([x, y]) => r`$${x} \times 10^{${y}}$`),
    r`The number in front must be at least $1$ and less than $10$. So write $${a}$ as $${b} \times 10^{${m - n}}$.¶Then add the powers: $${m - n} + (${n}) = ${m}$.`,
  ],
);

lesson('101:1-3-0b');
num(
  1,
  [
    [-2, 4],
    [-3, 3],
    [-1, 15],
    [-10, 4],
  ],
  (b, n) => [
    `Work out $(${b})^{${n}}$.`,
    b ** n,
    r`The bracket says that the whole number, with its sign, is multiplied $${n}$ times.¶$${n}$ is ${n % 2 ? 'odd, so the answer is negative' : 'even, so the answer is positive'}: two negatives always make a positive, and ${n % 2 ? 'one is left over' : 'none is left over'}.¶$${-b}^{${n}} = ${(-b) ** n}$.`,
  ],
);
num(
  1,
  [
    [3, 2],
    [2, 6],
    [5, 2],
    [1, 8],
  ],
  (b, n) => [
    `Work out $-${b}^{${n}}$.`,
    -(b ** n),
    r`There is no bracket, so only $${b}$ is raised to the power. The minus sign comes after that.¶$${b}^{${n}} = ${b ** n}$, and then put the minus sign in front.`,
  ],
);
mc(1, [
  [
    r`Which of these is positive?`,
    [r`$(-7)^{10}$`, r`$(-7)^9$`, r`$-7^{10}$`, r`$-7^9$`],
    r`With a bracket, an even power of a negative number is positive and an odd one is negative.¶Without a bracket, the minus sign stays in front, whatever the power is.`,
  ],
  [
    r`Which of these is equal to $(-4)^3$?`,
    [r`$-4^3$`, r`$4^3$`, r`$-4 \times 3$`, r`$(-4)^2$`],
    r`$(-4)^3$ is $(-4) \times (-4) \times (-4) = -64$.¶For an odd power the bracket makes no difference to the sign.`,
  ],
  [
    r`$(-1)^n = 1$. What can $n$ be?`,
    ['$100$', '$99$', '$1$', '$51$'],
    r`Pairs of $-1$ make $1$, so the power must leave nothing over.¶That happens when $n$ is even.`,
  ],
  [
    r`Which of these is the smallest?`,
    [r`$-3^4$`, r`$(-3)^4$`, r`$(-3)^3$`, r`$3^3$`],
    r`Work out each one: two are positive and two are negative.¶$-3^4 = -81$ and $(-3)^3 = -27$. The one further below zero is smaller.`,
  ],
]);
num(
  2,
  [
    [-2, 3, 5],
    [-3, 2, -4],
    [-5, 2, 30],
    [-2, 5, 40],
  ],
  (b, n, c) => [
    `Work out $(${b})^{${n}} ${sg(c)}$.`,
    b ** n + c,
    r`Work out the power first. The sign depends on whether $${n}$ is odd or even.¶$(${b})^{${n}} = ${b ** n}$.¶Then $${b ** n} ${sg(c)} = ${b ** n + c}$.`,
  ],
);

lesson('102:2-1-0a');
num(
  2,
  [
    [-3, 4, 2, 5],
    [5, -2, 3, 4],
    [-4, -3, 1, 6],
    [2, -5, 4, 3],
  ],
  (x, y, a, b) => [
    `Work out the value of $${co(a, 'x')}^2 ${sg(-b, 'y')}$ when $x = ${x}$ and $y = ${y}$.`,
    a * x * x - b * y,
    r`Put each value in a bracket, so that no sign is lost.¶$${a === 1 ? '' : r`${a} \times `}(${x})^2 = ${a * x * x}$ and $${b} \times (${y}) = ${b * y}$.¶$${a * x * x} - ${br(b * y)} = ${a * x * x - b * y}$.`,
  ],
);

lesson('102:2-5-0a');
ex(
  2,
  [
    ['x', 4, 2],
    ['y', 8, 2],
    ['n', 10, 5],
    ['a', 9, 3],
  ],
  (x, p, q) => [
    r`Simplify $\dfrac{${x}}{${p}} + \dfrac{${x}}{${q}}$. Write one fraction.`,
    [`${p / q + 1}${x}/${p}`],
    r`Use a common denominator, just as with numbers. Here it is $${p}$.¶$\dfrac{${x}}{${q}} = \dfrac{${p / q}${x}}{${p}}$.¶Now add the tops and keep the bottom.`,
    { form: 'simplest' },
  ],
);
ex(
  2,
  [
    ['x', 3, 5, 2, 5],
    ['m', 5, 8, 1, 4],
    ['k', 7, 12, 1, 3],
    ['w', 5, 6, 1, 3],
  ],
  (x, a, p, b, q) => {
    const n = a - b * (p / q);
    const g = gcd(n, p);
    return [
      r`Simplify $\dfrac{${a}${x}}{${p}} - \dfrac{${co(b, x)}}{${q}}$. Write one fraction in its simplest form.`,
      [`${n / g === 1 ? '' : n / g}${x}/${p / g}`],
      r`${q === p ? 'The denominators are equal, so subtract the tops.' : r`Make the denominators equal: $\dfrac{${co(b, x)}}{${q}} = \dfrac{${(b * p) / q}${x}}{${p}}$. Then subtract the tops.`}¶That gives $\dfrac{${co(n, x)}}{${p}}$.${g > 1 ? ` Divide the top and the bottom by $${g}$.` : ''}`,
      { form: 'simplest' },
    ];
  },
);
ex(
  2,
  [
    [12, 8, 4, 'x'],
    [15, -10, 5, 'n'],
    [14, 21, 7, 'y'],
    [18, -12, 6, 'a'],
  ],
  (a, b, d, x) => [
    r`Simplify $\dfrac{${a}${x} ${sg(b)}}{${d}}$.`,
    [`${a / d}${x}${b < 0 ? '' : '+'}${b / d}`],
    r`The line divides the whole top by $${d}$, so both terms are divided, not only the first one.¶$${a}${x} \div ${d} = ${a / d}${x}$ and $${b} \div ${d} = ${b / d}$.`,
    { form: 'simplest' },
  ],
);

lesson('102:2-6-0a');
ex(
  1,
  [
    ['hours', 'd', 'days', 24],
    ['seconds', 'm', 'minutes', 60],
    ['grams', 'k', 'kilograms', 1000],
    ['days', 'w', 'weeks', 7],
  ],
  (u, x, big, k) => [
    `$N$ is the number of ${u} in $${x}$ ${big}.¶Derive a formula for $N$. Type only what $N$ is equal to.`,
    [`${k}${x}`],
    r`Begin with one: in $1$ of the ${big} there are $${spaced(k)}$ ${u}.¶In $2$ there are $2 \times ${spaced(k)}$, and so in $${x}$ there are $${x}$ times as many.`,
    { form: 'formula' },
  ],
);
ex(
  2,
  [
    ['a', 'b'],
    ['p', 'q'],
    ['m', 'n'],
    ['x', 'y'],
  ],
  (a, b) => [
    `A rectangle is $${a}$ cm long and $${b}$ cm wide.¶Derive a formula for its perimeter, $P$ cm. Type only what $P$ is equal to.`,
    [`2${a}+2${b}`],
    r`Go round the rectangle and add the four sides: $${a} + ${b} + ${a} + ${b}$.¶Then collect the equal letters.`,
    { form: 'formula' },
  ],
);
ex(
  2,
  [
    ['pen', 'x', 8, 'ruler', 'y', 15],
    ['apple', 'a', 5, 'melon', 'm', 30],
    ['book', 'b', 90, 'pencil', 'p', 6],
    ['cup', 'c', 25, 'plate', 'p', 40],
  ],
  (u, x, k, v, y, l) => [
    `Each ${u} costs $${k}$ pounds and each ${v} costs $${l}$ pounds. Dina buys $${x}$ ${u}s and $${y}$ ${v}s.¶Derive a formula for the total cost, $T$ pounds. Type only what $T$ is equal to.`,
    [`${k}${x}+${l}${y}`],
    r`Find the cost of each kind by itself: the price times how many.¶For the ${u}s that is $${k}$ times $${x}$, and for the ${v}s $${l}$ times $${y}$. Add the two.`,
    { form: 'formula' },
  ],
);
num(
  2,
  [
    [6, 5, 4, 96],
    [10, 3, 8, 150],
    [4, 9, 5, 112],
    [7, 2, 6, 80],
  ],
  (k, n, f, t) => [
    `Hala is paid $T = ${k * 10}h + ${f * 10}$ pounds for $h$ hours of work.¶How many hours does she work when she is paid $${k * 10 * n + f * 10}$ pounds?`,
    n,
    r`Make $h$ the subject: subtract $${f * 10}$, then divide by $${k * 10}$.¶$${k * 10 * n + f * 10} - ${f * 10} = ${k * 10 * n}$, and $${k * 10 * n} \div ${k * 10} = ${n}$.`,
    { units: ['hours', 'h'] },
  ],
);
mc(1, [
  [
    r`A taxi costs $12$ pounds to start and $5$ pounds for each kilometre. Which formula gives the cost, $C$, of $k$ kilometres?`,
    ['$C = 12 + 5k$', '$C = 5 + 12k$', '$C = 17k$', '$C = 12(5 + k)$'],
    r`The start is paid once, so it is a number alone.¶The $5$ pounds are paid $k$ times.`,
  ],
  [
    r`A square has sides of $s$ cm. It is cut into two equal rectangles. Which formula gives the area, $A$, of one rectangle?`,
    [r`$A = \dfrac{s^2}{2}$`, '$A = 2s^2$', r`$A = \dfrac{s}{2}$`, '$A = 2s$'],
    r`The area of the whole square is $s \times s$.¶Each rectangle is half of it.`,
  ],
  [
    r`$n$ friends share a bill of $B$ pounds equally, and each adds a tip of $3$ pounds. Which formula gives what one friend pays, $P$?`,
    [
      r`$P = \dfrac{B}{n} + 3$`,
      r`$P = \dfrac{B + 3}{n}$`,
      '$P = Bn + 3$',
      r`$P = \dfrac{n}{B} + 3$`,
    ],
    r`First share the bill: $B$ divided by $n$.¶The tip is added by each friend after the sharing, so it is not divided.`,
  ],
  [
    r`An aunt is $4$ years older than twice Omar's age. Omar is $w$ years old. Which formula gives the aunt's age, $a$?`,
    ['$a = 2w + 4$', '$a = 2(w + 4)$', '$a = 4w + 2$', r`$a = \dfrac{w}{2} + 4$`],
    r`Twice Omar's age is $2w$.¶"$4$ years older" adds $4$ after the doubling, so no bracket is needed.`,
  ],
]);

lesson('102:2-6-0b');
ex(
  2,
  [
    ['A', 'b', 'h', 3, 2],
    ['V', 'k', 'h', 5, 4],
    ['F', 'm', 'a', 2, 3],
    ['E', 'p', 'q', 7, 5],
  ],
  (y, x, z, a, b) => [
    r`$${y} = \dfrac{${a}${x}${z}}{${b}}$¶Make $${z}$ the subject of the formula. Type only what $${z}$ is equal to.`,
    [`${b}${y}/(${a}${x})`],
    r`Undo the division first: multiply both sides by $${b}$, so $${b}${y} = ${a}${x}${z}$.¶Then divide both sides by everything that is multiplied with $${z}$.`,
    { form: 'formula' },
  ],
);

lesson('103:3-2-0a');
mc(
  1,
  [
    [6.8, 0.49, 3.5, 35, 0.35, 14, r`7 \times 0.5`, r`\times`],
    [41.3, 0.21, 8, 80, 0.8, 20, r`40 \times 0.2`, r`\times`],
    [19.6, 0.48, 40, 10, 4, 400, r`20 \div 0.5`, r`\div`],
    [5.9, 0.031, 200, 20, 2, 0.2, r`6 \div 0.03`, r`\div`],
  ],
  (a, b, w, x, y, z, e, op) => [
    r`Which is the best estimate of $${a} ${op} ${b}$?`,
    [w, x, y, z].map((t) => `$${t}$`),
    r`Round each number to $1$ significant figure: $${e}$.¶${op === r`\div` ? 'Dividing by a number less than $1$ gives an answer that is greater than the first number.' : 'Multiplying by a number less than $1$ gives an answer that is smaller than the first number.'}`,
  ],
);
mc(1, [
  [
    r`Ahmed works out $0.62 \times 48$ on a calculator and gets $297.6$. How do you see that this is wrong?`,
    [
      '$0.62$ is less than $1$, so the answer must be less than $48$',
      'The answer must be a whole number',
      'The answer must be greater than $297.6$',
      'The answer must have two decimal places',
    ],
    r`Estimate: $0.6 \times 50 = 30$.¶The answer on the screen is about ten times too great.`,
  ],
  [
    r`Sama works out $8.4 \div 0.7$ and gets $1.2$. How do you see that this is wrong?`,
    [
      '$0.7$ is less than $1$, so the answer must be more than $8.4$',
      'The answer must be less than $0.7$',
      'The answer must be less than $1$',
      'The answer must be a decimal',
    ],
    r`Estimate: how many times does $0.7$ fit into $8.4$? More than $8$ times.¶In fact $84 \div 7 = 12$.`,
  ],
  [
    r`Without working it out: which answer is less than $25$?`,
    [r`$25 \times 0.97$`, r`$25 \div 0.97$`, r`$25 \times 1.03$`, r`$25 \div 0.5$`],
    r`Multiplying by a number less than $1$ makes $25$ smaller. Dividing by it makes $25$ greater.¶Compare each number with $1$.`,
  ],
  [
    r`Without working it out: which answer is the greatest?`,
    [r`$60 \div 0.4$`, r`$60 \times 0.4$`, r`$60 \div 4$`, r`$60 \times 1.4$`],
    r`Estimate each one: about $24$, $15$ and $84$.¶Dividing by $0.4$ gives more than twice $60$.`,
  ],
]);
num(
  1,
  [
    [0.06, 0.4],
    [0.9, 0.07],
    [0.12, 0.3],
    [0.5, 0.08],
  ],
  (a, b) => [
    r`Work out $${a} \times ${b}$.`,
    R(a * b),
    r`Multiply without the points first. Then count the decimal places of both numbers together, and give the answer as many.¶Check with an estimate: both numbers are less than $1$, so the answer is smaller than each of them.`,
  ],
);

lesson('103:3-2-0b');
num(
  1,
  [
    [-0.6, 0.7],
    [-1.2, -0.4],
    [0.05, -8],
    [-0.3, -0.3],
  ],
  (a, b) => [
    r`Work out $${br(a)} \times ${br(b)}$.`,
    R(a * b),
    r`Work out the size first, without the signs: $${Math.abs(a)} \times ${Math.abs(b)} = ${R(Math.abs(a * b))}$.¶Then the sign: equal signs give a positive answer, different signs a negative one.`,
  ],
);
num(
  1,
  [
    [-4.8, 0.6],
    [-2.7, -0.9],
    [3.5, -0.05],
    [-0.64, 0.8],
  ],
  (a, b) => [
    r`Work out $${a} \div ${br(b)}$.`,
    R(a / b),
    r`Multiply both numbers by ${Math.abs(b) < 0.1 ? '$100$' : '$10$'}, so that you divide by a whole number: $${R(Math.abs(a) * (Math.abs(b) < 0.1 ? 100 : 10))} \div ${R(Math.abs(b) * (Math.abs(b) < 0.1 ? 100 : 10))}$.¶Then the sign: equal signs give a positive answer, different signs a negative one.`,
  ],
);

lesson('103:3-4-0a');
mc(
  1,
  [
    [7.4, 7.35, 7.45, 1],
    [0.86, 0.855, 0.865, 2],
    [20.5, 20.45, 20.55, 1],
    [3.08, 3.075, 3.085, 2],
  ],
  (x, l, u, d) => [
    `A number $n$ is $${x}$ when it is rounded to $${d}$ decimal place${d > 1 ? 's' : ''}. Which inequality shows all its possible values?`,
    [
      r`$${l} \le n < ${u}$`,
      r`$${l} < n \le ${u}$`,
      r`$${R(x - 10 ** -d)} \le n < ${R(x + 10 ** -d)}$`,
      r`$${x} \le n < ${u}$`,
    ],
    r`Go half a step down and half a step up. One step is $${10 ** -d}$, so half of it is $${R(10 ** -d / 2)}$.¶The lower bound itself rounds up to $${x}$, so it is allowed. The upper bound rounds up to the next number, so it is not.`,
  ],
);

lesson('104:4-1-0a');
num(
  2,
  [
    [7, -3, 3, 5],
    [9, 4, 5, -3],
    [6, -8, 2, 7],
    [8, 5, 3, 6],
  ],
  (a, b, c, x) => {
    const d = a * x + b - c * x;
    return [
      `Solve $${a}x ${sg(b)} = ${c}x ${sg(d)}$.`,
      x,
      r`Collect the letters on the side where there are more of them: subtract $${c}x$ from both sides.¶$${a - c}x ${sg(b)} = ${d}$.¶Then $${a - c}x = ${d - b}$, and divide by $${a - c}$.`,
    ];
  },
);

lesson('104:4-1-0b');
num(
  2,
  [
    [5, 3, 4, 7],
    [2, 9, 5, 3],
    [3, -6, 2, 9],
    [4, -1, 7, 5],
  ],
  (a, b, d, q) => [
    r`Solve $\dfrac{${a}x ${sg(b)}}{${d}} = ${q}$. Give your answer as a whole number, a fraction or a decimal.`,
    (d * q - b) / a,
    r`The whole top is divided by $${d}$, so multiply both sides by $${d}$: $${a}x ${sg(b)} = ${d * q}$.¶Then $${a}x = ${d * q - b}$, and divide by $${a}$.`,
    Number.isInteger(((d * q - b) / a) * 100)
      ? { allow_fraction: true }
      : { allow_fraction: true, tolerance: { abs: 0.01 } },
  ],
);

lesson('104:4-2-0a');
ex(
  2,
  [
    [5, 2],
    [8, 3],
    [11, 4],
    [7, -2],
  ],
  (x, y) => [
    `Solve the simultaneous equations.¶$x + y = ${x + y}$¶$x - y = ${x - y}$¶Give your answer in the form $x = \\ldots$, $y = \\ldots$`,
    pair(x, y),
    r`Add the two equations. The $y$ parts cancel: $2x = ${2 * x}$, so $x = ${x}$.¶Put this into the first equation: $${x} + y = ${x + y}$, and find $y$.`,
  ],
);
ex(
  3,
  [
    [3, 2, 1, 2, 4, 5],
    [5, 3, 2, 3, 2, 3],
    [4, 1, 3, 1, 6, -2],
    [2, 7, 5, 7, 3, 1],
  ],
  (a, b, c, d, x, y) => [
    `Solve the simultaneous equations.¶$${a}x + ${co(b, 'y')} = ${a * x + b * y}$¶$${co(c, 'x')} + ${co(d, 'y')} = ${c * x + d * y}$¶Give your answer in the form $x = \\ldots$, $y = \\ldots$`,
    pair(x, y),
    b === d
      ? r`The $y$ parts are equal, so subtract one equation from the other: $${Math.abs(a - c)}x = ${Math.abs((a - c) * x)}$.¶Divide to find $x$. Then put it into one of the equations to find $y$.`
      : r`Make the $y$ parts equal first. Then subtract one equation from the other, so that $y$ disappears.¶Find $x$, and put it into one of the equations to find $y$.`,
  ],
);
num(
  2,
  [
    [3, 5],
    [2, 6],
    [4, 7],
    [5, 7],
  ],
  (m, x) => [
    `$y = ${m}x$ and $x + y = ${(m + 1) * x}$.¶Work out the value of $y$.`,
    m * x,
    r`$y$ is known in terms of $x$, so put $${m}x$ in the place of $y$ in the second equation.¶$x + ${m}x = ${m + 1}x = ${(m + 1) * x}$, so $x = ${x}$.¶Then $y = ${m} \times ${x}$.`,
  ],
);

lesson('104:4-3-0a');
ex(
  1,
  [
    [5, 7, 42],
    [3, -4, 20],
    [8, 9, 65],
    [6, -5, 31],
  ],
  (a, b, c) => [
    `Solve $${a}x ${sg(b)} < ${c}$.`,
    [`x<${(c - b) / a}`],
    r`Solve it like an equation, and keep the sign of the inequality.¶${b < 0 ? 'Add' : 'Subtract'} $${Math.abs(b)}$: $${a}x < ${c - b}$. Then divide by $${a}$, which is positive, so the sign stays as it is.`,
  ],
);

lesson('104:4-3-0b');
ex(
  1,
  [
    [-3, 21, '>'],
    [-5, 40, '<'],
    [-2, -18, '>'],
    [-4, -28, '<'],
  ],
  (a, b, s) => [
    `Solve $${a}x ${s} ${b}$.`,
    [`x${s === '>' ? '<' : '>'}${b / a}`],
    r`Divide both sides by $${a}$. When you divide an inequality by a negative number, its sign turns round.¶$${b} \div ${br(a)} = ${b / a}$.`,
  ],
);
mc(1, [
  [
    r`Rami solves $-x > 6$ and writes $x > -6$. What is his mistake?`,
    [
      'He did not turn the sign round',
      'He must write $x > 6$',
      'He must add $6$ to both sides',
      'He made no mistake',
    ],
    r`Test a value: $x = 0$ fits his answer, but $-0 > 6$ is false.¶Multiplying by $-1$ turns the sign round, so $x < -6$.`,
  ],
  [
    r`$2 < 7$ is true. What is true after both sides are multiplied by $-1$?`,
    ['$-2 > -7$', '$-2 < -7$', '$-2 = -7$', '$2 > 7$'],
    r`Find both numbers on a number line.¶$-2$ is to the right of $-7$, so it is the greater one. The order turns round.`,
  ],
  [
    r`Which step turns the sign of an inequality round?`,
    [
      'Dividing both sides by $-4$',
      'Subtracting $4$ from both sides',
      'Dividing both sides by $4$',
      'Adding $-4$ to both sides',
    ],
    r`Adding or subtracting only moves both numbers along the line, and the order stays.¶Multiplying or dividing by a negative number flips the line.`,
  ],
  [
    r`Which value of $x$ makes $5 - x > 8$ true?`,
    ['$-4$', '$-3$', '$3$', '$4$'],
    r`Solve it: $-x > 3$, so $x < -3$, because the sign turns round.¶$-3$ itself does not fit, because $5 + 3 = 8$ is not greater than $8$.`,
  ],
]);
ex(
  2,
  [
    [10, 3, 1],
    [7, 2, 15],
    [4, 5, 29],
    [9, 4, -7],
  ],
  (a, b, c) => [
    `Solve $${a} - ${b}x > ${c}$.`,
    [`x<${(a - c) / b}`],
    r`Subtract $${a}$ from both sides: $-${b}x > ${c - a}$.¶Then divide by $-${b}$. It is negative, so turn the sign round.`,
  ],
);

lesson('104:4-3-0c');
ex(
  2,
  [
    [3, 6, 21],
    [5, -10, 35],
    [2, -8, 14],
    [4, 12, 32],
  ],
  (a, l, u) => [
    `Solve $${l} < ${a}x < ${u}$.`,
    [`${l / a}<x<${u / a}`],
    r`There are three parts, and each step is done to all three.¶Divide every part by $${a}$: $${l} \div ${a} = ${l / a}$ and $${u} \div ${a} = ${u / a}$.`,
  ],
);
ex(
  2,
  [
    [2, 3, -2, 5],
    [3, -1, 1, 6],
    [4, 5, -3, 2],
    [5, -2, 1, 4],
  ],
  (a, b, l, u) => [
    `Solve $${a * l + b} < ${a}x ${sg(b)} < ${a * u + b}$.`,
    [`${l}<x<${u}`],
    r`First ${b < 0 ? 'add' : 'subtract'} $${Math.abs(b)}$ in all three parts: $${a * l} < ${a}x < ${a * u}$.¶Then divide all three parts by $${a}$.`,
  ],
);
mc(
  1,
  [
    [-2, 3, false, true],
    [-4, 1, true, false],
    [0, 5, true, true],
    [-3, 2, false, false],
  ],
  (a, b, p, q) => {
    const s = (x, y) => r`$${2 * a} ${x ? r`\le` : '<'} 2x ${y ? r`\le` : '<'} ${2 * b}$`;
    return [
      'The number line shows the solution of an inequality. Which inequality is it?',
      [s(p, q), s(!p, !q), s(p, !q), r`$${a} ${p ? r`\le` : '<'} 2x ${q ? r`\le` : '<'} ${b}$`],
      r`Read the picture first. A filled circle means that the end is allowed, an empty one that it is not.¶It shows $x$ between $${a}$ and $${b}$. Multiply every part by $2$ to get $2x$ in the middle, and keep the signs.`,
      {
        ...interval(-6, 6, [a, p], [b, q]),
        c: { by_eye: `x from ${a} to ${b}, so 2x from ${2 * a} to ${2 * b}` },
      },
    ];
  },
);
num(
  2,
  [
    [3, 7, 25],
    [4, -6, 30],
    [2, -5, 9],
    [5, 8, 41],
  ],
  (a, l, u) => {
    const n = [];
    for (let x = -20; x <= 20; x += 1) if (a * x > l && a * x < u) n.push(x);
    return [
      `$n$ is an integer and $${l} < ${a}n < ${u}$.¶Work out the greatest possible value of $n$.`,
      Math.max(...n),
      r`Divide all three parts by $${a}$. The upper end is $${u} \div ${a} ${Number.isInteger((100 * u) / a) ? '=' : '\\approx'} ${Number((u / a).toFixed(2))}$.¶$n$ must be less than this and must be an integer. So take the last integer before it.`,
    ];
  },
);
