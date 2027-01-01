// Level 8, chapter 2: expressions, formulae and equations.
import { MONEY, co, gcd, sg } from '../../exam-bank/lib.mjs';
import { interval } from '../figures.mjs';
import { ex, lesson, mc, num } from '../template.mjs';

const r = String.raw;
const br = (n) => (n < 0 ? `(${n})` : `${n}`);

lesson('2:2-1-0b');
mc(
  1,
  [
    ['$n$', '5', '3', r`5(n + 3)`, r`5n + 3`, r`n + 15`, r`3(n + 5)`],
    ['$k$', '4', '7', r`4(k + 7)`, r`4k + 7`, r`k + 28`, r`7(k + 4)`],
    ['$w$', '6', '2', r`6(w + 2)`, r`6w + 2`, r`w + 12`, r`2(w + 6)`],
    ['$y$', '9', '4', r`9(y + 4)`, r`9y + 4`, r`y + 36`, r`4(y + 9)`],
  ],
  (x, a, b, ...m) => [
    `Nour thinks of a number, ${x}. She adds $${b}$, and then she multiplies the result by $${a}$. Which expression shows this?`,
    m.map((e) => `$${e}$`),
    r`The addition comes first, so it needs a bracket.¶The bracket holds ${x} plus $${b}$, and the $${a}$ multiplies the whole bracket. Without the bracket only ${x} is multiplied.`,
  ],
);
mc(
  1,
  [
    ['$x$', '8', '5', r`\dfrac{x - 5}{8}`, r`\dfrac{x}{8} - 5`, r`\dfrac{5 - x}{8}`, r`8(x - 5)`],
    [
      '$m$',
      '3',
      '10',
      r`\dfrac{m - 10}{3}`,
      r`\dfrac{m}{3} - 10`,
      r`\dfrac{10 - m}{3}`,
      r`3(m - 10)`,
    ],
    ['$t$', '6', '1', r`\dfrac{t - 1}{6}`, r`\dfrac{t}{6} - 1`, r`\dfrac{1 - t}{6}`, r`6(t - 1)`],
    ['$p$', '4', '9', r`\dfrac{p - 9}{4}`, r`\dfrac{p}{4} - 9`, r`\dfrac{9 - p}{4}`, r`4(p - 9)`],
  ],
  (x, a, b, ...m) => [
    `Subtract $${b}$ from ${x}, then divide the result by $${a}$. Which expression shows this?`,
    m.map((e) => `$${e}$`),
    r`The subtraction comes first. The fraction line works like a bracket, so the whole subtraction stands above it.¶Under the line stands only $${a}$.`,
  ],
);
mc(
  1,
  [
    [
      '$3a + 7$',
      'Multiply $a$ by $3$, then add $7$',
      'Add $7$ to $a$, then multiply by $3$',
      'Multiply $a$ by $7$, then add $3$',
      'Add $3$ to $a$, then add $7$',
      'The multiplication is done before the addition, because there is no bracket.',
    ],
    [
      '$5(b - 2)$',
      'Subtract $2$ from $b$, then multiply by $5$',
      'Multiply $b$ by $5$, then subtract $2$',
      'Subtract $5$ from $b$, then multiply by $2$',
      'Subtract $b$ from $2$, then multiply by $5$',
      'The bracket is worked out first.',
    ],
    [
      r`$\dfrac{c}{4} + 9$`,
      'Divide $c$ by $4$, then add $9$',
      'Add $9$ to $c$, then divide by $4$',
      'Divide $4$ by $c$, then add $9$',
      'Divide $c$ by $9$, then add $4$',
      'Only $c$ stands above the line, so the division comes before the addition.',
    ],
    [
      '$10 - 2d$',
      'Multiply $d$ by $2$, then subtract the result from $10$',
      'Subtract $2$ from $10$, then multiply by $d$',
      'Multiply $d$ by $2$, then subtract $10$',
      'Subtract $d$ from $10$, then multiply by $2$',
      'The multiplication comes before the subtraction. Then $2d$ is taken away from $10$.',
    ],
  ],
  (e, a, b, c, d, why) => [
    `Which words describe the expression ${e}?`,
    [a, b, c, d],
    `Follow the order of operations: brackets, then multiplying and dividing, then adding and subtracting.¶${why}`,
  ],
);
ex(
  2,
  [
    [3, 8, 2],
    [2, 5, 7],
    [4, 6, 9],
    [5, 4, 3],
  ],
  (a, b, c) => [
    r`Start with $x$. Divide it by $${a}$. Then add $${b}$. Then multiply the result by $${c}$.¶Write an expression for the result. You may use a bracket.`,
    [`${c}*(x/${a}+${b})`],
    r`Write each step round the one before.¶First $\frac{x}{${a}}$, then $\frac{x}{${a}} + ${b}$.¶The last step multiplies all of it, so it needs a bracket with the $${c}$ in front.`,
    { form: 'formula' },
  ],
);

lesson('2:2-2-0a');
num(
  1,
  [
    [7, 3, 5],
    [4, 9, 6],
    [12, 2, 8],
    [5, 11, 4],
  ],
  (a, b, t) => [
    `The formula for the cost of a taxi is $C = ${b}k + ${a}$, where $k$ is the number of kilometres and $C$ is in pounds.¶Work out $C$ when $k = ${t}$.`,
    b * t + a,
    r`Put $${t}$ in the place of $k$. Remember that $${b}k$ means $${b} \times k$.¶$${b} \times ${t} + ${a} = ${b * t} + ${a} = ${b * t + a}$.`,
    { units: MONEY },
  ],
);
num(
  2,
  [
    [5, 7, 4],
    [6, 10, 3],
    [8, 4, 5],
    [3, 9, 8],
  ],
  (a, b, h) => [
    r`$A = \dfrac{(a + b) \times h}{2}$¶Work out the value of $A$ when $a = ${a}$, $b = ${b}$ and $h = ${h}$.`,
    ((a + b) * h) / 2,
    r`Put the numbers in the places of the letters, and work out the bracket first.¶$${a} + ${b} = ${a + b}$, then $${a + b} \times ${h} = ${(a + b) * h}$.¶Last, divide by $2$.`,
  ],
);
num(
  2,
  [
    [3, -4, 6],
    [2, -5, 9],
    [4, -3, 7],
    [5, -2, 8],
  ],
  (a, x, c) => [
    r`Work out the value of $${a}x^2 - ${c}$ when $x = ${x}$.`,
    a * x * x - c,
    r`Square first, then multiply, then subtract. A negative number squared is positive.¶$(${x})^2 = ${x * x}$, and $${a} \times ${x * x} = ${a * x * x}$.¶$${a * x * x} - ${c} = ${a * x * x - c}$.`,
  ],
);
mc(
  1,
  [
    [6, 12, 3],
    [8, 15, 5],
    [9, 10, 2],
    [4, 21, 7],
  ],
  (a, h, d) => [
    r`$V = \dfrac{Ah}{${d}}$, with $A = ${a}$ and $h = ${h}$.¶Dina writes $V = \dfrac{${a} + ${h}}{${d}}$. What is her mistake?`,
    [
      '$Ah$ means multiply, not add',
      `She must multiply by $${d}$`,
      '$Ah$ means $A$ divided by $h$',
      'She made no mistake',
    ],
    r`Two letters side by side are multiplied.¶So the top is $${a} \times ${h} = ${a * h}$, and $V = ${a * h} \div ${d} = ${(a * h) / d}$.`,
  ],
);

lesson('2:2-2-0b');
ex(
  1,
  [
    ['hours', 'minutes', 60, 'h', 'm'],
    ['weeks', 'days', 7, 'w', 'd'],
    ['metres', 'centimetres', 100, 'm', 'c'],
    ['years', 'months', 12, 'y', 'm'],
  ],
  (big, small, k, x, y) => [
    `$${y}$ is the number of ${small} in $${x}$ ${big}.¶Write a formula for $${y}$. Type only what $${y}$ is equal to.`,
    [`${k}${x}`],
    r`Find how many ${small} there are in one of the ${big}: $${k}$.¶For $${x}$ ${big}, multiply $${k}$ by $${x}$.`,
    { form: 'formula' },
  ],
);
ex(
  2,
  [
    [150, 40, 'boat', 'hours', 'h'],
    [80, 25, 'hall', 'hours', 'h'],
    [200, 90, 'tent', 'days', 'd'],
    [60, 35, 'bike', 'days', 'd'],
  ],
  (f, k, what, t, x) => [
    `Hiring a ${what} costs $${f}$ pounds to start, and $${k}$ pounds for each ${t.slice(0, -1)}.¶Write a formula for the cost, $C$ pounds, of $${x}$ ${t}. Type only what $C$ is equal to.`,
    [`${f}+${k}${x}`],
    r`The start is paid once. The rest grows with the number of ${t}: $${k}$ for each of them.¶Add the two parts.`,
    { form: 'formula' },
  ],
);

lesson('2:2-2-0c');
mc(
  1,
  [
    [
      r`y = x - 9`,
      'x',
      ['x = y + 9', 'x = y - 9', 'x = 9 - y', 'x = 9y'],
      'Add $9$ to both sides.',
    ],
    [
      r`p = 6t`,
      't',
      [r`t = \dfrac{p}{6}`, 't = 6p', 't = p - 6', r`t = \dfrac{6}{p}`],
      '$6t$ means $6$ times $t$, so divide both sides by $6$.',
    ],
    [
      r`w = \dfrac{n}{5}`,
      'n',
      ['n = 5w', r`n = \dfrac{w}{5}`, 'n = w - 5', 'n = w + 5'],
      '$n$ is divided by $5$, so multiply both sides by $5$.',
    ],
    [
      r`a = b + c`,
      'b',
      ['b = a - c', 'b = a + c', 'b = c - a', 'b = ac'],
      'Subtract $c$ from both sides.',
    ],
  ],
  (f, x, m, why) => [
    `Make $${x}$ the subject of the formula $${f}$.`,
    m.map((e) => `$${e}$`),
    `The subject stands alone on one side. Undo what is done to $${x}$, on both sides.¶${why}`,
  ],
);
ex(
  2,
  [
    ['y', 3, 7, 'x'],
    ['P', 5, 2, 'n'],
    ['C', 8, 15, 'h'],
    ['T', 4, 11, 'k'],
  ],
  (y, a, b, x) => [
    `$${y} = ${a}${x} + ${b}$¶Make $${x}$ the subject of the formula. Type only what $${x}$ is equal to.`,
    [`(${y}-${b})/${a}`],
    r`Undo the steps in the opposite order. The last step was to add $${b}$, so subtract $${b}$ first: $${y} - ${b} = ${a}${x}$.¶Then divide the whole left side by $${a}$.`,
    { form: 'formula' },
  ],
);
num(
  2,
  [
    [2.5, 4, 29],
    [3, 7, 52],
    [1.5, 6, 21],
    [4, 9, 61],
  ],
  (w, b, d) => [
    `$D = wp + ${b}$¶Work out the value of $p$ when $D = ${d}$ and $w = ${w}$.`,
    (d - b) / w,
    r`Make $p$ the subject: subtract $${b}$, then divide by $w$. So $p = \dfrac{D - ${b}}{w}$.¶$${d} - ${b} = ${d - b}$, and $${d - b} \div ${w} = ${(d - b) / w}$.`,
  ],
);

lesson('2:2-3-0a');
ex(
  1,
  [
    [6, 'a', 5],
    [4, 'n', -9],
    [7, 'y', 3],
    [8, 'k', -2],
  ],
  (a, x, b) => [
    `Expand $${a}(${x} ${sg(b)})$.`,
    [`${a}${x}${a * b < 0 ? '' : '+'}${a * b}`],
    r`Multiply both terms in the bracket by $${a}$.¶$${a} \times ${x} = ${a}${x}$ and $${a} \times ${br(b)} = ${a * b}$.`,
    { form: 'expanded' },
  ],
);
ex(
  1,
  [
    [5, 4, 'm', 9],
    [3, 7, 'x', -4],
    [9, 2, 'p', 6],
    [6, 5, 't', -8],
  ],
  (a, c, x, b) => [
    `Expand $${a}(${c}${x} ${sg(b)})$.`,
    [`${a * c}${x}${a * b < 0 ? '' : '+'}${a * b}`],
    r`The number outside multiplies every term inside.¶$${a} \times ${c}${x} = ${a * c}${x}$ and $${a} \times ${br(b)} = ${a * b}$.`,
    { form: 'expanded' },
  ],
);
ex(
  2,
  [
    ['b', 1, 4, -7],
    ['n', 3, 2, 5],
    ['y', 2, 5, -3],
    ['k', 4, 3, 2],
  ],
  (x, a, c, b) => [
    `Expand $${co(a, x)}(${c}${x} ${sg(b)})$.`,
    [`${a * c}${x}^2${a * b < 0 ? '' : '+'}${a * b}${x}`],
    r`Multiply each term in the bracket by $${co(a, x)}$. A letter times itself is its square.¶$${co(a, x)} \times ${c}${x} = ${a * c}${x}^2$ and $${co(a, x)} \times ${br(b)} = ${a * b}${x}$.`,
    { form: 'expanded' },
  ],
);
mc(1, [
  [
    r`Rana writes $4(x + 6) = 4x + 6$. What is her mistake?`,
    [
      'She did not multiply $6$ by $4$',
      'She did not multiply $x$ by $4$',
      'She must add $4$ to both terms',
      'She made no mistake',
    ],
    r`The number outside multiplies every term inside, not only the first one.¶So the second term is $4 \times 6 = 24$.`,
  ],
  [
    r`Omar says that $5(a - 3)$ and $5(3 - a)$ are equal. Is he right?`,
    [
      'No, one is $5a - 15$ and the other is $15 - 5a$',
      'Yes, they hold the same numbers and letters',
      'Yes, the order never matters',
      'No, one is $5a - 3$ and the other is $15 - a$',
    ],
    r`Expand both and compare.¶The order matters in a subtraction: with $a = 4$ the first is $5$ and the second is $-5$.`,
  ],
  [
    r`Which expression is equal to $2y(3y + 4)$?`,
    ['$6y^2 + 8y$', '$6y + 8y$', '$5y^2 + 6y$', '$6y^2 + 4$'],
    r`Multiply each term by $2y$.¶$2y \times 3y = 6y^2$, because $y \times y = y^2$. Then $2y \times 4 = 8y$.`,
  ],
  [
    r`$3(2x + \square) = 6x + 21$. Which number is in the box?`,
    ['$7$', '$18$', '$21$', '$3$'],
    r`The second term comes from $3$ times the number in the box.¶So the number is $21 \div 3$.`,
  ],
]);

lesson('2:2-3-0b');
ex(
  2,
  [
    ['a', 4, 5, 3, 2],
    ['x', 6, 1, 2, 7],
    ['n', 5, 3, 4, 6],
    ['y', 2, 9, 7, 1],
  ],
  (x, a, b, c, d) => [
    `Expand and simplify $${a}(${x} + ${b}) + ${c}(${x} + ${d})$.`,
    [`${a + c}${x}+${a * b + c * d}`],
    r`Expand each bracket, then collect like terms.¶$${a}${x} + ${a * b} + ${c}${x} + ${c * d}$.¶The letters: $${a} + ${c} = ${a + c}$. The numbers: $${a * b} + ${c * d} = ${a * b + c * d}$.`,
    { form: 'expanded' },
  ],
);
ex(
  2,
  [
    ['m', 7, 4, 3, 5],
    ['t', 9, 2, 4, 3],
    ['k', 8, 5, 6, 2],
    ['p', 10, 3, 7, 4],
  ],
  (x, a, b, c, d) => [
    `Expand and simplify $${a}(${x} + ${b}) - ${c}(${x} + ${d})$.`,
    [`${a - c === 1 ? '' : a - c}${x}+${a * b - c * d}`],
    r`Expand each bracket. The minus sign belongs to both terms of the second one.¶$${a}${x} + ${a * b} - ${c}${x} - ${c * d}$.¶Collect: $${a} - ${c} = ${a - c}$ and $${a * b} - ${c * d} = ${a * b - c * d}$.`,
    { form: 'expanded' },
  ],
);
ex(
  2,
  [
    ['b', 3, 5, 2, 4],
    ['w', 1, 6, 4, 3],
    ['h', 5, 2, 3, 7],
    ['x', 2, 8, 1, 5],
  ],
  (x, a, b, c, d) => [
    `Expand and simplify $${x}(${co(a, x)} + ${b}) + ${x}(${co(c, x)} + ${d})$.`,
    [`${a + c}${x}^2+${b + d}${x}`],
    r`Multiply each term by $${x}$, then collect the squares and the single letters apart.¶The squares: $${a} + ${c} = ${a + c}$. The single letters: $${b} + ${d} = ${b + d}$.`,
    { form: 'expanded' },
  ],
);
mc(
  2,
  [
    [
      r`2(n + 7) - 4(2n + 7)`,
      '-6n - 14',
      '6n + 42',
      '-6n + 14',
      '-6n + 42',
      r`$2n + 14 - 8n - 28$`,
    ],
    [r`5(x + 2) - 3(3x + 2)`, '-4x + 4', '4x + 16', '-4x + 16', '14x + 4', r`$5x + 10 - 9x - 6$`],
    [
      r`4(y + 3) - 2(5y - 1)`,
      '-6y + 14',
      '-6y + 10',
      '6y + 14',
      '-6y + 11',
      r`$4y + 12 - 10y + 2$`,
    ],
    [r`3(a + 6) - 5(a - 2)`, '-2a + 28', '-2a + 8', '2a + 28', '-2a + 16', r`$3a + 18 - 5a + 10$`],
  ],
  (e, a, b, c, d, s) => [
    `Which is the simplified form of $${e}$?`,
    [a, b, c, d].map((x) => `$${x}$`),
    `Expand first. The sign in front of the second bracket changes both of its terms.¶${s}¶Then collect the letters and the numbers, each with its sign.`,
  ],
);

lesson('2:2-4-0a');
ex(
  1,
  [
    [5, 'x', 3],
    [7, 'n', -2],
    [4, 'y', 9],
    [3, 'k', -8],
  ],
  (a, x, b) => [
    `Factorise $${a}${x} ${sg(a * b)}$.`,
    [`${a}(${x}${b < 0 ? '' : '+'}${b})`],
    r`Find the highest number that divides both terms: $${a}$. Write it in front of a bracket.¶Divide each term by $${a}$ to find what stays inside. Expand to check.`,
    { form: 'factorised' },
  ],
);
ex(
  2,
  [
    ['x', 15, 20],
    ['m', 12, 18],
    ['y', 14, 21],
    ['t', 24, 16],
  ],
  (x, a, b) => {
    const g = gcd(a, b);
    return [
      `Factorise $${a}${x}^2 + ${b}${x}$ fully.`,
      [`${g}${x}(${a / g}${x}+${b / g})`],
      r`Look at the numbers and at the letters. The highest common factor of $${a}$ and $${b}$ is $${g}$, and both terms hold $${x}$.¶So $${g}${x}$ goes in front. Divide each term by it: $${co(a / g, x)}$ and $${b / g}$.`,
      { form: 'factorised' },
    ];
  },
);

lesson('2:2-5-0b');
num(
  1,
  [
    [4, 3, 28],
    [6, -2, 42],
    [5, 7, 60],
    [3, -9, 15],
  ],
  (a, b, c) => [
    `Solve $${a}(x ${sg(b)}) = ${c}$.`,
    c / a - b,
    r`The bracket is multiplied by $${a}$, so divide both sides by $${a}$ first: $x ${sg(b)} = ${c / a}$.¶Then ${b < 0 ? 'add' : 'subtract'} $${Math.abs(b)}$.`,
  ],
);
num(
  2,
  [
    [3, 2, 1, 39],
    [2, 5, -3, 54],
    [4, 3, 5, 80],
    [6, 2, -7, 30],
  ],
  (a, c, b, t) => [
    `Solve $${a}(${c}x ${sg(b)}) = ${t}$.`,
    (t / a - b) / c,
    r`Divide both sides by $${a}$: $${c}x ${sg(b)} = ${t / a}$.¶${b < 0 ? 'Add' : 'Subtract'} $${Math.abs(b)}$: $${c}x = ${t / a - b}$.¶Then divide by $${c}$.`,
  ],
);
num(
  2,
  [
    [5, 1, 2, 4],
    [7, -2, 3, 6],
    [4, 3, 1, 9],
    [8, -1, 5, 2],
  ],
  (a, b, c, x) => {
    const d = a * (x + b) - c * x;
    return [
      `Solve $${a}(x ${sg(b)}) = ${co(c, 'x')} ${sg(d)}$.`,
      x,
      r`Expand the bracket: $${a}x ${sg(a * b)} = ${co(c, 'x')} ${sg(d)}$.¶Subtract $${co(c, 'x')}$ from both sides: $${a - c}x ${sg(a * b)} = ${d}$.¶Then $${a - c}x = ${d - a * b}$, and divide by $${a - c}$.`,
    ];
  },
);
num(
  3,
  [
    [2, 6, 3, 1, 9],
    [4, 2, 5, -1, 13],
    [3, 5, 4, 2, 7],
    [5, 3, 7, -3, 18],
  ],
  (a, b, c, d, x) => [
    r`Solve $${a}(x ${sg(b + 0)}) = ${c}(x ${sg((a * (x + b)) / c - x)})$.`,
    x,
    r`Expand both brackets: $${a}x ${sg(a * b)} = ${c}x ${sg(a * (x + b) - c * x)}$.¶Subtract $${a}x$ from both sides, then get the number part alone: $${c - a}x = ${(c - a) * x}$.¶Divide by $${c - a}$.`,
  ],
);

lesson('2:2-5-0c');
ex(
  2,
  [
    [4, 9, 37],
    [6, 5, 53],
    [3, 11, 44],
    [7, 2, 58],
  ],
  (a, b, c) => [
    `Hana thinks of a number, $n$. She multiplies it by $${a}$ and then adds $${b}$. The result is $${c}$.¶Write an equation for this. Do not solve it.`,
    [`${a}n+${b}=${c}`],
    r`Write the steps in order. First multiply $n$ by $${a}$, then add $${b}$.¶The result goes on the other side of the equals sign.`,
    { form: 'formula' },
  ],
);
num(
  2,
  [
    [2, 7, 16],
    [3, 5, 11],
    [4, 6, 9],
    [5, 8, 7],
  ],
  (k, b, a) => [
    `Karim is $x$ years old. His uncle's age is $${k}$ times Karim's age, plus $${b}$ years. His uncle is $${k * a + b}$.¶Write an equation and solve it. How old is Karim?`,
    a,
    r`The words give $${k}x + ${b} = ${k * a + b}$.¶Subtract $${b}$: $${k}x = ${k * a}$. Then divide by $${k}$.`,
    { units: ['years', 'years old'] },
  ],
);
num(
  2,
  [
    [3, 4, 6],
    [2, 9, 5],
    [4, 1, 8],
    [5, 3, 4],
  ],
  (a, b, x) => [
    `Two pieces of ribbon have the same length. One is $(${a}x - ${b})$ cm long, and the other is $${a * x - b}$ cm long.¶Work out the value of $x$.`,
    x,
    r`The two lengths are equal, so $${a}x - ${b} = ${a * x - b}$.¶Add $${b}$ to both sides: $${a}x = ${a * x}$. Then divide by $${a}$.`,
  ],
);

lesson('2:2-6-0a');
mc(
  1,
  [
    ['$x$ is greater than or equal to $6$', r`x \ge 6`, 'x > 6', r`x \le 6`, 'x < 6'],
    ['$y$ is less than $-2$', 'y < -2', r`y \le -2`, 'y > -2', r`y \ge -2`],
    ['$n$ is at most $15$', r`n \le 15`, 'n < 15', r`n \ge 15`, 'n > 15'],
    ['$t$ is more than $9$', 't > 9', r`t \ge 9`, 't < 9', r`t \le 9`],
  ],
  (w, ...m) => [
    `Which inequality says: ${w}?`,
    m.map((e) => `$${e}$`),
    r`The open side of the sign faces the greater amount. A line under the sign means that the number itself is allowed too.¶"At most" and "or equal to" allow it. "More than" and "less than" do not.`,
  ],
);
mc(
  1,
  [
    [3, 1, false],
    [-2, -1, true],
    [0, 1, true],
    [5, -1, false],
  ],
  (at, dir, closed) => {
    const s = dir > 0 ? ['>', r`\ge`] : ['<', r`\le`];
    const o = dir > 0 ? ['<', r`\le`] : ['>', r`\ge`];
    const right = s[closed ? 1 : 0];
    return [
      'Which inequality does the number line show?',
      [right, s[closed ? 0 : 1], ...o].map((x) => `$x ${x} ${at}$`),
      r`Look at the circle first. A filled circle means that the number is allowed, an empty one that it is not.¶Then look at the arrow: numbers grow to the right.`,
      dir > 0
        ? interval(at - 4, at + 5, [at, closed], null)
        : interval(at - 5, at + 4, null, [at, closed]),
    ];
  },
);
mc(
  1,
  [
    [4, 3, 12],
    [7, 5, 35],
    [2, 8, 16],
    [6, 4, 24],
  ],
  (a, k, t) => [
    r`Which inequality means the same as $x > ${a}$?`,
    [`$${k}x > ${t}$`, `$${k}x > ${a}$`, `$x + ${k} > ${a}$`, `$x - ${k} > ${a}$`],
    r`Do the same to both sides, and the inequality stays true.¶Multiply both sides by $${k}$: the left side is $${k}x$ and the right side is $${a} \times ${k} = ${t}$.`,
  ],
);

lesson('2:2-6-0b');
num(
  1,
  [
    [-3, 4, 0, 1],
    [6, 11, 1, 0],
    [-8, -2, 0, 0],
    [12, 19, 1, 1],
  ],
  (a, b, p, s) => {
    const n = Array.from({ length: b - a + 1 }, (_, i) => a + i).filter(
      (x) => (x > a || p) && (x < b || s),
    );
    return [
      r`$${a} ${p ? r`\le` : '<'} n ${s ? r`\le` : '<'} ${b}$ and $n$ is an integer.¶How many values can $n$ have?`,
      n.length,
      r`List the integers between the two ends. An end counts only when its sign has a line under it.¶They are ${n.map((x) => `$${x}$`).join(', ')}.`,
      { units: ['values'] },
    ];
  },
);

lesson('2:2-6-0c');
mc(
  1,
  [
    [r`y > 3$ and $y \le 11`, r`3 < y \le 11`, r`3 \le y < 11`, r`11 \le y < 3`, r`3 < y < 11`],
    [r`x \ge -5$ and $x < 2`, r`-5 \le x < 2`, r`-5 < x \le 2`, r`2 \le x < -5`, r`-5 \le x \le 2`],
    [r`n < 20$ and $n > 8`, r`8 < n < 20`, r`20 < n < 8`, r`8 \le n \le 20`, r`8 < n \le 20`],
    [
      r`t \le 0$ and $t \ge -9`,
      r`-9 \le t \le 0`,
      r`0 \le t \le -9`,
      r`-9 < t < 0`,
      r`-9 < t \le 0`,
    ],
  ],
  (p, ...m) => [
    `Write $${p}$ as one inequality.`,
    m.map((e) => `$${e}$`),
    r`Put the smaller number on the left and the greater one on the right, with the letter between them.¶Each number keeps its own sign: with a line under it only when that end is allowed.`,
  ],
);
mc(
  1,
  [
    [r`10 > y \ge 4`, r`4 \le y < 10`, r`4 < y \le 10`, r`10 \le y < 4`, r`4 \ge y > 10`],
    [r`7 \ge x > -1`, r`-1 < x \le 7`, r`-1 \le x < 7`, r`7 < x \le -1`, r`-1 > x \ge 7`],
    [r`2 > n > -6`, r`-6 < n < 2`, r`2 < n < -6`, r`-6 > n > 2`, r`-6 \le n \le 2`],
    [r`15 \ge t \ge 9`, r`9 \le t \le 15`, r`15 \le t \le 9`, r`9 \ge t \ge 15`, r`9 < t < 15`],
  ],
  (e, ...m) => [
    `Which inequality means the same as $${e}$?`,
    m.map((x) => `$${x}$`),
    r`Read it from the other end. When the numbers change sides, the signs turn round too.¶The sign next to each number keeps its line, or stays without one.`,
  ],
);
num(
  2,
  [
    [4, 12, 9, 15],
    [-3, 6, 0, 8],
    [10, 25, 18, 30],
    [-7, 2, -4, 5],
  ],
  (a, b, c, d) => [
    r`$${a} < x < ${b}$ and $${c} < x < ${d}$, and $x$ is an integer.¶How many values of $x$ make both inequalities true?`,
    Math.min(b, d) - Math.max(a, c) - 1,
    r`Both must be true at once. So $x$ is greater than the greater of the two lower ends, and less than the smaller of the two upper ends.¶That gives $${Math.max(a, c)} < x < ${Math.min(b, d)}$. Count the integers between them, without the ends.`,
    { units: ['values'] },
  ],
);
mc(
  1,
  [
    [
      r`x > 5$ and $x < 3`,
      'No number is greater than $5$ and less than $3$',
      'Every number makes one of them true',
      'The signs must have a line under them',
      'The letter is on the wrong side',
    ],
    [
      r`y < -4$ and $y > 1`,
      'No number is less than $-4$ and greater than $1$',
      'Negative numbers cannot be used',
      'The signs must have a line under them',
      'The letter must be $x$',
    ],
    [
      r`n \ge 9$ and $n \le 2`,
      'No number is at least $9$ and at most $2$',
      'Both signs have a line under them',
      'The numbers must be equal',
      'The letter is on the wrong side',
    ],
    [
      r`t > 12$ and $t < 12`,
      'No number is greater than $12$ and less than $12$',
      'Every number except $12$ works',
      'The signs must point the same way',
      'The letter is on the wrong side',
    ],
  ],
  (p, ...m) => [
    `Why can $${p}$ not be joined into one inequality?`,
    m,
    r`A joined inequality says that the letter is between two numbers. So both parts must be true for the same number.¶Try a few numbers: none of them fits both parts.`,
  ],
);
