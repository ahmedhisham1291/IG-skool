// More sets of values for the exams of Level 9 Chapters 4, 9 and 10 (../more-sets.mjs).
const r = String.raw;
export const EQUATIONS_AND_GRAPHS = {
  // Level 9 Chapter 4: equations and inequalities.
  t151: [
    [56, 7],
    [34, 4],
  ],
  t155: [
    [8, 3, 23],
    [12, 5, 2],
  ],
  t298: [
    [-14, 7, 21],
    [-20, 5, 10],
  ],
  t294: [
    [3, 8, 5, 6],
    [5, 7, 8, 11],
  ],
  t295: [
    [18, 5.5, 42, 2.5],
    [9, 6.5, 30, 3],
  ],
  t153: [
    [3, -2, 14, 2, 5, 3],
    [5, 3, 17, 2, -1, -2],
  ],
  t297: [
    [2, 3, 4, 3, 32, 3],
    [3, -5, 3, 4, 5, 5],
  ],
  'own-104-4-3-0a-k1': [
    [4, 11, 39],
    [9, -2, 52],
  ],
  'own-104-4-3-0b-k1': [
    [-6, 54, '>'],
    [-7, -35, '<'],
  ],
  'own-104-4-3-0b-k2': [
    [
      r`$-3 > -8$ is true. What is true after both sides are divided by $-1$?`,
      ['$3 < 8$', '$3 > 8$', '$-3 < -8$', '$3 = 8$'],
      r`Find both new numbers on a number line.¶$3$ is to the left of $8$, so it is the smaller one. The order turns round.`,
    ],
    [
      r`Which is the solution of $-2x < 10$?`,
      ['$x > -5$', '$x < -5$', '$x > 5$', '$x < 5$'],
      r`Divide both sides by $-2$. It is negative, so the sign turns round.¶Test a value: $x = 0$ gives $0 < 10$, which is true, and $0$ is greater than $-5$.`,
    ],
  ],
  'own-104-4-3-0b-k3': [
    [6, 4, 30],
    [13, 2, 5],
  ],
  'own-104-4-3-0c-k1': [
    [6, -18, 24],
    [7, 14, 56],
  ],
  'own-104-4-3-0c-k2': [
    [3, 4, -2, 3],
    [6, -5, 1, 3],
  ],
  'own-104-4-3-0c-k3': [
    [-5, 2, true, false],
    [-1, 4, false, true],
  ],
  'own-104-4-3-0c-k4': [
    [3, -8, 20],
    [6, 5, 45],
  ],
  'own-104-4-2-0a-k1': [
    [9, 5],
    [6, -3],
  ],
  'own-104-4-2-0a-k2': [
    [6, 5, 2, 5, 3, 2],
    [3, 4, 5, 2, 2, 6],
  ],
  'own-104-4-2-0a-k3': [
    [6, 4],
    [3, 9],
  ],
  // Level 9 Chapter 9: sequences and functions.
  t156: [
    [4, 4],
    [-3, 3],
  ],
  t158: [
    [4, 'square then subtract 14', (x) => x * x - 14, 3],
    [3, 'square then subtract 7', (x) => x * x - 7, 4],
  ],
  t159: [
    [5, -1000],
    [4, 1728],
  ],
  t304: [[2], [-4]],
  'own-109-9-1-0a-k2': [
    ['"Cube, then add $2$"', 'Non-linear', 'The steps grow quickly: $0$, $2$, $10$, $1002$.'],
    ['"Add $-4$"', 'Linear', 'Each term is $4$ less than the one before, always the same step.'],
  ],
  'own-109-9-1-0b-k1': [
    [1, 2],
    [4, -18],
  ],
  'own-109-9-3-0b-k1': [
    ['cube', 10, '+'],
    ['square', 6, '-'],
  ],
  'own-109-9-3-0b-k2': [
    [
      'subtracts $4$, then squares',
      'y = (x - 4)^2',
      'y = x^2 - 4',
      'y = 2(x - 4)',
      'y = x - 16',
      'The square works on the whole of $x - 4$, so a bracket is needed.',
    ],
    [
      'cubes, then multiplies by $2$',
      'y = 2x^3',
      'y = (2x)^3',
      'y = 6x',
      'y = (x + 2)^3',
      'Only $x$ is cubed. The $2$ comes after that, so no bracket is needed.',
    ],
  ],
  'own-109-9-3-0b-k3': [
    [4, -3, 5],
    [6, 2, 7],
  ],
  'own-109-9-3-0b-k5': [
    [
      r`For $y = x^2$ the input $5$ gives the output $25$. Which other input gives $25$?`,
      ['$-5$', '$-25$', '$12.5$', '$0$'],
      r`Squaring a negative number gives a positive one.¶So a number and its negative have the same square.`,
    ],
    [
      r`For $y = x^3$ the input is changed from $2$ to $-2$. What happens to the output?`,
      [
        'It changes from $8$ to $-8$',
        'It stays $8$',
        'It changes from $6$ to $-6$',
        'It changes from $8$ to $-6$',
      ],
      r`$2 \times 2 \times 2 = 8$, and $(-2) \times (-2) = 4$.¶Multiply $4$ by $-2$ once more: a cube keeps the sign of the number.`,
    ],
  ],
  // Level 9 Chapter 10: graphs.
  t306: [
    [6, 5, 2, 4],
    [3, 8, -4, 5],
  ],
  t167: [
    [5, 4, 45],
    [6, 5, 15],
  ],
  t165: [[-2]],
  t164: [
    [5, 6],
    [-4, 7],
  ],
  t168: [
    [2, 3],
    [-3, 1],
  ],
  t166: [
    [6, 7],
    [11, 2],
  ],
  t162: [
    [5, 4, 9, 69],
    [7, 3, 8, 83],
  ],
  t170: [
    [5, -6, 2, 3],
    [3, -7, -1, 5],
  ],
  t173: [
    [15, 40, 10],
    [10, 30, 20],
  ],
  'own-110-10-1-0a-k1': [
    [60, 25, 315, 4],
    [35, 20, 270, 2],
  ],
  'own-110-10-1-0a-k2': [
    ['vans', 'v', 8, 'taxis', 't', 4, 76],
    ['benches', 'b', 5, 'mats', 'm', 2, 64],
  ],
  'own-110-10-2-0a-k1': [
    [4, 9, 36],
    [7, 3, 42],
  ],
  'own-110-10-2-0a-k2': [
    [4, 7, 56],
    [6, 3, 36],
  ],
  'own-110-10-2-0b-k1': [
    [1, -9, -5],
    [3, 2, -2],
  ],
  'own-110-10-2-0b-k2': [
    [
      r`Where does the curve $y = x^2 + 5$ cross the $y$-axis?`,
      ['At $(0, 5)$', 'At $(5, 0)$', 'At $(0, 0)$', 'At $(0, 25)$'],
      r`On the $y$-axis $x = 0$.¶Put it into the equation: $0^2 + 5 = 5$.`,
    ],
    [
      r`The point $(4, 16)$ is on the curve $y = x^2$. Which other point of the curve has the same height?`,
      ['$(-4, 16)$', '$(4, -16)$', '$(-16, 4)$', '$(16, 4)$'],
      r`The height is $y$, so look for another $x$ with the square $16$.¶The curve is the same on both sides of the $y$-axis.`,
    ],
  ],
  'own-110-10-3-0a-k1': [
    [10, 2, 6],
    [-8, 4, 20],
  ],
  'own-110-10-4-0a-k1': [
    [2, 1, -1, 7, 2],
    [1, -3, -1, 5, 4],
  ],
  'own-110-10-4-0a-k2': [
    [36, 6, 15],
    [56, 4, 12],
  ],
  'own-110-10-4-0a-k3': [
    [
      r`How many points do the lines $y = 3x + 2$ and $y = x + 2$ have in common?`,
      ['One', 'None', 'Two', 'All of them'],
      r`Compare the gradients: $3$ and $1$ are different, so the lines are not parallel.¶Two such lines cross once. Here both go through $(0, 2)$.`,
    ],
    [
      r`Which point is on both lines, $y = 2x + 1$ and $y = x + 4$?`,
      ['$(3, 7)$', '$(7, 3)$', '$(1, 3)$', '$(2, 6)$'],
      r`Put the coordinates into both equations. A point of only one line is not enough.¶$2 \times 3 + 1 = 7$ and $3 + 4 = 7$.`,
    ],
  ],
  'own-110-10-4-0a-k4': [
    [84, 9, 5],
    [150, 18, 12],
  ],
  'own-110-10-4-0b-k1': [
    [3, 14, 8, 18],
    [7, 16, 10, 19],
  ],
  'own-110-10-4-0b-k2': [
    [9, 6],
    [12, 5],
  ],
  'own-110-10-4-0b-k3': [
    [
      'On a speed-time graph the line is flat at the height $0$. What does the bus do?',
      [
        'It stands still',
        'It drives at a steady speed greater than $0$',
        'It drives back',
        'It gets faster',
      ],
      r`The height is the speed, not the distance.¶Here the speed is $0$ all the time.`,
    ],
    [
      'What does the area under a speed-time graph show?',
      ['The distance', 'The time', 'The greatest speed', 'How quickly the speed grows'],
      r`For a flat line the area is the width times the height.¶That is time times speed.`,
    ],
  ],
  'own-110-10-4-0b-k4': [
    [7, 14],
    [9, 16],
  ],
};
