// More sets of values for the exams of Level 8 Chapter 13 and Level 9 Chapters 11 and 12
// (../more-sets.mjs says what they are for).
const r = String.raw;
export const CHANCE_AND_RATIO = {
  // Level 8 Chapter 13: probability.
  t085: [
    [0.45, 0.15, 0.4],
    [0.2, 0.3, 0.5],
  ],
  t086: [[5], [11]],
  t353: [[0.46], [0.83]],
  t357: [
    [2, 5],
    [3, 4],
  ],
  t088: [
    [1000, 101, 10],
    [700, 99, 7],
  ],
  t089: [
    [0.65, 40],
    [0.95, 60],
  ],
  t360: [
    [0.26, 0.23, 0.38, 0.29],
    [0.21, 0.24, 0.28, 0.39],
  ],
  t087: [
    [3, 5],
    [5, 7],
  ],
  t356: [
    [8, 6],
    [11, 4],
  ],
  t358: [
    ['1, 1, 9', 3, '119, 191, 911'],
    ['4, 4, 7, 7', 6, '4477, 4747, 4774, 7447, 7474, 7744'],
  ],
  t359: [
    [5, 6],
    [6, 5],
  ],
  // Level 9 Chapter 11: ratio and proportion.
  t225: [
    [9, 8, 6],
    [6, 10, 4],
  ],
  t226: [
    [35, 2],
    [12, 4],
  ],
  t221: [
    [8, 5, 270],
    [10, 3, 560],
  ],
  t223: [
    [2, 5, 7],
    [3, 4, 9],
  ],
  t228: [
    [2, 45, 360],
    [5, 80, 680],
  ],
  t222: [
    [45, 4, 5, 3, 5],
    [56, 3, 4, 5, 8],
  ],
  t224: [
    [64, 5, 3, 2],
    [96, 5, 3, 2],
  ],
  'own-111-11-1-0a-k1': [
    [6, 5, 48, 'flour', 'sugar'],
    [2, 9, 16, 'juice', 'water'],
  ],
  'own-111-11-2-0a-k1': [
    [5, 90, 8],
    [9, 135, 4],
  ],
  'own-111-11-2-0a-k2': [
    [
      '$y$ is directly proportional to $x$. When $x = 4$, $y = 12$. What is $y$ when $x = 10$?',
      ['$30$', '$18$', '$22$', '$40$'],
      r`In direct proportion, $y$ is always the same number of times $x$: $12 \div 4 = 3$.¶So multiply the new $x$ by $3$. Adding $6$ to both does not keep the proportion.`,
    ],
    [
      'A shop sells rice for $30$ pounds a kilogram. Is the cost in direct proportion to the mass?',
      [
        'Yes, because twice the mass costs twice as much',
        'No, because $30$ is greater than $1$',
        'No, because the cost goes up',
        'Yes, because $30$ is an even number',
      ],
      r`Compare $2$ kg and $4$ kg: $60$ pounds and $120$ pounds.¶The mass doubled, and the cost doubled too. There is no fixed cost.`,
    ],
  ],
  'own-111-11-2-0a-k3': [
    [320, 4, 7],
    [270, 6, 10],
  ],
  'own-111-11-2-0b-k1': [
    [
      '$9$ workers build a wall in $4$ days. How long do $3$ of these workers need?',
      ['$12$ days', '$1$ day', '$4$ days', '$8$ days'],
      r`One third of the workers do one third of the work each day.¶So they need three times as long: this is inverse proportion.`,
    ],
    [
      '$x$ and $y$ are in inverse proportion. When $x = 5$, $y = 12$. What is $y$ when $x = 6$?',
      ['$10$', '$14.4$', '$13$', '$11$'],
      r`The product never changes: $5 \times 12 = 60$.¶So divide $60$ by the new $x$.`,
    ],
  ],
  // Level 9 Chapter 12: probability.
  t231: [
    [30, 28],
    [48, 17],
  ],
  t232: [
    [9, 7],
    [10, 1],
  ],
  t237: [
    [3, 7, 210],
    [5, 8, 640],
  ],
  t230: [
    [0.25, 0.15, 0.2],
    [0.12, 0.28, 0.35],
  ],
  t233: [
    [3, 2],
    [13, 7],
  ],
  t235: [
    [0.6, 0.1, 0.3, 0.3],
    [0.1, 0.4, 0.5, 0.3],
  ],
  t362: [
    [0.6, 0.42],
    [0.2, 0.18],
  ],
  t363: [
    [7, 3, 8, 5],
    [10, 4, 9, 6],
  ],
  t361: [
    [0.09, 0.07, 0.06, 0.02],
    [0.08, 0.04, 0.11, 0.02],
  ],
  t229: [
    [0.4, 0.15, 2],
    [0.1, 0.3, 1.5],
  ],
  t234: [
    [0.5, 0.45],
    [0.7, 0.28],
  ],
  'own-112-12-1-0a-k1': [
    [0.27, 0.31],
    [0.55, 0.25],
  ],
  'own-112-12-2-0a-k1': [
    [
      'Two spinners are spun at the same time.',
      'Independent',
      'One spinner does not change the other.',
    ],
    [
      'A sweet is taken from a box and eaten. Then another sweet is taken.',
      'Not independent',
      'After the first sweet the box holds one sweet fewer.',
    ],
  ],
  'own-112-12-2-0a-k2': [
    [9, 4],
    [2, 7],
  ],
  'own-112-12-2-0a-k3': [
    [
      'A fair die is rolled and shows a six. What is the probability of a six on the next roll?',
      [r`$\frac{1}{6}$`, r`Less than $\frac{1}{6}$`, r`More than $\frac{1}{6}$`, '$0$'],
      r`The die does not remember the roll before.¶Each roll is independent of the others.`,
    ],
    [
      'When the bus is late, the probability that Laila is late is $0.7$, otherwise it is $0.1$. Are the two events independent?',
      [
        'No, a late bus changes the chance that she is late',
        'Yes, because Laila does not drive the bus',
        'Yes, because $0.7 + 0.1$ is less than $1$',
        'No, because both can happen',
      ],
      r`Compare the chance that Laila is late in the two cases.¶It is $0.7$ in one and $0.1$ in the other.`,
    ],
  ],
  'own-112-12-2-0a-k4': [
    [7, 5],
    [10, 6],
  ],
  'own-112-12-4-0a-k1': [
    [84, 240, 0.35],
    [32, 80, 0.4],
  ],
  'own-112-12-4-0a-k2': [
    [
      'A die is rolled $600$ times and shows a six $104$ times. What is the best conclusion?',
      [
        'The die may well be fair',
        'The die is certainly not fair',
        'The next roll is a six',
        'The die shows a six more often than all the other numbers together',
      ],
      r`A fair die should show a six about $100$ times in $600$ rolls.¶A small difference is normal in an experiment.`,
    ],
    [
      'A drawing pin can land point up or point down. Nour wants a better estimate of the probability of "point up". What should she do?',
      [
        'Throw it many more times',
        'Throw it once more',
        r`Say $\frac{1}{2}$, because there are two results`,
        'Throw a coin in place of the pin',
      ],
      r`The more tries there are, the nearer the relative frequency comes to the probability.¶Two results need not be equally likely.`,
    ],
  ],
};
