// Question types of the papers that the chapter banks do not have yet: number and algebra.
import { R, co, fr, frac, q, sg } from '../lib.mjs';
/** A template whose sets of values are whole multiple-choice items: stem, right, wrong, reason. */
const pick = (lesson, marks, items) =>
  q(lesson, marks, items, ([s, right, wrong, sol]) => ({ s, m: [right, ...wrong], sol }));
const pf = (e) =>
  [2, 3, 5].flatMap((p, i) => (e[i] ? [e[i] > 1 ? `${p}^${e[i]}` : `${p}`] : [])).join(' \\times ');
const value = (e) => 2 ** e[0] * 3 ** e[1] * 5 ** e[2];

// Level 8: integers
q(
  '1:1-1-0a',
  2,
  [
    [4, 7, 2],
    [5, 1, 8],
    [6, 8, 7],
    [3, 3, 4],
  ],
  ([a, b, c]) => {
    const x = 9 - ((a + b + c) % 9);
    return {
      s: `The four-digit number $${a}\\,${b}\\,\\square\\,${c}$ has one digit missing. The number is divisible by $9$.\n\nWork out the missing digit.`,
      a: x,
      k: { form: 'number' },
      sol: `A number is divisible by $9$ when its digits add up to a multiple of $9$.\n\n$${a} + ${b} + ${c} = ${a + b + c}$. The next multiple of $9$ is $${a + b + c + x}$, so the digit is $${a + b + c + x} - ${a + b + c} = ${x}$.`,
    };
  },
);
q(
  '1:1-1-0e',
  2,
  [
    [
      [5, 1, 2],
      [3, 2, 3],
    ],
    [
      [2, 3, 1],
      [4, 1, 2],
    ],
    [
      [3, 2, 1],
      [1, 4, 2],
    ],
    [
      [3, 2, 2],
      [2, 3, 1],
    ],
  ],
  ([a, b]) => {
    const h = a.map((x, i) => Math.min(x, b[i]));
    return {
      s: `$A = ${pf(a)}$\n\n$B = ${pf(b)}$\n\nWork out the highest common factor of $A$ and $B$. Give your answer as an ordinary number.`,
      a: value(h),
      k: { form: 'number' },
      sol: `Take each prime that both numbers have, with the smaller power.\n\n$${pf(h)} = ${value(h)}$. The larger powers give the lowest common multiple, not the highest common factor.`,
    };
  },
);
q(
  '1:1-1-0f',
  2,
  [
    [
      [2, 1, 1],
      [1, 2, 1],
    ],
    [
      [3, 1, 1],
      [1, 1, 2],
    ],
    [
      [1, 3, 1],
      [2, 1, 1],
    ],
    [
      [2, 2, 1],
      [1, 1, 2],
    ],
  ],
  ([a, b]) => {
    const l = a.map((x, i) => Math.max(x, b[i]));
    return {
      s: `$A = ${pf(a)}$\n\n$B = ${pf(b)}$\n\nWork out the lowest common multiple of $A$ and $B$. Give your answer as an ordinary number.`,
      a: value(l),
      k: { form: 'number' },
      sol: `Take every prime, each with the larger power.\n\n$${pf(l)} = ${value(l)}$. Multiplying $A$ and $B$ also gives a common multiple, but not the lowest one.`,
    };
  },
);
q(
  '1:1-2-0c',
  2,
  [
    [6, 4, 3, 2, 49],
    [5, 12, 4, 3, 49],
    [6, 20, 5, 4, 81],
    [2, 3, 2, 5, 64],
  ],
  ([a, b, c, d, e]) => {
    const r = Math.round(Math.cbrt(a * b + c));
    const t = Math.sqrt(e);
    return {
      ok: r ** 3 === a * b + c,
      s: `Work out $\\sqrt[3]{${a} \\times ${b} + ${c}} + ${d} \\times \\sqrt{${e}}$.`,
      a: r + d * t,
      k: { form: 'number' },
      sol: `Work out what is under each root first.\n\n$${a} \\times ${b} + ${c} = ${a * b + c}$ and $\\sqrt[3]{${a * b + c}} = ${r}$. $\\sqrt{${e}} = ${t}$.\n\nMultiply before you add: $${r} + ${d} \\times ${t} = ${r + d * t}$.`,
    };
  },
);
q(
  '1:1-2-0c',
  2,
  [
    [-5, 3, 4],
    [-3, 4, 1],
    [-8, 3, 5],
    [2, 5, 6],
  ],
  ([c, a, b]) => {
    const g = [
      [c - b, c + a + b, c - a],
      [c - a + b, c, c + a - b],
      [c + a, c - a - b, c + b],
    ];
    const t = (n) => String(n).replace('-', '−');
    return {
      s: `In the square, the three numbers in each row, each column and each diagonal have the same total.\n\nWork out the value of $x$.`,
      a: g[2][0],
      k: { form: 'number' },
      f: {
        kind: 'table',
        heads: 'none',
        rows: [g[0].map(t), [t(g[1][0]), null, null], ['x', null, null]],
      },
      c: { by_eye: `(${g[0].join(') + (')}) - (${g[0][0]}) - (${g[1][0]}) = ${g[2][0]}` },
      sol: `The first row is full, so it gives the total: $(${g[0].join(') + (')}) = ${3 * c}$.\n\nThe first column has the same total: $(${g[0][0]}) + (${g[1][0]}) + x = ${3 * c}$.\n\n$${g[0][0] + g[1][0]} + x = ${3 * c}$, so $x = ${g[2][0]}$. Take care with the signs.`,
    };
  },
);
pick('1:1-3-0c', 1, [
  [
    'Which number is an integer but not a natural number?',
    '$-6$',
    ['$6$', '$0.6$', '$-0.6$'],
    'Integers are whole numbers: negative, zero or positive. Natural numbers are $0, 1, 2, 3$ and so on. $-6$ is whole and negative, so it is an integer and not a natural number.',
  ],
  [
    'Which number is rational but not an integer?',
    '$-2.5$',
    ['$-25$', '$25$', '$\\sqrt{25}$'],
    'A rational number can be written as a fraction. $-2.5 = -\\frac{5}{2}$ is rational, but it is not whole. $\\sqrt{25}$ is $5$, which is an integer.',
  ],
  [
    'Which number is a natural number?',
    '$\\sqrt{81}$',
    ['$-9$', '$\\frac{1}{9}$', '$8.1$'],
    'Natural numbers are the counting numbers and zero. $\\sqrt{81} = 9$, so it is one of them, although it is written as a root. $-9$ is an integer but not a natural number.',
  ],
  [
    'Which calculation has an answer that is a natural number?',
    '$(-4)^2$',
    ['$(-4)^3$', '$-4 \\times 4$', '$4 \\div (-4)$'],
    'Two negative numbers multiplied give a positive answer: $(-4)^2 = 16$. The other answers, $-64$, $-16$ and $-1$, are negative integers, not natural numbers.',
  ],
]);
q(
  '1:1-4-0a',
  1,
  [
    [2, 3, 2, 30],
    [3, 2, 2, 15],
    [10, 2, 2, 9],
    [2, 2, 4, 12],
  ],
  ([a, m, n, p]) => ({
    s: `Work out the value of $(${a}^${m})^${n} \\times 1^{${p}}$.`,
    a: a ** (m * n),
    k: { form: 'number' },
    sol: `$${a}^${m} = ${a ** m}$, and $${a ** m}^${n} = ${a ** (m * n)}$.\n\n$1$ to any power is $1$, not $${p}$, so the answer stays $${a ** (m * n)}$.`,
  }),
);
q(
  '1:1-4-0a',
  2,
  [
    [7, 35],
    [3, 27],
    [2, 39],
    [8, 22],
  ],
  ([b, n]) => {
    const last = [1, 2, 3, 4].map((e) => b ** e % 10);
    const r = n % 4 || 4;
    return {
      s: `The last digits of $${b}^1, ${b}^2, ${b}^3, ${b}^4$ are $${last.join(', ')}$. After that the four digits repeat in the same order.\n\nWork out the last digit of $${b}^{${n}}$.`,
      a: last[r - 1],
      k: { form: 'number' },
      sol: `The digits repeat every $4$ powers, so divide the power by $4$.\n\n$${n} = 4 \\times ${(n - (n % 4)) / 4} + ${n % 4}$, so $${b}^{${n}}$ ends like $${b}^${r}$: with $${last[r - 1]}$.`,
    };
  },
);
q(
  '1:1-4-0b',
  1,
  [
    [3, 14, 2, 7],
    [5, 8, 2, 4],
    [9, 10, 2, 5],
    [4, 12, 3, 4],
  ],
  ([b, n, p, r]) => ({
    s: `Which calculation is equal to $${b}^{${n}}$?`,
    m: [
      `$${b} \\times ${b}^{${n - 1}}$`,
      `$${b}^{${p}} \\times ${b}^{${r}}$`,
      `$${b}^{${2 * n}} \\div ${b}^{2}$`,
      `$${b}^{${n / 2}} + ${b}^{${n / 2}}$`,
    ],
    sol: `When you multiply powers of the same number, add the indices. $${b}$ is $${b}^1$, and $1 + ${n - 1} = ${n}$.\n\n$${b}^{${p}} \\times ${b}^{${r}}$ is $${b}^{${p + r}}$: the indices are added, not multiplied.`,
  }),
);

// Level 8: expressions, formulae and equations
q(
  '2:2-2-0b',
  1,
  [
    ['4 more than', '+4'],
    ['5 less than', '-5'],
    ['7 more than', '+7'],
    ['2 less than', '-2'],
  ],
  ([w, t]) => ({
    s: `$y$ is ${w.replace(/^\d/, (d) => `$${d}$`)} the square of $x$.\n\nWrite an expression in terms of $x$ that is equal to $y$.`,
    e: [`x^2${t}`],
    k: { form: 'formula' },
    sol: `The square of $x$ is $x^2$. Then ${t[0] === '+' ? 'add' : 'subtract'} $${t.slice(1)}$: $y = x^2 ${t[0]} ${t.slice(1)}$. Only $x$ is squared.`,
  }),
);
pick('2:2-2-0b', 1, [
  [
    'Which of these is a formula?',
    '$A = bh$',
    ['$3x + 4 = 19$', '$10mp$', '$5x - 2$'],
    'A formula is a rule that joins two or more quantities, with an equals sign. $3x + 4 = 19$ is an equation: it is true for one value of $x$. The others have no equals sign, so they are expressions.',
  ],
  [
    'Which of these is an equation that you can solve?',
    '$\\frac{y}{4} = 20$',
    ['$P = 2l + 2w$', '$7y + 3$', '$6ab$'],
    'An equation has an equals sign and one unknown to find. $P = 2l + 2w$ is a formula that joins several quantities. $7y + 3$ and $6ab$ are expressions.',
  ],
  [
    'Which of these is an expression?',
    '$10x + 2$',
    ['$x - 3 = 20$', '$V = lwh$', '$2x = 9$'],
    'An expression has no equals sign. $V = lwh$ is a formula, and the other two are equations.',
  ],
  [
    'Which of these is a formula?',
    '$s = \\frac{d}{t}$',
    ['$4t + 9$', '$2t = 14$', '$t - 5 = 1$'],
    '$s = \\frac{d}{t}$ joins three quantities and works for many values, so it is a formula. $4t + 9$ is an expression. The other two are equations with one unknown.',
  ],
]);
pick('2:2-2-0b', 1, [
  [
    '$d$ days is the same time as $h$ hours.\n\nWhich formula is correct?',
    '$h = 24d$',
    ['$d = 24h$', '$h = d + 24$', '$h = \\frac{d}{24}$'],
    'Each day has $24$ hours, so multiply the number of days by $24$. Test it: $d = 2$ gives $h = 48$. $d = 24h$ would give more days than hours.',
  ],
  [
    '$y$ years is the same time as $m$ months.\n\nWhich formula is correct?',
    '$m = 12y$',
    ['$y = 12m$', '$m = y + 12$', '$m = \\frac{y}{12}$'],
    'Each year has $12$ months, so multiply the number of years by $12$. Test it: $y = 2$ gives $m = 24$.',
  ],
  [
    '$w$ weeks is the same time as $d$ days.\n\nWhich formula is correct?',
    '$d = 7w$',
    ['$w = 7d$', '$d = w + 7$', '$d = \\frac{w}{7}$'],
    'Each week has $7$ days, so multiply the number of weeks by $7$. Test it: $w = 3$ gives $d = 21$.',
  ],
  [
    '$h$ hours is the same time as $m$ minutes.\n\nWhich formula is correct?',
    '$m = 60h$',
    ['$h = 60m$', '$m = h + 60$', '$m = \\frac{h}{60}$'],
    'Each hour has $60$ minutes, so multiply the number of hours by $60$. Test it: $h = 2$ gives $m = 120$.',
  ],
]);
pick('2:2-2-0c', 1, [
  [
    '$5k + 3mn = R$\n\nWhich letter is the subject of the formula?',
    '$R$',
    ['$k$', '$m$', '$n$'],
    'The subject is the letter alone on one side of the equals sign. It can be on the right side. Here it is $R$.',
  ],
  [
    '$p + 3q = 2T$\n\nWhat must you do to make $T$ the subject?',
    'Divide both sides by $2$',
    ['Multiply both sides by $2$', 'Subtract $3q$ from both sides', 'Subtract $2$ from both sides'],
    '$2T$ means $2 \\times T$. Dividing both sides by $2$ leaves $T$ alone: $T = \\frac{p + 3q}{2}$. Subtracting $2$ does not undo a multiplication.',
  ],
  [
    '$\\frac{1}{2}(a + b)h = K$\n\nWhich letter is the subject of the formula?',
    '$K$',
    ['$a$', '$b$', '$h$'],
    'The subject is the letter alone on one side of the equals sign. The left side holds three letters, and $K$ stands alone on the right.',
  ],
  [
    '$m = \\frac{x + y}{4}$\n\nWhat must you do first to make $x$ the subject?',
    'Multiply both sides by $4$',
    ['Divide both sides by $4$', 'Subtract $y$ from both sides', 'Add $y$ to both sides'],
    'The whole of $x + y$ is divided by $4$, so undo that first: $4m = x + y$. Then subtract $y$. Subtracting $y$ first does not work, because $y$ is divided by $4$ too.',
  ],
]);
q(
  '2:2-3-0b',
  2,
  [
    [4, 2, 3, 6, 5, 2],
    [2, 5, 6, 3, 1, 4],
    [4, 3, 3, 2, 5, 6],
    [5, 2, 2, 2, 7, 5],
  ],
  ([a, b, c, d, e, f]) => ({
    ok: a * c === d * f,
    s: `Expand and simplify $${a}x(${b} - ${c}x) + ${d}x(${e} + ${f}x)$.`,
    e: [`${a * b + d * e}x`],
    k: { form: 'simplest' },
    sol: `Multiply out both brackets.\n\n$${a * b}x - ${a * c}x^2 + ${d * e}x + ${d * f}x^2$\n\nThe terms in $x^2$ cancel, and $${a * b}x + ${d * e}x = ${a * b + d * e}x$.`,
  }),
);
q(
  '2:2-4-0a',
  2,
  [
    [6, 5, 2],
    [2, 7, 3],
    [5, 2, 7],
    [4, 3, 8],
  ],
  ([w, a, b]) => ({
    s: `The area of a rectangle is $(${w * a}h^2 + ${w * b}h)$ cm². Its width is $${w}h$ cm.\n\nWrite an expression for its length in cm. Give your answer in its simplest form.`,
    e: [`${a}h+${b}`],
    k: { form: 'simplest', units: ['cm'], unit_asked: true },
    sol: `Length $=$ area $\\div$ width, so take $${w}h$ out as a common factor.\n\n$${w * a}h^2 + ${w * b}h = ${w}h(${a}h + ${b})$, so the length is $${a}h + ${b}$. Divide both terms, not only the first.`,
  }),
);
pick('2:2-4-0a', 1, [
  [
    'Which expression is factorised correctly and fully?',
    '$18d^2 - 12d = 6d(3d - 2)$',
    ['$10a^2 + 20a = 5a(2a + 4)$', '$4y^2 + 14y = 4y(y + 14)$', '$9c^2 + 15c = 3(3c^2 + 5c)$'],
    'Expand each bracket to check. $6d(3d - 2) = 18d^2 - 12d$ is right. $4y(y + 14)$ gives $56y$. In $5a(2a + 4)$ there is still a common factor $2$, and in $3(3c^2 + 5c)$ the letter $c$ is still a common factor.',
  ],
  [
    'Which expression is factorised correctly and fully?',
    '$12n^2 + 18n = 6n(2n + 3)$',
    ['$9m^2 + 6m = 3m(3m + 3)$', '$8p^2 - 20p = 2p(4p - 10)$', '$5t^2 + 10t = 5t(t + 10)$'],
    'Expand each bracket to check. $6n(2n + 3) = 12n^2 + 18n$ is right. $3m(3m + 3)$ gives $9m$ and $5t(t + 10)$ gives $50t$. In $2p(4p - 10)$ there is still a common factor $2$.',
  ],
  [
    'Which expression is factorised correctly and fully?',
    '$20k^2 - 8k = 4k(5k - 2)$',
    ['$6a^2 + 15a = 3a(2a + 15)$', '$9x^2 - 12x = 3(3x^2 - 4x)$', '$4d^2 + 6d = 4d(d + 2)$'],
    'Expand each bracket to check. $4k(5k - 2) = 20k^2 - 8k$ is right. $3a(2a + 15)$ gives $45a$, and $4d(d + 2)$ gives $8d$. In $3(3x^2 - 4x)$ the letter $x$ is still a common factor.',
  ],
  [
    'Which expression is factorised correctly and fully?',
    '$15w^2 + 25w = 5w(3w + 5)$',
    ['$16h^2 - 24h = 4h(4h - 6)$', '$7r^2 + 14r = 7r(r + 14)$', '$6e^2 - 9e = 3e(2e - 9)$'],
    'Expand each bracket to check. $5w(3w + 5) = 15w^2 + 25w$ is right. $7r(r + 14)$ gives $98r$, and $3e(2e - 9)$ gives $27e$. In $4h(4h - 6)$ there is still a common factor $2$.',
  ],
]);
q(
  '2:2-5-0c',
  1,
  [
    [8, 20],
    [15, 24],
    [7, 31],
    [12, 19],
  ],
  ([a, b]) => ({
    s: `$${a} - x + y = ${b}$\n\nHow much greater is $y$ than $x$?`,
    a: b - a,
    k: { form: 'number', comparatives: ['greater'] },
    sol: `Subtract $${a}$ from both sides: $y - x = ${b - a}$.\n\nSo $y$ is $${b - a}$ greater than $x$. You do not need to know $x$ or $y$.`,
  }),
);
q(
  '2:2-6-0b',
  1,
  [
    [46, 53],
    [-7, 3],
    [-12, -4],
    [18, 40],
  ],
  ([a, b]) => ({
    s: `$${a} < y < ${b}$ and $y$ is an integer.\n\nWork out the smallest possible value of $y$.`,
    a: a + 1,
    k: { form: 'number' },
    sol: `$y$ is greater than $${a}$, so $${a}$ itself is not allowed.\n\nThe next integer is $${a + 1}$.${a < 0 ? ` $${a - 1}$ is smaller than $${a}$, not greater.` : ''}`,
  }),
);
q(
  '2:2-6-0b',
  1,
  [
    [-2, 4],
    [-4, 2],
    [-1, 5],
    [-5, 1],
  ],
  ([a, b]) => ({
    s: 'Which inequality does the number line show?',
    m: [
      `$${a} < x \\le ${b}$`,
      `$${a} \\le x < ${b}$`,
      `$${a} < x < ${b}$`,
      `$${a} \\le x \\le ${b}$`,
    ],
    f: {
      kind: 'number_line',
      axis: { min: -6, max: 6, step: 1 },
      ranges: [{ from: { at: a, included: false }, to: { at: b, included: true } }],
    },
    c: { range: { from: a, from_included: false, to: b, to_included: true } },
    reads: true,
    sol: `An open circle means that the number is not included, so $${a} < x$. A full circle means that it is included, so $x \\le ${b}$.`,
  }),
);

// Level 8: decimals, fractions, sequences, percentages and ratio
q(
  '3:3-2-0a',
  2,
  [
    [27, 0.37, 2],
    [64, 0.58, 2],
    [125, 0.208, 3],
    [36, 0.31, 2],
  ],
  ([b, v, s]) => {
    const hits = Array.from({ length: b }, (_, i) => i + 1).filter(
      (a) => Number((a / b).toPrecision(s)) === v,
    );
    return {
      ok: hits.length === 1,
      s: `$a$ is a whole number, and $\\dfrac{a}{${b}}$ is $${v}$ correct to $${s}$ significant figures.\n\nWork out the value of $a$.`,
      a: hits[0],
      k: { form: 'number' },
      sol: `Multiply back: $${v} \\times ${b} = ${R(v * b)}$, so $a$ is close to that.\n\n$${fr(hits[0], b)} = ${(hits[0] / b).toFixed(5)}\\ldots$, which rounds to $${v}$. The whole numbers on each side of $${hits[0]}$ do not.`,
    };
  },
);
pick('4:4-3-0b', 1, [
  [
    'Which calculation has an answer greater than $20$?',
    '$20 \\div 0.4$',
    ['$20 \\times 0.4$', '$20 \\div 4$', '$20 \\times 0.99$'],
    'Dividing by a number between $0$ and $1$ makes a positive number bigger: $20 \\div 0.4 = 50$. Multiplying by a number less than $1$ makes it smaller.',
  ],
  [
    'Which calculation has an answer less than $50$?',
    '$50 \\times 0.8$',
    ['$50 \\div 0.8$', '$50 \\times 1.08$', '$50 \\div 0.08$'],
    'Multiplying by a number between $0$ and $1$ makes a positive number smaller: $50 \\times 0.8 = 40$. Dividing by such a number makes it bigger.',
  ],
  [
    'Which calculation has an answer greater than $36$?',
    '$36 \\div 0.9$',
    ['$36 \\times 0.9$', '$36 \\div 1.2$', '$36 \\times 0.09$'],
    'Dividing by a number between $0$ and $1$ makes a positive number bigger: $36 \\div 0.9 = 40$. Dividing by $1.2$, which is more than $1$, makes it smaller.',
  ],
  [
    'Which calculation has an answer less than $12$?',
    '$12 \\div 1.5$',
    ['$12 \\times 1.5$', '$12 \\div 0.5$', '$12 \\div 0.15$'],
    'Dividing by a number greater than $1$ makes a positive number smaller: $12 \\div 1.5 = 8$. Dividing by a number less than $1$ makes it bigger.',
  ],
]);
q(
  '4:4-3-0a',
  1,
  [
    [20, 0.4],
    [30, 0.3],
    [25, 0.2],
    [15, 0.8],
  ],
  ([n, d]) => ({
    s: `$w \\div ${d} = ${n}$\n\nWork out the value of $w$.`,
    a: R(n * d),
    k: { form: 'number' },
    sol: `Division is undone by multiplication: $w = ${n} \\times ${d} = ${R(n * d)}$.\n\n$w$ is smaller than $${n}$, because dividing by a number less than $1$ makes it bigger.`,
  }),
);
q(
  '4:4-3-0a',
  2,
  [
    [0.078, 0.13, 0.25],
    [0.096, 0.16, 0.25],
    [0.063, 0.09, 0.12],
    [0.108, 0.12, 0.24],
  ],
  ([m, k, c]) => ({
    s: `A piece of wire has a mass of $${m}$ kg. Each metre of the wire has a mass of $${k}$ kg. Samir cuts off $${c}$ m.\n\nHow many metres of wire are left?`,
    a: R(m / k - c),
    k: { units: ['m', 'metres'], unit_asked: true },
    sol: `Length $= ${m} \\div ${k}$. Multiply both by $${String(k).split('.')[1].length === 2 ? 100 : 10}$: $${R(m * 100)} \\div ${R(k * 100)} = ${R(m / k)}$ m.\n\nThen subtract: $${R(m / k)} - ${c} = ${R(m / k - c)}$ m.`,
  }),
);
q(
  '4:4-4-0a',
  2,
  [
    [4.5, 6],
    [2.5, 12],
    [3.5, 8],
    [4.5, 12],
  ],
  ([a, n]) => ({
    s: `Work out $${a} \\times ${a} \\times ${n}$.`,
    a: a * a * n,
    k: { form: 'number' },
    sol: `$${n} = 2 \\times 2 \\times ${n / 4}$, so double each decimal to make whole numbers.\n\n$${a} \\times ${a} \\times ${n} = ${2 * a} \\times ${2 * a} \\times ${n / 4} = ${a * a * n}$.`,
  }),
);
pick('7:7-1-0a', 1, [
  [
    'Which row shows the same number three times?',
    '$\\frac{3}{100}$, $0.03$, $3\\%$',
    [
      '$\\frac{3}{10}$, $0.03$, $3\\%$',
      '$\\frac{3}{100}$, $0.3$, $3\\%$',
      '$\\frac{3}{100}$, $0.03$, $30\\%$',
    ],
    '$\\frac{3}{100} = 3 \\div 100 = 0.03$, and $0.03 \\times 100 = 3$, so it is $3\\%$. $0.3$ is $30\\%$.',
  ],
  [
    'Which row shows the same number three times?',
    '$\\frac{9}{20}$, $0.45$, $45\\%$',
    [
      '$\\frac{9}{20}$, $0.45$, $4.5\\%$',
      '$\\frac{4}{5}$, $0.45$, $45\\%$',
      '$\\frac{9}{20}$, $0.9$, $45\\%$',
    ],
    '$\\frac{9}{20} = \\frac{45}{100} = 0.45$, which is $45\\%$. To change a decimal to a percentage, multiply by $100$, not by $10$.',
  ],
  [
    'Which row shows the same number three times?',
    '$\\frac{3}{2}$, $1.5$, $150\\%$',
    [
      '$\\frac{3}{2}$, $1.5$, $15\\%$',
      '$\\frac{1}{5}$, $1.5$, $150\\%$',
      '$\\frac{3}{2}$, $0.15$, $15\\%$',
    ],
    '$\\frac{3}{2} = 3 \\div 2 = 1.5$, and $1.5 \\times 100 = 150$, so it is $150\\%$. A number greater than $1$ is more than $100\\%$.',
  ],
  [
    'Which row shows the same number three times?',
    '$\\frac{1}{8}$, $0.125$, $12.5\\%$',
    [
      '$\\frac{1}{8}$, $0.18$, $18\\%$',
      '$\\frac{1}{8}$, $0.125$, $1.25\\%$',
      '$\\frac{1}{8}$, $0.8$, $80\\%$',
    ],
    '$1 \\div 8 = 0.125$, and $0.125 \\times 100 = 12.5$, so it is $12.5\\%$. The digits of the fraction are not the digits of the decimal.',
  ],
]);
q(
  '7:7-1-0b',
  2,
  [
    [1, 6],
    [1, 3],
    [2, 3],
    [5, 6],
  ],
  ([a, b]) => ({
    s: `$${fr(a, b)} = ${(Math.floor((a / b) * 1000) / 1000).toFixed(3)}\\ldots$ and the last digit repeats for ever.\n\nUse this to write $${fr(a, 10 * b)}$ as a decimal. Give your answer correct to $3$ decimal places.`,
    a: a / b / 10,
    k: { decimal_places: 3, form: 'decimal' },
    sol: `$${fr(a, 10 * b)}$ is $${fr(a, b)} \\div 10$, so every digit moves one place to the right: $${(Math.floor((a / b) * 1000) / 10000).toFixed(4)}\\ldots$\n\nCorrect to $3$ decimal places this is $${(a / b / 10).toFixed(3)}$.`,
  }),
);
q(
  '9:9-1-0a',
  3,
  [
    [2, 65],
    [3, 60],
    [2, 45],
    [4, 51],
  ],
  ([r, t]) => {
    const a = t / (1 + r * r);
    return {
      s: `The rule of a sequence from term to term is "multiply by ${r}". The sum of the first term and the third term is $${t}$.\n\nWork out the sum of the first two terms.`,
      a: a * (1 + r),
      k: { form: 'number' },
      sol: `Call the first term $a$. The next terms are $${r}a$ and $${r * r}a$.\n\n$a + ${r * r}a = ${t}$, so $${1 + r * r}a = ${t}$ and $a = ${a}$.\n\nThe first two terms are $${a}$ and $${r * a}$, and their sum is $${a * (1 + r)}$.`,
    };
  },
);
q(
  '9:9-1-0b',
  2,
  [
    [2, 3, 2, 2, 3],
    [4, 6, 3, 1, 2],
    [5, 4, 3, 2, 4],
    [1, 5, 4, 3, 2],
  ],
  ([a, d, m, p, v]) => ({
    s: `A sequence begins $${[0, 1, 2, 3].map((i) => a + i * d).join(', \\; ')}$\n\nEach term is multiplied by $${m}$, then $${p}$ is added, and then the result is divided by $${v}$. This makes a new sequence.\n\nBy how much does the new sequence go up from term to term?`,
    a: (d * m) / v,
    k: { form: 'number' },
    sol: `The first sequence goes up by $${d}$.\n\nMultiplying by $${m}$ makes the steps $${m}$ times as big: $${d * m}$. Adding $${p}$ moves every term by the same amount, so the steps do not change. Dividing by $${v}$ gives $${d * m} \\div ${v} = ${(d * m) / v}$.`,
  }),
);
/** Shapes in a row that share sides: pattern n has m * n of them. */
const sticks = (s, m) => ({
  kind: 'pattern',
  pattern: { form: 'sticks', sides: s, counts: [m, 2 * m, 3 * m] },
});
q(
  '9:9-2-0a',
  2,
  [
    [3, 1, 20],
    [4, 1, 15],
    [6, 1, 12],
    [3, 2, 25],
  ],
  ([s, m, n]) => {
    const d = (s - 1) * m;
    return {
      s: `The patterns are made from matchsticks. The next patterns grow in the same way.\n\nHow many matchsticks are in Pattern $${n}$?`,
      a: d * n + 1,
      k: { units: ['matchsticks', 'sticks'] },
      f: sticks(s, m),
      c: { measure: 'pattern_term', at: n },
      sol: `Pattern $1$ has $${d + 1}$ matchsticks and Pattern $2$ has $${2 * d + 1}$, so each step adds $${d}$.\n\nPattern $n$ has $${d}n + 1$ matchsticks, so Pattern $${n}$ has $${d} \\times ${n} + 1 = ${d * n + 1}$. Shapes that touch share a side, so do not count that side twice.`,
    };
  },
);
q(
  '9:9-3-0b',
  2,
  [
    [4, 1],
    [3, 2],
    [6, 1],
    [3, 1],
  ],
  ([s, m]) => {
    const d = (s - 1) * m;
    return {
      s: 'The patterns are made from matchsticks. The next patterns grow in the same way.\n\nWrite an expression for the number of matchsticks in Pattern $n$.',
      e: [`${d}n+1`],
      k: { form: 'formula' },
      f: sticks(s, m),
      c: { pattern_rule: { times: d, plus: 1 } },
      reads: true,
      sol: `Pattern $1$ has $${d + 1}$ matchsticks and Pattern $2$ has $${2 * d + 1}$. Each step adds $${d}$, so the rule starts with $${d}n$.\n\nFor $n = 1$ that gives $${d}$, which is $1$ too few. The expression is $${d}n + 1$.`,
    };
  },
);
q(
  '9:9-3-0a',
  2,
  [
    [2, 10],
    [3, 9],
    [4, 8],
    [5, 12],
  ],
  ([k, n]) => ({
    s: `Look at the pattern in these calculations.\n\n$${1 + k}^2 - 1^2 = ${2 * k + k * k}$\n\n$${2 + k}^2 - 2^2 = ${4 * k + k * k}$\n\n$${3 + k}^2 - 3^2 = ${6 * k + k * k}$\n\nWork out the answer of the $${n}$th calculation.`,
    a: 2 * k * n + k * k,
    k: { form: 'number' },
    sol: `The answers go up by $${2 * k}$ each time, from $${2 * k + k * k}$.\n\nThe $${n}$th answer is $${2 * k + k * k} + ${n - 1} \\times ${2 * k} = ${2 * k * n + k * k}$. Check: $${n + k}^2 - ${n}^2 = ${2 * k * n + k * k}$.`,
  }),
);
q(
  '9:9-3-0c',
  1,
  [
    [22, 5, -23, -20, -24, -30],
    [19, 4, -21, -20, -23, -18],
    [25, 6, -17, -15, -20, -25],
    [16, 7, -26, -20, -28, -30],
  ],
  ([a, d, r, ...w]) => ({
    ok: (a - r) % d === 0 && w.every((x) => (a - x) % d !== 0),
    s: `A sequence begins $${a}, \\; ${a - d}, \\; ${a - 2 * d}, \\; ${a - 3 * d}$ and goes on in the same way.\n\nWhich of these numbers is in the sequence?`,
    m: [r, ...w].map((x) => `$${x}$`),
    sol: `The sequence goes down by $${d}$ from $${a}$, so the distance from $${a}$ must be a multiple of $${d}$.\n\n$${a} - (${r}) = ${a - r} = ${(a - r) / d} \\times ${d}$, so $${r}$ is in it. The other distances are not multiples of $${d}$.`,
  }),
);
q(
  '9:9-4-0a',
  1,
  [
    [8, 17],
    [5, 14],
    [8, 2],
    [9, 4],
  ],
  ([a, b]) => ({
    s: `A function machine subtracts $${a}$ and then adds $${b}$. Another machine does the same thing in one step: it adds a number.\n\nWhich number does it add?`,
    a: b - a,
    k: { form: 'number' },
    sol: `Subtracting $${a}$ and adding $${b}$ together is $-${a} + ${b} = ${b - a}$.${b < a ? ` Adding $${b - a}$ is the same as subtracting $${a - b}$.` : ''}`,
  }),
);
const minus = (n) => String(n).replace('-', '−');
q(
  '9:9-4-0c',
  3,
  [
    [6, 1, 70],
    [3, 4, 50],
    [4, -1, 60],
    [5, 2, 40],
  ],
  ([m, c, n]) => ({
    s: 'The table shows inputs and outputs of a linear function.\n\nWork out the input that gives the last output.',
    a: n,
    k: { form: 'number' },
    f: {
      kind: 'table',
      rows: [
        ['Input', 'Output'],
        ...[1, 2, 7].map((x) => [`${x}`, minus(m * x + c)]),
        [null, `${m * n + c}`],
      ],
    },
    c: { by_eye: `(${m * n + c} - (${c})) / ${m} = ${n}` },
    sol: `When the input goes up by $1$ the output goes up by $${m}$, so the function multiplies by $${m}$. From $1$ you get $${m + c}$, so it then ${c < 0 ? 'subtracts' : 'adds'} $${Math.abs(c)}$.\n\nGo back from $${m * n + c}$: $${m * n + c} ${sg(-c)} = ${m * n}$ and $${m * n} \\div ${m} = ${n}$.`,
  }),
);
q(
  '10:10-1-0a',
  2,
  [
    [80, 108, 111, 4],
    [50, 61, 63, 5],
    [200, 262, 270, 4],
    [60, 81, 84, 6],
  ],
  ([n, lo, hi, k]) => {
    const hits = Array.from({ length: 99 }, (_, i) => i + 1).filter(
      (a) => a % k === 0 && n * (1 + a / 100) > lo && n * (1 + a / 100) < hi,
    );
    return {
      ok: hits.length === 1,
      s: `$${n}$ is increased by $a\\%$. The result is between $${lo}$ and $${hi}$. $a$ is a multiple of $${k}$.\n\nWork out the value of $a$.`,
      a: hits[0],
      k: { units: ['%'] },
      sol: `The increase is between $${lo - n}$ and $${hi - n}$.\n\nAs percentages of $${n}$ these are $${R(((lo - n) / n) * 100)}\\%$ and $${R(((hi - n) / n) * 100)}\\%$. The only multiple of $${k}$ between them is $${hits[0]}$.`,
    };
  },
);
q(
  '10:10-1-0a',
  1,
  [
    [400, 35],
    [250, 12],
    [600, 15],
    [80, 45],
  ],
  ([n, p]) => ({
    s: `A mass of $${n}$ kg goes down by $${p}\\%$.\n\nBy how many kilograms does it go down?`,
    a: (n * p) / 100,
    k: { units: ['kg'], unit_asked: true },
    sol: `The question asks for the change, not for the new mass.\n\n$${p}\\%$ of $${n}$ is $${n} \\times ${p / 100} = ${(n * p) / 100}$ kg.`,
  }),
);
q(
  '11:11-1-0b',
  2,
  [
    [8, 3],
    [4, -3],
    [3, 8],
    [6, -5],
  ],
  ([m, c]) => ({
    s: 'The points in the table are all on one straight line.\n\nWork out the missing value of $y$.',
    a: 14 * m + c,
    k: { form: 'number' },
    f: {
      kind: 'table',
      rows: [['x', 'y'], ...[5, 6, 7, 11].map((x) => [`${x}`, `${m * x + c}`]), ['14', null]],
    },
    c: { by_eye: `${11 * m + c} + 3*${m} = ${14 * m + c}` },
    sol: `When $x$ goes up by $1$, $y$ goes up by $${m}$.\n\nFrom $x = 11$ to $x = 14$ is $3$ steps: $${11 * m + c} + 3 \\times ${m} = ${14 * m + c}$. Do not add $${m}$ only once.`,
  }),
);
pick('11:11-1-0b', 1, [
  [
    '$x$ is positive. In which function does $y$ go down when $x$ goes up?',
    '$y = 50 - x$',
    ['$y = x + 3$', '$y = 5x$', '$y = \\frac{x}{2}$'],
    'Try two values. For $x = 1$ and $x = 2$, $50 - x$ gives $49$ and then $48$: it goes down, because more is taken away. The other three go up.',
  ],
  [
    '$x$ is positive. In which function does $y$ go up when $x$ goes up?',
    '$y = 4x - 9$',
    ['$y = 9 - 4x$', '$y = \\frac{12}{x}$', '$y = -x$'],
    'Try two values. For $x = 1$ and $x = 2$, $4x - 9$ gives $-5$ and then $-1$: it goes up. The other three go down.',
  ],
  [
    '$x$ is positive. In which function does $y$ go down when $x$ goes up?',
    '$y = \\frac{20}{x}$',
    ['$y = \\frac{x}{20}$', '$y = x - 20$', '$y = 20x$'],
    'Try two values. For $x = 1$ and $x = 2$, $\\frac{20}{x}$ gives $20$ and then $10$: dividing by a larger number gives less. The other three go up.',
  ],
  [
    '$x$ is positive. In which function does $y$ go up when $x$ goes up?',
    '$y = x^2 - 6$',
    ['$y = 6 - x$', '$y = 1 - 3x$', '$y = \\frac{6}{x}$'],
    'Try two values. For $x = 1$ and $x = 2$, $x^2 - 6$ gives $-5$ and then $-2$: it goes up. The other three go down.',
  ],
]);
q(
  '11:11-2-0a',
  1,
  [
    [5, 2, 11],
    [7, 3, 19],
    [4, 5, 29],
    [9, 4, 17],
  ],
  ([c, m, y]) => ({
    s: `The point $P$ is on the line $y = ${c} - ${m}x$. Its $y$-coordinate is $${y}$.\n\nWork out its $x$-coordinate.`,
    a: (c - y) / m,
    k: { form: 'number' },
    sol: `Put $y = ${y}$ into the equation: $${y} = ${c} - ${m}x$.\n\n$${m}x = ${c} - ${y} = ${c - y}$, so $x = ${(c - y) / m}$.`,
  }),
);
q(
  '12:12-1-0a',
  2,
  [
    [29, 3, 7, 5],
    [17, 3, 4, 6],
    [19, 4, 3, 5],
    [13, 6, 5, 8],
  ],
  ([g, a, b, c]) => ({
    s: `Write the ratio $${g * a} : ${g * b} : ${g * c}$ in its simplest form.`,
    e: [`${a}:${b}:${c}`],
    k: { form: 'ratio' },
    sol: `Find a number that divides all three. The differences between them help: $${g}$ works.\n\n$${g * a} \\div ${g} = ${a}$, $${g * b} \\div ${g} = ${b}$, $${g * c} \\div ${g} = ${c}$, so the ratio is $${a} : ${b} : ${c}$.`,
  }),
);
q(
  '12:12-3-0a',
  1,
  [
    [3, 7],
    [3, 8],
    [4, 7],
    [1, 8],
  ],
  ([a, b]) => {
    const x = frac(a, a + b);
    return {
      s: `Ali and Karim share some money in the ratio $${a} : ${b}$.\n\nWhat fraction of the money does Ali get?`,
      a: x.a,
      k: x.k,
      sol: `There are $${a} + ${b} = ${a + b}$ equal parts, and Ali gets $${a}$ of them: $${x.text}$.\n\n$${fr(a, b)}$ compares Ali with Karim, not with all of the money.`,
    };
  },
);
q(
  '12:12-3-0b',
  1,
  [
    [2, 7, 5, 3, 9, 4],
    [3, 7, 5, 4, 2, 1],
    [4, 9, 8, 3, 6, 5],
    [2, 3, 9, 7, 4, 1],
  ],
  ([a, b, c, d, e, f]) => ({
    s: "Mona and Dina share some apples. Mona gets less than half of them.\n\nWhich could be the ratio of Mona's share to Dina's share?",
    m: [`$${a} : ${b}$`, `$${c} : ${d}$`, `$${e} : ${f}$`, '$1 : 1$'],
    sol: `Mona gets less than half when her part of the ratio is the smaller one. Her part comes first: $${a} : ${b}$.\n\n$1 : 1$ gives her exactly half.`,
  }),
);

// Level 9
q(
  '101:1-1-0b',
  2,
  [
    [7, 8],
    [2, 3],
    [3, 4],
    [4, 5],
  ],
  ([a, b]) => ({
    s: `$x$ is a whole number and $${a} < \\sqrt[3]{x} < ${b}$.\n\nHow many possible values of $x$ are there?`,
    a: b ** 3 - a ** 3 - 1,
    k: { units: ['values'] },
    sol: `Cube all three parts: $${a ** 3} < x < ${b ** 3}$.\n\nThe whole numbers go from $${a ** 3 + 1}$ to $${b ** 3 - 1}$. That is $${b ** 3 - 1} - ${a ** 3} = ${b ** 3 - a ** 3 - 1}$ numbers. $${a ** 3}$ and $${b ** 3}$ are not included.`,
  }),
);
q(
  '102:2-1-0a',
  2,
  [
    [7, 1, 3, 1],
    [5, 1, 3, 2],
    [2, -1, 4, 4],
    [3, 2, 3, 1],
  ],
  ([k, c, p, n]) => ({
    s: `Work out the value of $${k}(n ${sg(c)})^${p}$ when $n = ${n}$.`,
    a: k * (n + c) ** p,
    k: { form: 'number' },
    sol: `Work out the bracket, then the power, then multiply.\n\n$${n} ${sg(c)} = ${n + c}$ and $${n + c}^${p} = ${(n + c) ** p}$.\n\n$${k} \\times ${(n + c) ** p} = ${k * (n + c) ** p}$. Do not multiply by $${k}$ before the power.`,
  }),
);
q(
  '102:2-3-0a',
  1,
  [
    ['w', 5, 10],
    ['y', 3, 12],
    ['m', 4, 20],
    ['p', 2, 14],
  ],
  ([l, n, t]) => ({
    s: `$(${l}^k)^${n} = ${l}^{${t}}$\n\nWork out the value of $k$.`,
    a: t / n,
    k: { form: 'number' },
    sol: `For a power of a power, multiply the indices: $k \\times ${n} = ${t}$, so $k = ${t / n}$. $${t} - ${n}$ would be right only for a multiplication of powers.`,
  }),
);
q(
  '102:2-4-0a',
  3,
  [
    [7, 5, 12],
    [4, 2, 9],
    [6, 5, 9],
    [3, 1, 8],
  ],
  ([k, p, r]) => {
    const a = r - p;
    const b = p * r - k * k;
    return {
      s: `$(x - ${k})(x + ${k}) + ax = (x - ${p})(x + ${r}) + b$ is true for every value of $x$. $a$ and $b$ are integers.\n\nWork out the value of $a + b$.`,
      a: a + b,
      k: { form: 'number' },
      sol: `Expand both sides.\n\nLeft: $x^2 - ${k * k} + ax$. Right: $x^2 + ${a}x - ${p * r} + b$.\n\nThe terms in $x$ give $a = ${a}$. The numbers give $-${k * k} = -${p * r} + b$, so $b = ${b}$.\n\n$a + b = ${a + b}$.`,
    };
  },
);
pick('102:2-6-0b', 1, [
  [
    '$g^2 + t = k^2$ and $g$ is positive.\n\nWhich rearrangement makes $g$ the subject?',
    '$g = \\sqrt{k^2 - t}$',
    ['$g = k - \\sqrt{t}$', '$g = k - t$', '$g = \\sqrt{k^2 + t}$'],
    'Subtract $t$ from both sides: $g^2 = k^2 - t$. Then take the square root of the whole right side. $\\sqrt{k^2 - t}$ is not $k - \\sqrt{t}$.',
  ],
  [
    '$s = \\frac{a^2}{3}$ and $a$ is positive.\n\nWhich rearrangement makes $a$ the subject?',
    '$a = \\sqrt{3s}$',
    ['$a = 3\\sqrt{s}$', '$a = \\sqrt{\\frac{s}{3}}$', '$a = \\frac{3s}{2}$'],
    'Multiply both sides by $3$: $3s = a^2$. Then take the square root of the whole left side. $\\sqrt{3s}$ is not $3\\sqrt{s}$.',
  ],
  [
    '$c = 4d^2$ and $d$ is positive.\n\nWhich rearrangement makes $d$ the subject?',
    '$d = \\sqrt{\\frac{c}{4}}$',
    ['$d = \\frac{\\sqrt{c}}{4}$', '$d = \\frac{c}{8}$', '$d = \\sqrt{c - 4}$'],
    'Only $d$ is squared, so divide by $4$ first: $d^2 = \\frac{c}{4}$. Then take the square root of the whole fraction.',
  ],
  [
    '$k = \\sqrt{n - 4}$\n\nWhich rearrangement makes $n$ the subject?',
    '$n = k^2 + 4$',
    ['$n = (k + 4)^2$', '$n = k^2 - 4$', '$n = \\sqrt{k + 4}$'],
    'The $4$ is under the root, so square both sides first: $k^2 = n - 4$. Then add $4$ to both sides: $n = k^2 + 4$.',
  ],
]);
q(
  '102:2-6-0b',
  3,
  [
    [1, 3],
    [1, 2],
    [2, 3],
    [1, 5],
  ],
  ([a, b]) => {
    // b(t - y) = a(t + y)
    const x = (a + b) / (b - a);
    return {
      s: `$t - y = ${fr(a, b)}(t + y)$\n\nWrite $t$ in terms of $y$. Give your answer in its simplest form.`,
      e: [`${x}y`],
      k: { form: 'simplest' },
      sol: `Multiply both sides by $${b}$: $${b}(t - y) = ${co(a, '')}${a === 1 ? 't + y' : '(t + y)'}$.\n\nExpand and collect the terms in $t$: $${co(b - a, 't')} = ${a + b}y$.\n\nSo $t = ${x}y$. Multiply both terms of the left bracket by $${b}$.`,
    };
  },
);
q(
  '103:3-1-0a',
  1,
  [
    [5, 36, -3],
    [2, 47, -3],
    [4, 31, -2],
    [2, 58, -1],
  ],
  ([a, n, b]) => ({
    s: `Work out $10^${a} \\times ${n} \\times 10^{${b}}$. Give your answer as an ordinary number.`,
    a: R(n * 10 ** (a + b)),
    k: { form: 'number' },
    sol: `Put the powers of $10$ together: $10^${a} \\times 10^{${b}} = 10^{${a + b}}$.\n\n$${n} \\times 10^{${a + b}} = ${R(n * 10 ** (a + b))}$.`,
  }),
);
pick('103:3-1-0a', 1, [
  [
    '$n$ is a positive number. Which statement is true?',
    '$n \\div 10^3$ is smaller than $n$',
    [
      '$n \\div 10^2$ is $20$ times smaller than $n$',
      '$n \\times 10^1$ is equal to $n$',
      '$n \\times 10^4$ is $40$ times bigger than $n$',
    ],
    '$10^3 = 1000$, and dividing a positive number by $1000$ makes it smaller. $10^2$ is $100$, not $20$, and $10^1$ is $10$.',
  ],
  [
    '$n$ is a positive number. Which statement is true?',
    '$n \\times 10^{-2}$ is $100$ times smaller than $n$',
    [
      '$n \\times 10^{-2}$ is a negative number',
      '$n \\times 10^0$ is $10$ times bigger than $n$',
      '$n \\div 10^{-1}$ is smaller than $n$',
    ],
    '$10^{-2} = \\frac{1}{100}$, so $n$ becomes $100$ times smaller, but it stays positive. $10^0 = 1$ changes nothing. Dividing by $10^{-1} = 0.1$ makes $n$ bigger.',
  ],
  [
    '$n$ is a positive number. Which statement is true?',
    '$n \\times 10^4$ is $10\\,000$ times bigger than $n$',
    [
      '$n \\times 10^0$ is equal to $0$',
      '$n \\div 10^2$ is $2$ times smaller than $n$',
      '$n \\times 10^{-1}$ is bigger than $n$',
    ],
    '$10^4 = 10\\,000$. $10^0$ is $1$, so $n \\times 10^0$ is $n$, not $0$. $10^{-1} = 0.1$ makes $n$ smaller.',
  ],
  [
    '$n$ is a positive number. Which statement is true?',
    '$n \\div 10^{-3}$ is bigger than $n$',
    [
      '$n \\div 10^{-3}$ is a negative number',
      '$n \\times 10^3$ is $30$ times bigger than $n$',
      '$n \\div 10^0$ is equal to $0$',
    ],
    '$10^{-3} = 0.001$, and dividing by a number between $0$ and $1$ makes $n$ bigger. $10^3$ is $1000$, not $30$, and $n \\div 1 = n$.',
  ],
]);
q(
  '104:4-1-0a',
  3,
  [
    [3, 17, 8, 13],
    [4, 9, 6, 5],
    [3, 14, 5, 4],
    [6, 5, 9, 16],
  ],
  ([a, b, c, d]) => {
    const x = (b + d) / (c - a);
    return {
      s: `One box holds $(${a}x + ${b})$ pencils. Another box holds $(${c}x - ${d})$ pencils. Both boxes hold the same number of pencils.\n\nHow many pencils are in each box?`,
      a: a * x + b,
      k: { units: ['pencils'] },
      sol: `Make the two expressions equal: $${a}x + ${b} = ${c}x - ${d}$.\n\n$${b + d} = ${c - a}x$, so $x = ${x}$.\n\nThe question asks for the pencils: $${a} \\times ${x} + ${b} = ${a * x + b}$.`,
    };
  },
);
q(
  '104:4-1-0a',
  3,
  [
    [14, 5.5, 26, 3.5],
    [10, 6, 25, 3.5],
    [15, 5, 39, 2],
    [8, 7.5, 38, 1.5],
  ],
  ([a, m, b, n]) => ({
    s: `Taxi A costs $${a}$ pounds and $${m}$ pounds for each kilometre. Taxi B costs $${b}$ pounds and $${n}$ pounds for each kilometre. For one distance the two taxis cost the same.\n\nWork out this distance in kilometres.`,
    a: (b - a) / (m - n),
    k: { units: ['km', 'kilometres'], unit_asked: true },
    sol: `Call the distance $d$ km: $${a} + ${m}d = ${b} + ${n}d$.\n\n$${R(m - n)}d = ${b - a}$, so $d = ${(b - a) / (m - n)}$.\n\nCheck: both cost $${a + (m * (b - a)) / (m - n)}$ pounds.`,
  }),
);
q(
  '104:4-1-0a',
  2,
  [
    [5, 21],
    [3, 10],
    [5, 18],
    [2, 14],
  ],
  ([a, c]) => ({
    s: `$${a}x = ${c} - px$\n\n$p$ and $x$ are both positive integers.\n\nWork out the greatest possible value of $p$.`,
    a: c - a,
    k: { form: 'number' },
    sol: `Collect the terms in $x$: $(${a} + p)x = ${c}$.\n\n$p$ is greatest when $x$ is smallest, and the smallest positive integer is $x = 1$. Then $${a} + p = ${c}$ and $p = ${c - a}$.`,
  }),
);
q(
  '104:4-2-0a',
  4,
  [
    [3, -4, 2, 5, 1, 5],
    [3, 1, 2, 5, 6, 2],
    [2, 5, 3, 5, 18, 3],
    [5, -4, 2, 7, 1, 6],
  ],
  ([m, c, k, n, d, p]) => {
    const x = (d - k * c) / (k * m - n);
    const y = m * x + c;
    return {
      s: `$y = ${m}x ${sg(c)}$\n\n$${k}y = ${n}x + ${d}$\n\nWork out the value of $${p}x - y$.`,
      a: p * x - y,
      k: { form: 'number' },
      sol: `Put the first equation into the second: $${k}(${m}x ${sg(c)}) = ${n}x + ${d}$.\n\n$${k * m}x ${sg(k * c)} = ${n}x + ${d}$, so $${co(k * m - n, 'x')} = ${d - k * c}$${k * m - n === 1 ? '' : ` and $x = ${x}$`}.\n\n$y = ${m} \\times ${x} ${sg(c)} = ${y}$.\n\n$${p}x - y = ${p * x} - ${y} = ${p * x - y}$.`,
    };
  },
);
q(
  '104:4-3-0c',
  2,
  [
    [-6, 3, 21],
    [-9, 3, 15],
    [-10, 5, 15],
    [-12, 2, 8],
  ],
  ([a, m, b]) => ({
    s: `$n$ is an integer and $${a} < ${m}n \\le ${b}$.\n\nHow many possible values of $n$ are there?`,
    a: b / m - a / m,
    k: { units: ['values'] },
    sol: `Divide all three parts by $${m}$: $${a / m} < n \\le ${b / m}$.\n\n$${a / m}$ is not included and $${b / m}$ is, so $n$ goes from $${a / m + 1}$ to $${b / m}$. That is $${(b - a) / m}$ values. Do not forget $0$.`,
  }),
);
q(
  '108:8-3-0a',
  1,
  [
    [7, 3, 5],
    [8, 5, 3],
    [9, 4, 7],
    [11, 6, 4],
  ],
  ([a, b, c]) => ({
    s: `Work out $${fr(a, b)} \\times ${2 * c} \\times ${fr(b, 2 * a)}$.`,
    a: c,
    k: { form: 'number' },
    sol: `Cancel before you multiply. The $${b}$ on the top and bottom cancel, and $${fr(a, 2 * a)} = ${fr(1, 2)}$.\n\n$${2 * c} \\times ${fr(1, 2)} = ${c}$.`,
  }),
);
q(
  '108:8-5-0a',
  2,
  [
    [3.5, 2, 7],
    [1.5, 3, 8],
    [2.5, 5, 9],
    [4.5, 3, 5],
  ],
  ([x, a, b]) => ({
    s: `Work out $${x} \\div ${fr(a, b)}$. Give your answer as a fraction or a decimal.`,
    a: R((x * b) / a),
    k: {
      form: 'number',
      allow_fraction: true,
      written_as: ['decimal', 'fraction', 'mixed_number'],
    },
    sol: `Write the decimal as a fraction: $${x} = ${fr(2 * x, 2)}$.\n\nTo divide by a fraction, multiply by it turned over: $${fr(2 * x, 2)} \\times ${fr(b, a)} = ${fr(2 * x * b, 2 * a)} = ${R((x * b) / a)}$.`,
  }),
);
q(
  '109:9-1-0a',
  2,
  [
    [-0.6, 0.3, 14],
    [0.4, 1.5, 10],
    [-1.2, 2.5, 8],
    [0.9, 0.2, 40],
  ],
  ([a, d, n]) => ({
    s: `The first term of a sequence is $${a}$. The rule from term to term is "multiply by $-1$ and then add $${d}$".\n\nWork out the sum of the first $${n}$ terms.`,
    a: R((n / 2) * d),
    k: { form: 'number' },
    sol: `The first terms are $${a}, \\; ${R(d - a)}, \\; ${a}, \\; ${R(d - a)}$. They repeat in pairs.\n\nEach pair has the sum $${a} + ${R(d - a) < 0 ? `(${R(d - a)})` : R(d - a)} = ${d}$. There are $${n / 2}$ pairs, so the sum is $${n / 2} \\times ${d} = ${R((n / 2) * d)}$.`,
  }),
);
q(
  '109:9-2-0a',
  2,
  [
    [26, 4.5, 9],
    [18, 1.5, 14],
    [30, 3.5, 11],
    [12, 0.8, 20],
  ],
  ([a, d, n]) => ({
    s: `The first term of a sequence is $${a}$. The rule from term to term is "subtract $${d}$".\n\nWork out the $${n}$th term.`,
    a: R(a - (n - 1) * d),
    k: { form: 'number' },
    sol: `From the first term to the $${n}$th term there are $${n - 1}$ steps, not $${n}$.\n\n$${a} - ${n - 1} \\times ${d} = ${a} - ${R((n - 1) * d)} = ${R(a - (n - 1) * d)}$.`,
  }),
);
q(
  '109:9-2-0c',
  1,
  [
    [12, 8],
    [-3, 9],
    [10, 6],
    [-11, 5],
  ],
  ([c, n]) => ({
    s: `The $n$th term of a sequence is $n^2 ${sg(c)}$.\n\nWork out the $${n}$th term.`,
    a: n * n + c,
    k: { form: 'number' },
    sol: `Put $n = ${n}$ into the rule: $${n}^2 ${sg(c)} = ${n * n} ${sg(c)} = ${n * n + c}$. $${n}^2$ is $${n} \\times ${n}$, not $${n} \\times 2$.`,
  }),
);
q('109:9-2-0c', 1, [[1], [3], [-1], [5]], ([c]) => ({
  s: `Here are the first five terms of a sequence.\n\n$${[1, 2, 3, 4, 5].map((n) => n ** 3 + c).join(', \\; ')}$\n\nWrite an expression for the $n$th term.`,
  e: [`n^3${c < 0 ? c : `+${c}`}`],
  k: { form: 'formula' },
  sol: `The terms grow very fast, so compare them with the cube numbers $1, 8, 27, 64, 125$.\n\nEach term is $${Math.abs(c)}$ ${c < 0 ? 'less' : 'more'} than a cube number, so the $n$th term is $n^3 ${sg(c)}$.`,
}));
q(
  '109:9-3-0a',
  2,
  [
    [6, 5],
    [4, 7],
    [3, 9],
    [2, 8],
  ],
  ([k, a]) => ({
    s: `A function is $y = ${k}x^2$. When the input is the negative integer $a$, the output is $${k * a * a}$.\n\nWork out the output when the input is $a + 1$.`,
    a: k * (a - 1) ** 2,
    k: { form: 'number' },
    sol: `$x^2 = ${k * a * a} \\div ${k} = ${a * a}$. $a$ is negative, so $a = -${a}$.\n\nThen $a + 1 = -${a - 1}$, not $-${a + 1}$. The output is $${k} \\times (-${a - 1})^2 = ${k * (a - 1) ** 2}$.`,
  }),
);
q(
  '110:10-2-0a',
  1,
  [
    [2, 3, 3, 2],
    [3, 4, 2, 5],
    [5, 2, 4, -3],
    [4, 3, -2, 5],
  ],
  ([a, b, x, y]) => ({
    s: `The point $(${x}, ${y})$ is on the line $${a}x + ${b}y = k$.\n\nWork out the value of $k$.`,
    a: a * x + b * y,
    k: { form: 'number' },
    sol: `The coordinates fit the equation, so put them in: $${a} \\times ${x < 0 ? `(${x})` : x} + ${b} \\times ${y < 0 ? `(${y})` : y} = ${a * x + b * y}$.`,
  }),
);
q(
  '111:11-2-0b',
  2,
  [
    [4, 27, 9],
    [4, 15, 6],
    [6, 20, 8],
    [5, 28, 7],
  ],
  ([a, h, b]) => ({
    s: `$${a}$ electricians need $${h}$ hours for a job. All electricians work at the same speed.\n\nHow many hours do $${b}$ electricians need for the same job?`,
    a: (a * h) / b,
    k: { units: ['hours', 'h'], unit_asked: true },
    sol: `The job is $${a} \\times ${h} = ${a * h}$ hours of work for one electrician.\n\nShare it among $${b}$: $${a * h} \\div ${b} = ${(a * h) / b}$ hours. More workers need less time.`,
  }),
);
