// More sets of values for the exams of Level 9 Chapters 1 to 3 (../more-sets.mjs).
const r = String.raw;
export const NUMBER_AND_ALGEBRA_9 = {
  // Level 9 Chapter 1: number and calculation.
  t101: [
    [r`\sqrt{12}`, [r`\sqrt{36}`, r`-\frac{8}{3}`, '2.75']],
    [r`\sqrt[3]{25}`, [r`\sqrt[3]{64}`, '0.05', r`\frac{11}{6}`]],
  ],
  t104: [
    [3, 48],
    [7, 28],
  ],
  t105: [
    [72, 2],
    [112, 7],
  ],
  t102: [[45], [110]],
  t112: [
    [2, 5],
    [6, 2],
  ],
  t107: [[830000], [50600]],
  t108: [[0.0036], [0.000902]],
  t115: [
    [1, 243, 3],
    [1, 625, 5],
  ],
  t106: [
    [5, 5.5],
    [8, 8.5],
  ],
  t114: [
    [23, 2, 5, 7],
    [7, 4, 4, 9],
  ],
  'own-101-1-1-0a-k1': [
    [
      r`Which of these numbers is rational?`,
      [r`$\sqrt{121}$`, r`$\sqrt{120}$`, r`$\sqrt[3]{4}$`, r`$\pi + 1$`],
      r`A root is rational only when it works out exactly.¶$11^2 = 121$, but $120$ is not a perfect square and $4$ is not a perfect cube.`,
    ],
    [
      r`Which of these numbers is irrational?`,
      [r`$\sqrt[3]{16}$`, r`$\sqrt[3]{8}$`, r`$\sqrt{25}$`, r`$0.\dot{7}$`],
      r`An irrational number has a decimal that never ends and never repeats.¶$\sqrt[3]{8} = 2$ and $\sqrt{25} = 5$. A recurring decimal is a fraction. $16$ is not a perfect cube.`,
    ],
  ],
  'own-101-1-1-0a-k2': [
    [
      r`Hana says: "$\sqrt{2} \times \sqrt{2}$ is irrational, because $\sqrt{2}$ is irrational." Is she right?`,
      [
        'No, it is equal to $2$',
        'Yes, two irrational numbers always have an irrational product',
        'No, it is equal to $4$',
        'Yes, its decimal never ends',
      ],
      r`The square root of $2$ is the number that gives $2$ when you multiply it by itself.¶So the product of two irrational numbers can be rational.`,
    ],
    [
      r`Which statement about $0.25$ is true?`,
      [
        r`It is rational, because it is $\frac{1}{4}$`,
        'It is irrational, because it is a decimal',
        'It is irrational, because it is less than $1$',
        'It is an integer, because it ends',
      ],
      r`A rational number can be written as a fraction of two integers.¶Every decimal that ends can: this one is $\frac{25}{100}$.`,
    ],
  ],
  'own-101-1-3-0b-k1': [
    [-5, 3],
    [-2, 6],
  ],
  'own-101-1-3-0b-k2': [
    [4, 2],
    [10, 4],
  ],
  'own-101-1-3-0b-k3': [
    [
      r`Which of these is negative?`,
      [r`$(-6)^7$`, r`$(-6)^8$`, r`$6^7$`, r`$(-7)^6$`],
      r`An even power of a negative number is positive and an odd one is negative.¶Only one of the negative numbers here has an odd power.`,
    ],
    [
      r`Which of these is equal to $(-5)^2$?`,
      [r`$5^2$`, r`$-5^2$`, r`$-5 \times 2$`, r`$(-2)^5$`],
      r`$(-5) \times (-5) = 25$.¶Without a bracket the minus sign stays in front: $-5^2 = -25$.`,
    ],
  ],
  'own-101-1-3-0b-k4': [
    [-3, 3, 20],
    [-4, 2, -9],
  ],
  // Level 9 Chapter 2: expressions and formulae.
  t121: [
    [3, 'cube', 5, 'n^3'],
    [2, 'square', 12, 'n^2'],
  ],
  t122: [[6], [9]],
  t123: [[12], [14]],
  t124: [
    [8, 3],
    [5, 6],
  ],
  t126: [
    [3, 5],
    [6, 3],
  ],
  t288: [
    ['a', 4, 24],
    ['h', 6, 18],
  ],
  t132: [
    [8, 20, 4],
    [21, 14, 7],
  ],
  t133: [
    [r`q = \sqrt{n} + 7`, 'n', '(q - 7)^2', ['q^2 - 7', r`\sqrt{q - 7}`, 'q^2 - 49']],
    [
      r`s = r^3 - 4`,
      'r',
      r`\sqrt[3]{s + 4}`,
      [r`\sqrt[3]{s} + 4`, '(s + 4)^3', r`\frac{s + 4}{3}`],
    ],
  ],
  t131: [
    [12, 18, 6, 'm', 'k'],
    [20, 8, 4, 'r', 's'],
  ],
  t127: [
    [6, -9],
    [-3, -8],
  ],
  t287: [
    [4, -3, 3, 5],
    [6, 2, 3, 1],
  ],
  t119: [
    [2, 3, 11, -7],
    [7, 4, 20, -6],
  ],
  t129: [
    [5, 2, 6],
    [7, 4, 5],
  ],
  t130: [
    [5, 2, 6, 0],
    [6, 4, 9, 0],
  ],
  t289: [
    [4, 3, 7],
    [2, 3, 8],
  ],
  t134: [
    [4, 'b', 6, 10],
    [8, 'c', 2, 7],
  ],
  'own-102-2-6-0a-k1': [
    ['metres', 'k', 'kilometres', 1000],
    ['months', 'y', 'years', 12],
  ],
  'own-102-2-6-0a-k4': [
    [8, 6, 5, 0],
    [5, 7, 9, 0],
  ],
  'own-102-2-6-0a-k5': [
    [
      r`A plumber takes $50$ pounds for the visit and $30$ pounds for each hour. Which formula gives the cost, $C$, of $h$ hours?`,
      ['$C = 50 + 30h$', '$C = 30 + 50h$', '$C = 80h$', '$C = 50(30 + h)$'],
      r`The visit is paid once, so it is a number alone.¶The $30$ pounds are paid $h$ times.`,
    ],
    [
      r`A rope of $L$ metres is cut into $n$ equal pieces. Then $2$ metres are cut off one of the pieces. Which formula gives the length, $p$ metres, of this shorter piece?`,
      [
        r`$p = \dfrac{L}{n} - 2$`,
        r`$p = \dfrac{L - 2}{n}$`,
        '$p = L - 2n$',
        r`$p = \dfrac{n}{L} - 2$`,
      ],
      r`First share the rope: $L$ divided by $n$.¶The $2$ metres come off after that, so they are not divided.`,
    ],
  ],
  'own-102-2-6-0b-k1': [
    ['W', 'g', 'h', 4, 3],
    ['S', 'r', 't', 9, 2],
  ],
  // Level 9 Chapter 3: decimals, percentages and rounding.
  t135: [
    [4.29, 4],
    [0.065, 3],
  ],
  t136: [
    [63.5, 2],
    [480, 5],
  ],
  t292: [
    [4, 36, -3],
    [2, 75, -4],
  ],
  t293: [
    [
      '$n$ is a positive number. Which statement is true?',
      r`$n \times 10^{-3}$ is $1000$ times smaller than $n$`,
      [
        r`$n \times 10^{-3}$ is $30$ times smaller than $n$`,
        r`$n \times 10^2$ is $20$ times bigger than $n$`,
        r`$n \div 10^0$ is $10$ times smaller than $n$`,
      ],
      r`$10^{-3} = \frac{1}{1000}$, so $n$ becomes $1000$ times smaller. $10^2$ is $100$, not $20$, and $10^0$ is $1$, which changes nothing.`,
    ],
    [
      '$n$ is a positive number. Which statement is true?',
      r`$n \div 10^{-2}$ is $100$ times bigger than $n$`,
      [
        r`$n \div 10^{-2}$ is $100$ times smaller than $n$`,
        r`$n \times 10^{-1}$ is a negative number`,
        r`$n \times 10^1$ is equal to $n$`,
      ],
      r`$10^{-2} = 0.01$, and dividing by $0.01$ makes $n$ $100$ times bigger. A negative power is small, not negative, and $10^1$ is $10$.`,
    ],
  ],
  t143: [
    [21500, 8, 4],
    [7600, 3.5, 6],
  ],
  t147: [
    [4300, 100],
    [560, 10],
  ],
  t148: [
    [4.38, 2, 'kg'],
    [15.6, 1, 'cm'],
  ],
  t149: [
    [6.9, 1],
    [0.73, 2],
  ],
  t138: [
    [5, 2.4, 0.3],
    [6, 3.5, 0.7],
  ],
  t142: [
    [6000, 10],
    [3000, 20],
  ],
  t144: [
    [200, 15, 10],
    [120, 25, 20],
  ],
  t145: [
    [20000, 15],
    [30000, 40],
  ],
  t146: [
    [30, 20],
    [10, 60],
  ],
  t137: [
    [0.83, 3, 4.6, 2, 0.075],
    [0.27, 2, 3.9, 5, 0.054],
  ],
  t139: [
    [0.5, 0.01, 0.06],
    [0.8, 0.04, 0.12],
  ],
  t150: [
    [10, 6],
    [14, 9],
  ],
  'own-103-3-4-0a-k1': [
    [5.2, 5.15, 5.25, 1],
    [1.64, 1.635, 1.645, 2],
  ],
  'own-103-3-2-0a-k2': [
    [
      r`Nour works out $0.38 \times 61$ on a calculator and gets $231.8$. How do you see that this is wrong?`,
      [
        '$0.38$ is less than $1$, so the answer must be less than $61$',
        'The answer must be a whole number',
        'The answer must be greater than $231.8$',
        'The answer must have three decimal places',
      ],
      r`Estimate: $0.4 \times 60 = 24$.¶The answer on the screen is about ten times too great.`,
    ],
    [
      r`Without working it out: which answer is greater than $80$?`,
      [r`$80 \div 0.9$`, r`$80 \times 0.9$`, r`$80 \div 1.1$`, r`$80 \times 0.99$`],
      r`Dividing by a number less than $1$ makes $80$ greater. Multiplying by it makes $80$ smaller.¶Compare each number with $1$.`,
    ],
  ],
  'own-103-3-2-0a-k3': [
    [0.7, 0.06],
    [0.15, 0.4],
  ],
  'own-103-3-2-0a-k1': [
    [7.9, 0.31, 2.4, 24, 0.24, 11, r`8 \times 0.3`, r`\times`],
    [29.4, 0.58, 50, 5, 18, 500, r`30 \div 0.6`, r`\div`],
  ],
};
