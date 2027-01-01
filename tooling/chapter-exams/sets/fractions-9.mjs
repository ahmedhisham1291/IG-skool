// More sets of values for the exam of Level 9 Chapter 8 (../more-sets.mjs).
const r = String.raw;
export const FRACTIONS_9 = {
  t214: [
    [13, [8, 4, 10], 40],
    [21, [2, 6, 5], 50],
  ],
  t215: [[24], [60]],
  t218: [
    [2, 1, 4, 1, 2, 7],
    [3, 3, 5, 1, 5, 6],
  ],
  t219: [
    [8, 9, 1, 3, 5],
    [3, 10, 2, 1, 4],
  ],
  t217: [
    [7, 2],
    [5, 4],
  ],
  t216: [
    [3, 4, 8, 3, 4, 5],
    [7, 9, 5, 4, 5, 6],
  ],
  'own-108-8-1-0a-k1': [
    [[17, 20], [5, 14], [7, 18], [4, 33], r`20 = 2^2 \times 5`],
    [[3, 32], [8, 15], [9, 22], [5, 36], r`32 = 2^5`],
  ],
  'own-108-8-1-0a-k2': [
    [
      r`Which of these fractions is equal to a terminating decimal?`,
      [r`$\frac{12}{15}$`, r`$\frac{10}{15}$`, r`$\frac{8}{15}$`, r`$\frac{5}{15}$`],
      r`Simplify each one first. $15 = 3 \times 5$, so the $3$ must cancel for the decimal to end.¶Only $12$ is a multiple of $3$: $\frac{12}{15} = \frac{4}{5}$.`,
    ],
    [
      r`Sami says: "$\frac{7}{20}$ is a recurring decimal, because $20$ is not $10$ or $100$." Is he right?`,
      [
        'No, $20$ has only the prime factors $2$ and $5$',
        'Yes, only tenths and hundredths end',
        'No, because $7$ is a prime number',
        'Yes, because $7$ does not divide $20$',
      ],
      r`A fraction in its simplest form ends when its denominator has no prime factors except $2$ and $5$.¶$20 = 2^2 \times 5$, and $\frac{7}{20} = \frac{35}{100} = 0.35$.`,
    ],
  ],
  'own-108-8-4-0a-k1': [
    [5, 9, 15, 16],
    [3, 10, 9, 25],
  ],
  'own-108-8-4-0a-k2': [
    [3, 3, 4, 1, 1, 4],
    [1, 5, 7, 2, 2, 5],
  ],
  'own-108-8-4-0a-k3': [
    [
      r`What is the reciprocal of $3\frac{1}{5}$?`,
      [r`$\frac{5}{16}$`, r`$\frac{16}{5}$`, r`$\frac{15}{1}$`, r`$\frac{1}{5}$`],
      r`Write the mixed number as one fraction first: $\frac{16}{5}$.¶Then turn it upside down. Their product must be $1$.`,
    ],
    [
      r`Without working it out: which answer is greater than $\frac{3}{4}$?`,
      [
        r`$\frac{3}{4} \div \frac{1}{2}$`,
        r`$\frac{3}{4} \times \frac{1}{2}$`,
        r`$\frac{3}{4} \div 2$`,
        r`$\frac{3}{4} \times \frac{5}{6}$`,
      ],
      r`Dividing by a number between $0$ and $1$ makes a positive number greater.¶Multiplying by it, or dividing by a number greater than $1$, makes it smaller.`,
    ],
  ],
  'own-108-8-1-0b-k1': [
    [6, 9],
    [1, 9],
  ],
  'own-108-8-1-0b-k3': [
    [
      r`$x = 0.\dot{2}\dot{7}$. What is $100x - x$?`,
      ['$27$', '$2.7$', '$0.27$', '$270$'],
      r`$100x = 27.2727\ldots$ and $x = 0.2727\ldots$¶The parts after the point are equal, so only the whole number is left.`,
    ],
    [
      r`Which fraction is equal to $0.\dot{1}\dot{8}$?`,
      [r`$\frac{2}{11}$`, r`$\frac{9}{50}$`, r`$\frac{1}{8}$`, r`$\frac{1}{5}$`],
      r`Two digits repeat, so use $100x - x = 99x$: $99x = 18$.¶$\frac{18}{99}$ simplifies: divide the top and the bottom by $9$.`,
    ],
  ],
  'own-108-8-1-0b-k4': [
    ['2.\\dot{1}', 19, 9],
    ['4.\\dot{3}', 13, 3],
  ],
  'own-108-8-5-0b-k1': [
    [r`0.875 \times 40`, r`\frac{7}{8}`, r`\frac{8}{7}`, r`\frac{87}{5}`, r`\frac{5}{8}`],
    [r`0.2 \times 45`, r`\frac{1}{5}`, r`\frac{1}{2}`, r`\frac{2}{100}`, r`\frac{5}{1}`],
  ],
  'own-108-8-2-0a-k2': [
    [2, 3, 1, 6],
    [1, 4, 5, 8],
  ],
  'own-108-8-3-0a-k1': [
    [3, 14, 7, 12],
    [9, 10, 4, 15],
  ],
  'own-108-8-3-0a-k3': [
    [1, 3, 7, 2, 4, 5],
    [2, 5, 6, 1, 1, 2],
  ],
  'own-108-8-5-0b-k2': [
    [0.625, 72, 5, 8],
    [0.8, 65, 4, 5],
  ],
};
