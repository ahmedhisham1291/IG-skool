// Exam questions for chapters 1 to 4 of Level 9.
import { MONEY, R, co, fr, frac, q, sg, sq } from '../lib.mjs';
const sf = (n) => {
  const e = Math.floor(Math.log10(Math.abs(n)) + 1e-12);
  return [R(n / 10 ** e), e];
};
const tex = (n) => {
  const [m, e] = sf(n);
  return `${m} \\times 10^{${e}}`;
};
const big = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\\,');

// 1 Number and calculation
q(
  '101:1-1-0a',
  1,
  [
    ['\\sqrt{10}', ['\\sqrt{16}', '\\frac{4}{7}', '0.12']],
    ['2\\pi', ['\\sqrt{81}', '-4.5', '\\frac{5}{9}']],
    ['\\sqrt[3]{9}', ['\\sqrt[3]{8}', '3.14', '-\\frac{2}{3}']],
    ['\\sqrt{50}', ['\\sqrt{49}', '0.7', '\\sqrt[3]{27}']],
  ],
  ([r, w]) => ({
    s: 'Which of these numbers is irrational?',
    m: [r, ...w].map((x) => `$${x}$`),
    sol: 'A rational number can be written as a fraction of two integers. A square root or cube root is rational only when it works out exactly.\n\nFractions, decimals that end, and exact roots are all rational. The roots that do not work out, and $\\pi$, are irrational.',
  }),
);
q('101:1-1-0b', 1, [[30], [53], [90], [130]], ([n]) => ({
  s: `$\\sqrt{${n}}$ lies between two whole numbers that are next to each other.\n\nWrite down the smaller one.`,
  a: Math.floor(Math.sqrt(n)),
  sol: `Find the square numbers on each side of $${n}$.\n\n$${Math.floor(Math.sqrt(n)) ** 2} < ${n} < ${(Math.floor(Math.sqrt(n)) + 1) ** 2}$, so the root lies between $${Math.floor(Math.sqrt(n))}$ and $${Math.floor(Math.sqrt(n)) + 1}$.`,
}));
q(
  '101:1-1-0b',
  1,
  [
    [70, 4],
    [120, 5],
    [30, 3],
    [200, 6],
  ],
  ([n, r]) => ({
    s: `Which whole number is closest to $\\sqrt[3]{${n}}$?`,
    m: [r, r - 1, 2 * r, Math.round(n / 3)].map((x) => `$${x}$`),
    sol: `Compare with cube numbers.\n\n$${r - 1}^3 = ${(r - 1) ** 3}$, $${r}^3 = ${r ** 3}$ and $${r + 1}^3 = ${(r + 1) ** 3}$. The nearest to $${n}$ is $${r ** 3}$. This is a cube root: do not divide $${n}$ by $3$ or take the square root.`,
  }),
);
q(
  '101:1-1-0a',
  1,
  [
    [2, 32],
    [3, 27],
    [2, 50],
    [5, 20],
  ],
  ([a, b]) => ({
    s: `Work out $\\sqrt{${a}} \\times \\sqrt{${b}}$.`,
    a: Math.sqrt(a * b),
    k: { form: 'number' },
    sol: `Multiply under one root sign: $\\sqrt{${a}} \\times \\sqrt{${b}} = \\sqrt{${a * b}}$.\n\n$\\sqrt{${a * b}} = ${Math.sqrt(a * b)}$. Two irrational numbers can have a rational product.`,
  }),
);
q(
  '101:1-1-0a',
  1,
  [
    [96, 6],
    [108, 12],
    [75, 3],
    [98, 2],
  ],
  ([a, b]) => ({
    s: `Work out $\\sqrt{${a}} \\div \\sqrt{${b}}$.`,
    a: Math.sqrt(a / b),
    k: { form: 'number' },
    sol: `Divide under one root sign: $\\sqrt{${a}} \\div \\sqrt{${b}} = \\sqrt{${a / b}}$.\n\n$\\sqrt{${a / b}} = ${Math.sqrt(a / b)}$. Remember to take the root at the end.`,
  }),
);
q(
  '101:1-1-0b',
  2,
  [
    [11, 11.5],
    [6, 6.5],
    [7, 7.5],
    [9, 9.5],
  ],
  ([a, b]) => ({
    s: `$n$ is a whole number and $${a} < \\sqrt{n} < ${b}$.\n\nHow many possible values of $n$ are there?`,
    a: Math.ceil(b * b) - 1 - a * a,
    k: { units: ['values'] },
    sol: `Square all three parts: $${a * a} < n < ${b * b}$.\n\nThe whole numbers go from $${a * a + 1}$ to $${Math.ceil(b * b) - 1}$, so there are $${Math.ceil(b * b) - 1 - a * a}$. $${a * a}$ itself does not count, because its root is exactly $${a}$.`,
  }),
);
q('101:1-2-0a', 1, [[80000], [6200000], [450000], [38000]], ([n]) => ({
  s: `Write $${big(n)}$ in standard form.`,
  e: [`${sf(n)[0]}*10^${sf(n)[1]}`],
  k: { form: 'standard_form' },
  sol: `Write a number from $1$ up to $10$, then multiply by a power of $10$.\n\nThe digits move $${sf(n)[1]}$ places, so $${big(n)} = ${tex(n)}$.`,
}));
q('101:1-2-0b', 1, [[0.0075], [0.00081], [0.0407], [0.000056]], ([n]) => ({
  s: `Write $${n.toFixed(7).replace(/0+$/, '')}$ in standard form.`,
  e: [`${sf(n)[0]}*10^${sf(n)[1]}`],
  k: { form: 'standard_form' },
  sol: `The first part must be from $1$ up to $10$: here it is $${sf(n)[0]}$.\n\nThe digits move $${-sf(n)[1]}$ places, and the number is less than $1$, so the power is negative: $${tex(n)}$.`,
}));
q(
  '101:1-2-0b',
  1,
  [
    [2.6, 3],
    [5.08, 3],
    [6.3, 4],
    [9.5, 2],
  ],
  ([m, e]) => ({
    s: `Write $${m} \\times 10^{-${e}}$ as an ordinary number.`,
    a: Number(`${m}e-${e}`),
    k: { form: 'decimal' },
    sol: `A power of $-${e}$ means that you divide by $10$, $${e}$ times.\n\n$${m} \\div ${10 ** e} = ${Number(`${m}e-${e}`)}$. A negative power gives a small number, not a negative one.`,
  }),
);
q(
  '101:1-2-0b',
  1,
  [
    [4.7, 3, 8.2, -2, 4.7, -2],
    [3.2, 3, 9.1, -2, 3.2, -2],
    [7.4, 2, 2.6, -3, 1.4, -3],
    [4.8, 5, 8.3, -2, 6.1, -2],
  ],
  ([a, p, b, r, c, t]) => {
    const L = [
        [a, p],
        [b, r],
        [c, t],
      ],
      T = ([m, e]) => `$${m} \\times 10^{${e}}$`,
      o = [...L].sort((x, y) => x[0] * 10 ** x[1] - y[0] * 10 ** y[1]);
    return {
      s: `Which list is in order, starting with the smallest?`,
      m: [o, [o[1], o[0], o[2]], [o[2], o[1], o[0]], [o[0], o[2], o[1]]].map((l) =>
        l.map(T).join(', '),
      ),
      sol: 'Compare the powers of $10$ first. A negative power is a number less than $1$, so it is smaller than any with a positive power.\n\nWhen the powers are equal, compare the first parts.',
    };
  },
);
q(
  '101:1-3-0a',
  1,
  [
    [6, 5],
    [15, 8],
    [7, 4],
    [9, 6],
  ],
  ([b, n]) => ({
    s: `$\\dfrac{1}{${b}^${n}} = ${b}^p$\n\nWork out the value of $p$.`,
    a: -n,
    sol: `A negative index means "one over": $${b}^{-n} = \\frac{1}{${b}^n}$.\n\nSo $\\frac{1}{${b}^${n}} = ${b}^{-${n}}$ and $p = -${n}$.`,
  }),
);
q(
  '101:1-3-0a',
  1,
  [
    [2, 4],
    [3, 2],
    [4, 2],
    [5, 3],
  ],
  ([b, n]) => {
    const x = frac(1, b ** n);
    return {
      s: `Work out $${b}^{-${n}}$. Give your answer as a fraction.`,
      a: x.a,
      k: x.k,
      sol: `A negative index means "one over" the positive power.\n\n$${b}^{-${n}} = \\frac{1}{${b}^${n}} = \\frac{1}{${b ** n}}$. The answer is small, but it is positive.`,
    };
  },
);
q(
  '101:1-3-0b',
  2,
  [
    [8, 1, 3, 12],
    [5, 2, 3, 12],
    [9, 3, 2, 10],
    [6, 1, 5, 11],
  ],
  ([b, a, c, t]) => ({
    s: `$${a === 1 ? b : `${b}^${a}`} \\times ${b}^y \\div ${b}^{-${c}} = ${b}^{${t}}$\n\nWork out the value of $y$.`,
    a: t - a - c,
    sol: `Add the indices when you multiply and subtract when you divide.\n\n$${a} + y - (-${c}) = ${t}$, so $y + ${a + c} = ${t}$ and $y = ${t - a - c}$. Subtracting a negative index adds it.`,
  }),
);
q(
  '101:1-3-0b',
  2,
  [
    [23, 2, 7, 5],
    [13, 4, 3, 7],
    [11, 2, 6, 5],
    [17, 5, 2, 3],
  ],
  ([b, m, n, r]) => ({
    s: `$(${b}^${m})^${n} \\times ${b}^{-${r}} = ${b}^x$\n\nWork out the value of $x$.`,
    a: m * n - r,
    sol: `For a power of a power, multiply the indices: $(${b}^${m})^${n} = ${b}^{${m * n}}$.\n\nThen add the indices to multiply: $${m * n} + (-${r}) = ${m * n - r}$.`,
  }),
);
q(
  '101:1-3-0a',
  2,
  [
    [1, 49, 7],
    [1, 125, 5],
    [1, 64, 2],
    [1, 343, 7],
  ],
  ([, n, b]) => {
    const p = Math.round(Math.log(n) / Math.log(b));
    return {
      s: `$${fr(1, n)} = ${b}^k$\n\nWork out the value of $k$.`,
      a: -p,
      sol: `Write $${n}$ as a power of $${b}$: $${n} = ${b}^${p}$.\n\nOne over a power is a negative power, so $${fr(1, n)} = ${b}^{-${p}}$ and $k = -${p}$.`,
    };
  },
);
q(
  '101:1-3-0b',
  2,
  [
    [1296, 3],
    [64, 4],
    [81, 3],
    [256, 4],
  ],
  ([n]) => {
    let c = 0;
    for (let a = 2; a <= n; a += 1) for (let b = 1; b < 9; b += 1) if (a ** b === n) c += 1;
    return {
      s: `$a$ and $b$ are positive integers and $a^b = ${n}$.\n\nHow many different pairs of values are there for $a$ and $b$?`,
      a: c,
      k: { units: ['pairs'] },
      sol: `Try each base in turn and look for a power that gives $${n}$. Do not forget the index $1$.\n\n${Array.from(
        { length: n - 1 },
        (_, i) => i + 2,
      )
        .flatMap((a) =>
          [1, 2, 3, 4, 5, 6, 7, 8].filter((b) => a ** b === n).map((b) => `$${a}^${b}$`),
        )
        .join(', ')}: that is $${c}$ pairs.`,
    };
  },
);
q(
  '101:1-2-0a',
  2,
  [
    [3, 5, 2, 4],
    [4, 6, 2, 3],
    [2, 7, 4, 5],
    [6, 5, 1.5, 4],
  ],
  ([a, m, b, n]) => ({
    s: `Work out $(${a} \\times 10^${m}) \\div (${b} \\times 10^${n})$. Write your answer as an ordinary number.`,
    a: R((a / b) * 10 ** (m - n)),
    k: { form: 'number' },
    sol: `Divide the first parts and the powers of $10$ apart.\n\n$${a} \\div ${b} = ${a / b}$ and $10^${m} \\div 10^${n} = 10^${m - n}$.\n\n$${a / b} \\times ${10 ** (m - n)} = ${R((a / b) * 10 ** (m - n))}$.`,
  }),
);

// 2 Expressions and formulae
q(
  '102:2-1-0a',
  2,
  [
    [3, 16, 6, 4],
    [4, 14, 8, 2],
    [3, 15, 4, 3],
    [4, 9, 7, 3],
  ],
  ([p, c, d, n]) => ({
    s: `Work out the value of $\\dfrac{n^${p} + ${c}}{n + ${d}}$ when $n = ${n}$.`,
    a: (n ** p + c) / (n + d),
    ok: (n ** p + c) % (n + d) === 0 || Number.isInteger(((n ** p + c) / (n + d)) * 10),
    sol: `Work out the top and the bottom first, then divide.\n\nTop: $${n}^${p} + ${c} = ${n ** p + c}$. Bottom: $${n} + ${d} = ${n + d}$.\n\n$${n ** p + c} \\div ${n + d} = ${(n ** p + c) / (n + d)}$. $${n}^${p}$ is not $${n} \\times ${p}$.`,
  }),
);
q(
  '102:2-1-0a',
  2,
  [
    [2, 4, 5, -7],
    [4, 3, 9, -5],
    [3, 1, 8, -4],
    [6, 5, 10, -7],
  ],
  ([a, b, c, x]) => ({
    s: `Work out the value of $${a}(x + ${b})^2 - ${c}$ when $x = ${x}$.`,
    a: a * (x + b) ** 2 - c,
    sol: `Work out the bracket, then the square, then multiply, then subtract.\n\n$${x} + ${b} = ${x + b}$ and $(${x + b})^2 = ${(x + b) ** 2}$.\n\n$${a} \\times ${(x + b) ** 2} - ${c} = ${a * (x + b) ** 2 - c}$.`,
  }),
);
q(
  '102:2-1-0a',
  2,
  [
    [46, 7, 5],
    [43, 7, 4],
    [38, 5, 4],
    [47, 9, 3],
  ],
  ([a, b, x]) => ({
    s: `Work out the value of $\\left(\\dfrac{${a} - ${b}x}{x}\\right)^2$ when $x = ${x}$. Give your answer as a fraction or a decimal.`,
    a: R(((a - b * x) / x) ** 2),
    k: {
      allow_fraction: true,
      ...(Number.isInteger(((a - b * x) / x) ** 2 * 1000) ? {} : { tolerance: { abs: 0.01 } }),
    },
    sol: `Work inside the bracket first: $${a} - ${b} \\times ${x} = ${a - b * x}$, then divide by $${x}$ to get $${fr(a - b * x, x)}$.\n\nSquare the result: $${fr((a - b * x) ** 2, x * x)}$. Multiply $${b}$ by $${x}$ before you subtract.`,
  }),
);
q(
  '102:2-2-0a',
  1,
  [
    [3, 'cube', 6, 'n^3'],
    [2, 'square', 5, 'n^2'],
    [3, 'cube', 4, 'n^3'],
    [2, 'square', 9, 'n^2'],
  ],
  ([, w, k, t]) => ({
    s: `Start with the number $n$. ${w === 'cube' ? 'Cube' : 'Square'} it. Then multiply by $${k}$.\n\nWrite an expression for the result. Give your answer in its simplest form.`,
    e: [`${k}${t}`],
    k: { form: 'simplest' },
    sol: `Follow the steps in order.\n\nFirst $${t}$, then $${k}$ times this: $${k}${t}$. Only the $n$ is ${w}d, not the $${k}$.`,
  }),
);
q('102:2-2-0a', 1, [[8], [11], [5], [4]], ([k]) => ({
  s: `Salma thinks of a number $n$. She adds $${k}$. Then she squares the result.\n\nWhich expression shows her answer?`,
  m: [`$(n + ${k})^2$`, `$n^2 + ${k}$`, `$n + ${k}^2$`, `$2(n + ${k})$`],
  sol: `She squares all of $n + ${k}$, so it needs a bracket with the power outside.\n\nWithout the bracket only one part is squared.`,
}));
q('102:2-2-0a', 1, [[6], [8], [4], [10]], ([k]) => ({
  s: `A right-angled triangle has a base of $${k}y$ cm and a height of $y$ cm.\n\nWrite an expression for its area in cm². Give your answer in its simplest form.`,
  e: [`${k / 2}y^2`],
  k: { form: 'simplest', units: sq('cm'), unit_asked: true },
  sol: `Area of a triangle $= \\frac{1}{2} \\times$ base $\\times$ height.\n\n$\\frac{1}{2} \\times ${k}y \\times y = ${k / 2}y^2$. $y \\times y$ is $y^2$, not $2y$.`,
}));
q(
  '102:2-3-0a',
  1,
  [
    [4, 5],
    [3, 8],
    [7, 2],
    [6, 9],
  ],
  ([m, n]) => ({
    s: `Simplify $x^${m} \\times x^${n}$.`,
    e: [`x^${m + n}`],
    k: { form: 'simplest' },
    sol: `The letter is the same, so add the indices.\n\n$${m} + ${n} = ${m + n}$, so the answer is $x^{${m + n}}$. Do not multiply the indices.`,
  }),
);
q(
  '102:2-3-0a',
  2,
  [
    [13, 5, 18],
    [12, 7, 20],
    [14, 6, 12],
    [16, 9, 24],
  ],
  ([m, n, k]) => ({
    s: `Simplify $${k}y^{${m}} \\div 3y^${n}$.`.replace('3y', `${k % 3 ? 4 : 3}y`),
    e: [`${k / (k % 3 ? 4 : 3)}y^${m - n}`],
    k: { form: 'simplest' },
    sol: `Divide the numbers and subtract the indices.\n\n$${k} \\div ${k % 3 ? 4 : 3} = ${k / (k % 3 ? 4 : 3)}$ and $${m} - ${n} = ${m - n}$, so the answer is $${k / (k % 3 ? 4 : 3)}y^{${m - n}}$.`,
  }),
);
q(
  '102:2-3-0a',
  1,
  [
    [3, 4],
    [5, 2],
    [2, 6],
    [4, 5],
  ],
  ([m, n]) => ({
    s: `Simplify $(a^${m})^${n}$.`,
    e: [`a^${m * n}`],
    k: { form: 'simplest' },
    sol: `$(a^${m})^${n}$ means $a^${m}$ multiplied by itself $${n}$ times, so multiply the indices.\n\n$${m} \\times ${n} = ${m * n}$, which gives $a^{${m * n}}$.`,
  }),
);
q(
  '102:2-4-0a',
  2,
  [
    [3, 9],
    [12, -5],
    [-5, 8],
    [-4, -7],
  ],
  ([a, b]) => ({
    s: `Expand and simplify $(x ${sg(a)})(x ${sg(b)})$.`,
    e: [
      `x^2${a + b < 0 ? '-' : '+'}${Math.abs(a + b) === 1 ? '' : Math.abs(a + b)}x${a * b < 0 ? '-' : '+'}${Math.abs(a * b)}`,
    ],
    k: { form: 'expanded' },
    sol: `Multiply each term in the first bracket by each term in the second.\n\n$x^2 ${sg(b, 'x')} ${sg(a, 'x')} ${sg(a * b)}$\n\nCollect the $x$ terms: $x^2 ${sg(a + b, 'x')} ${sg(a * b)}$.`,
  }),
);
q('102:2-4-0a', 2, [[5], [7], [9], [11]], ([a]) => ({
  s: `Expand and simplify $(x + ${a})^2$.`,
  e: [`x^2+${2 * a}x+${a * a}`],
  k: { form: 'expanded' },
  sol: `Write the square as two brackets: $(x + ${a})(x + ${a})$.\n\n$x^2 + ${a}x + ${a}x + ${a * a} = x^2 + ${2 * a}x + ${a * a}$. The middle term is easy to forget: it is not just $x^2 + ${a * a}$.`,
}));
q(
  '102:2-4-0a',
  3,
  [
    [5, 4, 9],
    [2, 4, 7],
    [6, 2, 9],
    [3, 5, 8],
  ],
  ([a, b, c]) => ({
    s: `Expand and simplify $x(x + ${a}) + (x - ${b})(x + ${c})$.`,
    e: [`2x^2+${a + c - b}x-${b * c}`],
    k: { form: 'expanded' },
    sol: `Expand each part.\n\n$x(x + ${a}) = x^2 + ${a}x$\n\n$(x - ${b})(x + ${c}) = x^2 + ${c}x - ${b}x - ${b * c}$\n\nCollect like terms: $2x^2 + ${a + c - b}x - ${b * c}$.`,
  }),
);
q(
  '102:2-4-0a',
  3,
  [
    [6, 2, 9, 4],
    [4, 2, 7, 3],
    [5, 3, 8, 5],
    [2, 4, 6, 2],
  ],
  ([a, b, c, d]) => {
    const m = 2 * a - (c - b);
    return {
      s: `$(x + ${a})^2 + c = (x - ${b})(x + ${c}) + ${m}x$ is true for every value of $x$.\n\nWork out the value of $c$.`,
      a: -b * c - a * a,
      void: d,
      sol: `Expand both sides.\n\nLeft: $x^2 + ${2 * a}x + ${a * a} + c$. Right: $x^2 + ${c - b}x - ${b * c} + ${m}x = x^2 + ${2 * a}x - ${b * c}$.\n\nThe $x^2$ and $x$ terms match, so the numbers must match too: $${a * a} + c = -${b * c}$ and $c = ${-b * c - a * a}$.`,
    };
  },
);
q(
  '102:2-5-0a',
  2,
  [
    [12, 20, 4, 't', 'w'],
    [6, 15, 3, 'y', 'x'],
    [8, 12, 4, 'n', 'm'],
    [10, 15, 5, 'p', 'k'],
  ],
  ([a, b, c, x, y]) => ({
    s: `Simplify $\\dfrac{${a}${x}${y} + ${b}${x}}{${c}${x}}$.`,
    e: [`${a / c}${y}+${b / c}`],
    k: { form: 'simplest' },
    sol: `Divide each term on the top by $${c}${x}$.\n\n$${a}${x}${y} \\div ${c}${x} = ${a / c}${y}$ and $${b}${x} \\div ${c}${x} = ${b / c}$.\n\nThe answer is $${a / c}${y} + ${b / c}$. Both terms must be divided.`,
  }),
);
q(
  '102:2-5-0a',
  1,
  [
    [8, 14, 2],
    [6, 9, 3],
    [10, 15, 5],
    [12, 20, 4],
  ],
  ([a, b, c]) => ({
    s: `Simplify $\\dfrac{${a}n + ${b}}{${c}}$.`,
    e: [`${a / c}n+${b / c}`],
    k: { form: 'simplest' },
    sol: `Divide each term on the top by $${c}$: $${a}n \\div ${c}$ and $${b} \\div ${c}$.\n\nThis gives $${a / c}n + ${b / c}$.`,
  }),
);
q(
  '102:2-6-0b',
  1,
  [
    ['y = \\sqrt{w} - 2', 'w', '(y + 2)^2', ['y^2 + 2', '\\sqrt{y + 2}', 'y^2 + 4']],
    ['g = r^3 + 5', 'r', '\\sqrt[3]{g - 5}', ['\\sqrt[3]{g} - 5', '(g - 5)^3', '\\frac{g - 5}{3}']],
    ['p = \\sqrt{k} + 5', 'k', '(p - 5)^2', ['p^2 - 5', '\\sqrt{p - 5}', 'p^2 - 25']],
    ['v = d^2 + 1', 'd', '\\sqrt{v - 1}', ['\\sqrt{v} - 1', '(v - 1)^2', '\\frac{v - 1}{2}']],
  ],
  ([f, l, r, w]) => ({
    s: `$${f}$\n\nWhich rearrangement makes $${l}$ the subject?`,
    m: [r, ...w].map((x) => `$${l} = ${x}$`),
    sol: 'Undo the steps in the opposite order, and do the same to the whole of the other side.\n\nThe opposite of adding is subtracting. The opposite of a power is the root, and the opposite of a root is the power. All of the other side goes under the root or the power.',
  }),
);
q(
  '102:2-6-0b',
  3,
  [
    [6, 'a', 3, 4],
    [5, 'c', 2, 9],
    [3, 'b', 5, 6],
    [7, 'd', 4, 12],
  ],
  ([k, l, x, n]) => ({
    s: `$y = ${k}x^2 - ${l}$ and $x$ is positive.\n\nWork out the value of $x$ when $y = ${k * x * x - n}$ and $${l} = ${n}$.`,
    a: x,
    sol: `Make $x$ the subject: add $${l}$, divide by $${k}$, then take the square root.\n\n$x = \\sqrt{\\dfrac{y + ${l}}{${k}}}$\n\n$x = \\sqrt{\\dfrac{${k * x * x}}{${k}}} = \\sqrt{${x * x}} = ${x}$. Divide before you take the root.`,
  }),
);

// 3 Decimals, percentages and rounding
q(
  '103:3-1-0a',
  1,
  [
    [47.2, 3],
    [0.47, 4],
    [2.06, 3],
    [0.913, 5],
  ],
  ([n, e]) => ({
    s: `Work out $${n} \\times 10^${e}$.`,
    a: R(n * 10 ** e),
    k: { form: 'number' },
    sol: `$10^${e} = ${10 ** e}$, so the digits move $${e}$ places to the left.\n\n$${n} \\times ${10 ** e} = ${R(n * 10 ** e)}$. Do not just write $${e}$ zeros at the end.`,
  }),
);
q(
  '103:3-1-0a',
  1,
  [
    [63.8, 3],
    [7.2, 2],
    [386, 4],
    [50.9, 3],
  ],
  ([n, e]) => ({
    s: `Work out $${n} \\times 10^{-${e}}$. Give your answer as a decimal.`,
    a: R(n / 10 ** e),
    k: { form: 'decimal' },
    sol: `Multiplying by $10^{-${e}}$ is the same as dividing by $10^${e} = ${10 ** e}$.\n\n$${n} \\div ${10 ** e} = ${R(n / 10 ** e)}$.`,
  }),
);
q(
  '103:3-1-0a',
  3,
  [
    [0.84, 2, 3.6, 5, 0.029],
    [0.45, 4, 5.07, 3, 0.038],
    [0.62, 3, 8.4, 5, 0.092],
    [0.39, 5, 1.6, 3, 0.041],
  ],
  ([a, n, b, p, c]) => ({
    s: `$${a} \\times 10^n = ${R(a * 10 ** n)}$ and $${b} \\times 10^p = ${R(b / 10 ** p)
      .toFixed(p + 2)
      .replace(/0+$/, '')}$.\n\nWork out the value of $${c} \\div 10^{n + p}$.`,
    a: R(c / 10 ** (n - p)),
    k: { form: 'number' },
    sol: `Count how far the digits move.\n\n$n = ${n}$ and $p = -${p}$, so $n + p = ${n - p}$.\n\n$${c} \\div 10^{${n - p}} = ${R(c / 10 ** (n - p))}$.${n < p ? ' Dividing by a negative power of $10$ makes the number bigger.' : ' Dividing by a positive power of $10$ makes the number smaller.'}`,
  }),
);
q(
  '103:3-2-0b',
  2,
  [
    [4, 2.7, 0.3],
    [9, 1.4, 0.3],
    [8, 2.5, 0.4],
    [7, 1.2, 0.6],
  ],
  ([a, b, c]) => ({
    s: `Work out $\\dfrac{${a} \\times (-${b})}{-${c}}$.`,
    a: R((a * b) / c),
    k: { form: 'number' },
    sol: `Work out the top: $${a} \\times (-${b}) = -${R(a * b)}$.\n\nThen divide. Multiply both numbers by $10$ to divide by a whole number: $${R(a * b * 10)} \\div ${R(c * 10)} = ${R((a * b) / c)}$. Negative divided by negative is positive.`,
  }),
);
q(
  '103:3-2-0b',
  3,
  [
    [0.8, 0.01, 0.09],
    [0.7, 0.04, 0.05],
    [0.9, 0.01, 0.4],
    [0.6, 0.01, 0.07],
  ],
  ([a, b, c]) => ({
    s: `Work out $\\dfrac{${a}^2 - ${b}}{-${c}}$.`,
    a: -R((a * a - b) / c),
    k: { form: 'number' },
    sol: `Work out the top first: $${a}^2 = ${R(a * a)}$ and $${R(a * a)} - ${b} = ${R(a * a - b)}$.\n\nMultiply top and bottom by $100$: $${R((a * a - b) * 100)} \\div (-${R(c * 100)}) = ${-R((a * a - b) / c)}$. Positive divided by negative is negative.`,
  }),
);
q(
  '103:3-2-0b',
  2,
  [
    [86268, 273],
    [87552, 342, 256],
    [83106, 243, 342],
    [97416, 264, 369],
  ],
  ([p, a]) => {
    const y = p / a;
    return {
      s: `$${big(p)} \\div ${a} = ${y}$\n\nUse this to work out $${a / 100} \\times ${R(y / 10)}$.`,
      ok: Number.isInteger(y),
      a: R(p / 1000),
      k: { form: 'number' },
      sol: `Turn the fact round: $${a} \\times ${y} = ${big(p)}$.\n\n$${a / 100}$ is $100$ times smaller and $${R(y / 10)}$ is $10$ times smaller, so divide by $1000$: $${R(p / 1000)}$.`,
    };
  },
);
q(
  '103:3-2-0a',
  1,
  [
    [108.6, 0.527, 50],
    [48.9, 0.387, 20],
    [207.4, 0.291, 60],
    [61.8, 0.0523, 3],
  ],
  ([a, b, r]) => ({
    s: `Which is the best estimate of $${a} \\times ${b}$?`,
    m: [r, r * 10, r / 10, Math.round(a)].map((x) => `$${x}$`),
    sol: `Round each number to one significant figure, then multiply.\n\n$${Number(a.toPrecision(1))} \\times ${Number(b.toPrecision(1))}$ gives the estimate. Do not round $${b}$ to $1$ or $0$.`,
  }),
);
q(
  '103:3-3-0a',
  2,
  [
    [6000, 25],
    [2000, 20],
    [8000, 5],
    [5000, 10],
  ],
  ([n, p]) => ({
    s: `The mass of a young animal is $${n}$ g. Each month its mass goes up by $${p}\\%$ of its mass in the month before.\n\nWork out its mass after $2$ months.`,
    a: R(n * (1 + p / 100) ** 2),
    k: { units: ['g'] },
    calc: true,
    sol: `Multiply by $${1 + p / 100}$ for each month.\n\n$${n} \\times ${1 + p / 100}^2 = ${R(n * (1 + p / 100) ** 2)}$ g. Adding $${2 * p}\\%$ is too small, because the second increase is of a bigger mass.`,
  }),
);
q(
  '103:3-3-0a',
  1,
  [
    [21500, 3, 4],
    [9500, 6, 3],
    [32000, 2.5, 4],
    [6800, 7, 6],
  ],
  ([v, p, n]) => ({
    s: `A painting costs $${v}$ dollars. Its value goes up by $${p}\\%$ every year.\n\nIts value after $${n}$ years is $${v} \\times x^${n}$. Write down the value of $x$.`,
    a: R(1 + p / 100),
    sol: `Each year the value becomes $${100 + p}\\%$ of the value before.\n\nAs a decimal multiplier this is $${R(1 + p / 100)}$. It is used $${n}$ times, once for each year.`,
  }),
);
q(
  '103:3-3-0a',
  2,
  [
    [120, 5, 15],
    [240, 5, 10],
    [80, 25, 30],
    [150, 20, 15],
  ],
  ([v, a, b]) => ({
    s: `A coat costs $${v}$ dollars in May. In June the price goes up by $${a}\\%$. In July the new price goes up by $${b}\\%$.\n\nWork out the price in July.`,
    a: R(v * (1 + a / 100) * (1 + b / 100)),
    k: { units: ['$', 'dollars'] },
    calc: true,
    sol: `Use one multiplier for each change: $${1 + a / 100}$ and $${R(1 + b / 100)}$.\n\n$${v} \\times ${1 + a / 100} \\times ${R(1 + b / 100)} = ${R(v * (1 + a / 100) * (1 + b / 100))}$ dollars. The second increase is of the new price.`,
  }),
);
q(
  '103:3-3-0a',
  2,
  [
    [12000, 10],
    [50000, 20],
    [8000, 30],
    [16000, 25],
  ],
  ([v, p]) => ({
    s: `A machine costs $${v}$ pounds. Each year it loses $${p}\\%$ of the value it had at the start of that year.\n\nWork out its value after $2$ years.`,
    a: R(v * (1 - p / 100) ** 2),
    k: { units: MONEY },
    calc: true,
    sol: `Each year $${100 - p}\\%$ of the value is left, so multiply by $${1 - p / 100}$.\n\n$${v} \\times ${1 - p / 100}^2 = ${R(v * (1 - p / 100) ** 2)}$ pounds.`,
  }),
);
q(
  '103:3-3-0a',
  2,
  [
    [20, 25],
    [10, 40],
    [50, 20],
    [30, 50],
  ],
  ([a, b]) => ({
    s: `A price goes up by $${a}\\%$, and then the new price goes up by $${b}\\%$.\n\nWork out the total percentage increase.`,
    a: R(((1 + a / 100) * (1 + b / 100) - 1) * 100),
    k: { units: ['%'] },
    sol: `Multiply the two multipliers: $${1 + a / 100} \\times ${1 + b / 100} = ${R((1 + a / 100) * (1 + b / 100))}$.\n\nThis is an increase of $${R(((1 + a / 100) * (1 + b / 100) - 1) * 100)}\\%$. It is more than $${a}\\% + ${b}\\%$.`,
  }),
);
q(
  '103:3-4-0a',
  1,
  [
    [7400, 100],
    [460, 10],
    [52000, 1000],
    [2600, 100],
  ],
  ([n, u]) => ({
    s: `A number $x$ is $${n}$ when it is rounded to the nearest $${u}$.\n\nWhich inequality shows the possible values of $x$?`,
    m: [
      `$${n - u / 2} \\le x < ${n + u / 2}$`,
      `$${n - u / 2} < x \\le ${n + u / 2}$`,
      `$${n - u} \\le x < ${n + u}$`,
      `$${n - u / 2} \\le x < ${n + u / 2 - 1}$`,
    ],
    sol: `Go half of $${u}$ down and half of $${u}$ up from $${n}$.\n\nThe lower bound rounds up to $${n}$, so it is included. The upper bound would round to the next value, so it is not.`,
  }),
);
q(
  '103:3-4-0a',
  1,
  [
    [5.74, 2, 'kg'],
    [1.05, 2, 'kg'],
    [8.46, 2, 'seconds'],
    [12.4, 1, 'cm'],
  ],
  ([n, d, u]) => ({
    s: `A measurement is $${n}$ ${u}, correct to $${d}$ decimal place${d > 1 ? 's' : ''}.\n\nWork out its upper bound.`,
    a: R(n + 0.5 / 10 ** d),
    k: { units: [u] },
    sol: `The last decimal place is worth $${1 / 10 ** d}$, and half of it is $${0.5 / 10 ** d}$.\n\nAdd the half: $${n} + ${0.5 / 10 ** d} = ${R(n + 0.5 / 10 ** d)}$ ${u}.`,
  }),
);
q(
  '103:3-4-0a',
  1,
  [
    [18.4, 1],
    [8.3, 1],
    [0.46, 2],
    [25.9, 1],
  ],
  ([n, d]) => ({
    s: `The time to solve a puzzle is $${n}$ minutes, correct to $${d}$ decimal place${d > 1 ? 's' : ''}.\n\nWork out the lower bound of the time.`,
    a: R(n - 0.5 / 10 ** d),
    k: { units: ['minutes', 'min', 'mins'], unit_asked: undefined },
    sol: `Half of the last decimal place is $${0.5 / 10 ** d}$.\n\nSubtract it: $${n} - ${0.5 / 10 ** d} = ${R(n - 0.5 / 10 ** d)}$ minutes.`,
  }),
);
q(
  '103:3-4-0a',
  3,
  [
    [8, 5],
    [12, 7],
    [9, 6],
    [15, 4],
  ],
  ([l, w]) => ({
    s: `A rectangle is $${l}$ cm long and $${w}$ cm wide. Both are correct to the nearest centimetre.\n\nWork out the upper bound of its area.`,
    a: R((l + 0.5) * (w + 0.5)),
    k: { units: sq('cm') },
    calc: true,
    sol: `Find the upper bound of each length first: $${l + 0.5}$ cm and $${w + 0.5}$ cm.\n\nMultiply them: $${l + 0.5} \\times ${w + 0.5} = ${R((l + 0.5) * (w + 0.5))}$ cm². Do not add a half to $${l * w}$.`,
  }),
);

// 4 Equations and inequalities
q(
  '104:4-1-0b',
  1,
  [
    [63, 7],
    [144, 6],
    [42, 3],
    [96, 8],
  ],
  ([a, b]) => ({
    s: `Solve $\\dfrac{${a}}{t} = ${b}$.`,
    a: a / b,
    k: { form: 'number' },
    sol: `Multiply both sides by $t$: $${a} = ${b}t$.\n\nThen divide by $${b}$: $t = ${a / b}$. Do not multiply $${a}$ by $${b}$.`,
  }),
);
q(
  '104:4-1-0b',
  3,
  [
    [39, 4, 3, 6],
    [12, 5, -2, -3],
    [45, 2, 1, 5],
    [33, 5, 4, 3],
  ],
  ([n, a, b, r]) => {
    const [m, c] = a === 5 && b === -2 ? [-2, 5] : [a, a === 4 ? -b : b],
      x = (n / r - c) / m,
      w = frac(Math.abs(Math.round((n / r - c) * 10)), Math.abs(m) * 10);
    return {
      s: `Solve $\\dfrac{${n}}{${m === -2 ? '5 - 2x' : `${m}x ${sg(c)}`}} = ${r}$. Give your answer as a whole number, a fraction or a decimal.`,
      a: R(x),
      k: {
        form: 'number',
        allow_fraction: true,
        ...(String(R(x)).length > 6 ? { tolerance: { abs: 0.001 } } : {}),
      },
      sol: `Multiply both sides by the whole denominator, then divide by $${r}$: $${m === -2 ? '5 - 2x' : `${m}x ${sg(c)}`} = ${n / r}$.\n\nNow solve: $${m}x = ${R(n / r - c)}$, so $x = ${String(R(x)).length > 6 ? w.text : R(x)}$.`,
    };
  },
);
q(
  '104:4-2-0a',
  3,
  [
    [1, -4, 18, 3, 1, 2],
    [2, -3, 19, 1, 4, -7],
    [4, 1, 19, 3, 2, 18],
    [1, 5, 17, 2, 7, 25],
  ],
  ([a, b, c, d, e, f]) => {
    const D = a * e - b * d,
      x = (c * e - b * f) / D,
      y = (a * f - c * d) / D;
    return {
      s: `Solve the simultaneous equations.\n\n$${co(a, 'x')} ${sg(b, 'y')} = ${c}$\n\n$${co(d, 'x')} ${sg(e, 'y')} = ${f}$\n\nGive your answer in the form $x = \\ldots, y = \\ldots$`,
      e: [`x = ${x}, y = ${y}`, `y = ${y}, x = ${x}`, `x = ${x} and y = ${y}`, `x = ${x} y = ${y}`],
      sol: `Multiply one or both equations so that one letter has the same number in both, then add or subtract to remove it.\n\nMultiply the first by $${Math.abs(e)}$ and the second by $${Math.abs(b)}$: the $y$ terms become equal in size.\n\nThis gives $x = ${x}$. Put it in the first equation to find $y = ${y}$. Check both values in the second equation.`,
    };
  },
);
q(
  '104:4-3-0a',
  2,
  [
    [11, 6, 30],
    [5, 2, 18],
    [9, 4, 35],
    [7, 3, 28],
  ],
  ([a, b, c]) => ({
    s: `Solve $${a}x > ${b}x + ${c}$.`,
    e: [`x>${c / (a - b)}`, `${c / (a - b)}<x`],
    k: { form: 'number' },
    sol: `Collect the $x$ terms on one side: $${a}x - ${b}x > ${c}$, so $${a - b}x > ${c}$.\n\nDivide by $${a - b}$: $x > ${c / (a - b)}$. Dividing by a positive number keeps the sign.`,
  }),
);
q(
  '104:4-3-0b',
  2,
  [
    [11, 2, 21],
    [7, 3, 22],
    [10, 4, 26],
    [5, 2, 17],
  ],
  ([a, b, c]) => ({
    s: `Solve $${a} - ${b}x \\le ${c}$. Type $\\ge$ as >= if you need it.`,
    e: [`x>=${(a - c) / b}`, `${(a - c) / b}<=x`],
    k: { form: 'number' },
    sol: `Subtract $${a}$ from both sides: $-${b}x \\le ${c - a}$.\n\nDivide by $-${b}$ and turn the sign round: $x \\ge ${(a - c) / b}$. The sign always turns when you divide by a negative number.`,
  }),
);
