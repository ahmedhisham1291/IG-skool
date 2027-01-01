// More sets of values for the exams of Level 8 Chapters 2 to 4 (../more-sets.mjs).
const r = String.raw;
export const ALGEBRA_AND_DECIMALS_8 = {
  // Level 8 Chapter 2: expressions, formulae and equations.
  t256: [
    [
      '$\\frac{bh}{2} + 5k = M$\n\nWhich letter is the subject of the formula?',
      '$M$',
      ['$h$', '$b$', '$k$'],
      'The subject is the letter alone on one side of the equals sign. It can be on the right side. Here it is $M$.',
    ],
    [
      '$w = \\frac{k}{5}$\n\nWhat must you do to make $k$ the subject?',
      'Multiply both sides by $5$',
      ['Divide both sides by $5$', 'Subtract $5$ from both sides', 'Add $5$ to both sides'],
      'The letter $k$ is divided by $5$, so do the opposite: multiply both sides by $5$. This gives $5w = k$.',
    ],
  ],
  t013: [
    [2, 7, -4],
    [7, 3, -2],
  ],
  t255: [
    [
      '$k$ kilograms is the same mass as $g$ grams.\n\nWhich formula is correct?',
      '$g = 1000k$',
      ['$k = 1000g$', '$g = k + 1000$', '$g = \\frac{k}{1000}$'],
      'Each kilogram has $1000$ grams, so multiply the number of kilograms by $1000$. Test it: $k = 2$ gives $g = 2000$.',
    ],
    [
      '$m$ metres is the same length as $c$ centimetres.\n\nWhich formula is correct?',
      '$c = 100m$',
      ['$m = 100c$', '$c = m + 100$', '$c = \\frac{m}{100}$'],
      'Each metre has $100$ centimetres, so multiply the number of metres by $100$. Test it: $m = 3$ gives $c = 300$.',
    ],
  ],
  t011: [
    [6, -4],
    [2, -11],
  ],
  t010: [[6], [9]],
  t257: [
    [3, 4, 4, 6, 5, 2],
    [5, 3, 4, 2, 6, 10],
  ],
  t258: [
    [6, 2, 5],
    [3, 7, 4],
  ],
  t012: [
    [8, 3, 4],
    [5, 7, 2],
  ],
  t015: [
    [2, 5, 3, 6],
    [7, 2, 4, 3],
  ],
  'own-2-2-6-0c-k1': [
    [r`w > -2$ and $w \le 6`, r`-2 < w \le 6`, r`-2 \le w < 6`, r`6 \le w < -2`, r`-2 < w < 6`],
    [r`k < 14$ and $k \ge 1`, r`1 \le k < 14`, r`1 < k \le 14`, r`14 < k \le 1`, r`1 \le k \le 14`],
  ],
  'own-2-2-1-0b-k1': [
    ['$m$', '7', '5', '7(m + 5)', '7m + 5', 'm + 35', '5(m + 7)'],
    ['$c$', '3', '8', '3(c + 8)', '3c + 8', 'c + 24', '8(c + 3)'],
  ],
  'own-2-2-6-0c-k3': [
    [-5, 9, 2, 14],
    [-8, 3, -12, 1],
  ],
  // Level 8 Chapter 3: place value and rounding.
  t017: [[56.8], [0.094]],
  t019: [
    [470, 0.1],
    [82, 0.01],
  ],
  t018: [[5.9], [0.067]],
  t023: [
    [361728, '362 000'],
    [742391, '742 000'],
  ],
  t024: [[0.04527], [0.00061839]],
  t027: [[6.19], [9.43]],
  t032: [
    [7.92, 0.41, 2],
    [2.94, 0.47, 2],
  ],
  t033: [
    [4.638, 2],
    [8.2749, 3],
  ],
  t263: [
    [45, 0.29, 2],
    [52, 0.67, 2],
  ],
  t026: [
    [31.6, 0.48],
    [5.89, 0.702],
  ],
  t031: [
    [463800, 0.0213],
    [158204, 0.0587],
  ],
  'own-3-3-1-0a-k1': [
    [715, 0.01, 7.15, 71.5, 0.715],
    [36, 0.1, 3.6, 0.36, 360],
  ],
  // Level 8 Chapter 4: decimals.
  t036: [
    [0.9, 0.2, 3, 0.5],
    [0.5, 0.1, 2, 0.4],
  ],
  t037: [
    [328, 145],
    [273, 612],
  ],
  t264: [
    [
      'Which calculation has an answer greater than $60$?',
      '$60 \\div 0.75$',
      ['$60 \\times 0.75$', '$60 \\div 7.5$', '$60 \\times 0.9$'],
      'Dividing by a number between $0$ and $1$ makes a positive number bigger: $60 \\div 0.75 = 80$. Dividing by $7.5$, which is more than $1$, makes it smaller.',
    ],
    [
      'Which calculation has an answer less than $24$?',
      '$24 \\times 0.5$',
      ['$24 \\div 0.5$', '$24 \\times 1.5$', '$24 \\div 0.05$'],
      'Multiplying by a number between $0$ and $1$ makes a positive number smaller: $24 \\times 0.5 = 12$. Dividing by such a number makes it bigger.',
    ],
  ],
  t038: [
    [0.6, 3.1, 0.5],
    [0.4, 5.3, 0.25],
  ],
  t140: [
    [93548, 364],
    [78624, 312],
  ],
  t267: [
    [5.5, 8],
    [2.5, 20],
  ],
  'own-4-4-1-0a-k1': [
    [8.05, 8.5, 8.055, 8.45],
    [4.71, 4.709, 4.17, 4.7],
  ],
  'own-4-4-1-0a-k2': [
    [-5.6, -5.06, -5.66, -5.5],
    [-0.3, -0.33, -0.03, -0.303],
  ],
  'own-4-4-1-0a-k3': [
    ['2.7 kg', '2070 g', '0.27 kg', '2650 g', 'grams', '2700 g, 2070 g, 270 g and 2650 g'],
    ['3.08 m', '299 cm', '3 m', '307 cm', 'centimetres', '308 cm, 299 cm, 300 cm and 307 cm'],
  ],
  'own-4-4-2-0b-k2': [
    [48, 26, 1248, 2.6],
    [83, 35, 2905, 3.5],
  ],
  'own-4-4-3-0b-k2': [
    [
      r`$5.4 \div 0.6$`,
      'Greater than $5.4$',
      'Less than $5.4$',
      'Equal to $5.4$',
      'Equal to $0.6$',
      'The divisor is less than $1$, so more than $5$ groups fit in.',
    ],
    [
      r`$0.9 \div 1.5$`,
      'Less than $0.9$',
      'Greater than $0.9$',
      'Equal to $0.9$',
      'Greater than $1.5$',
      'The divisor is greater than $1$, so the answer is smaller.',
    ],
  ],
  'own-4-4-3-0b-k3': [
    [
      r`Yara works out $6 \div 1.2$ and gets $50$. How can you see at once that it is wrong?`,
      [
        'The answer must be less than $6$',
        'The answer must be greater than $50$',
        'The answer must be a decimal',
        'The answer must be less than $1$',
      ],
      r`$1.2$ is greater than $1$, so dividing by it makes the number smaller.¶In fact $6 \div 1.2 = 60 \div 12$.`,
    ],
    [
      r`$n$ is a number between $0$ and $1$. Which of these is the greatest?`,
      [r`$15 \div n$`, r`$15 \times n$`, '$15$', '$n$'],
      r`Try $n = 0.5$: $15 \div 0.5 = 30$ and $15 \times 0.5 = 7.5$.¶Dividing by a number between $0$ and $1$ makes $15$ greater, and multiplying by it makes $15$ smaller.`,
    ],
  ],
  'own-4-4-3-0b-k4': [
    [12, 0.4, 0.6, 0.8],
    [45, 0.05, 0.5, 0.9],
  ],
  'own-4-4-4-0a-k3': [
    [2.6, 7.4, 0.9],
    [85, 15, 0.043],
  ],
};
