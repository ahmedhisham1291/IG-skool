import { ALGEBRA_AND_DECIMALS_8 } from './sets/algebra-and-decimals-8.mjs';
import { ANGLES_AND_SURVEYS_9 } from './sets/angles-and-surveys-9.mjs';
import { BOOK_TOPICS } from './sets/book-topics.mjs';
import { CHANCE_AND_RATIO } from './sets/chance-and-ratio.mjs';
import { EQUATIONS_AND_GRAPHS } from './sets/equations-and-graphs.mjs';
import { FRACTIONS_9 } from './sets/fractions-9.mjs';
import { INTEGERS_ANGLES_FRACTIONS_8 } from './sets/integers-angles-fractions-8.mjs';
import { NUMBER_AND_ALGEBRA_9 } from './sets/number-and-algebra-9.mjs';
import { SHAPES_SEQUENCES_PERCENTAGES_8 } from './sets/shapes-sequences-percentages-8.mjs';

// More sets of values for templates of the exam bank, in the chapter exams only and never in a quiz
// (docs/adr/0191): a kid who has practised every question of a quiz still meets new numbers in the
// exam. They join the template's own slot, numbered from 5 on. The answers are worked out
// by the template; the numbers here are chosen so that they come out as the other sets do.
export const MORE_SETS = {
  ...CHANCE_AND_RATIO,
  ...EQUATIONS_AND_GRAPHS,
  ...NUMBER_AND_ALGEBRA_9,
  ...ANGLES_AND_SURVEYS_9,
  ...FRACTIONS_9,
  ...ALGEBRA_AND_DECIMALS_8,
  ...INTEGERS_ANGLES_FRACTIONS_8,
  ...SHAPES_SEQUENCES_PERCENTAGES_8,
  ...BOOK_TOPICS,
  // Level 8 Chapter 15: distance, area and volume.
  t329: [[25], [70]],
  t324: [
    [5.5, 4],
    [10.5, 6],
  ],
  t331: [
    [9, 12, 6],
    [16, 12, 5],
  ],
  t333: [[12, 14, 25, 30, 14]],
  t334: [[5, 2, 3, 7, 10, 2]],
  // Level 9 Chapter 7: shapes and measurements.
  t192: [
    ['1800 GB', '1.2 TB', '900 000 MB', '75 000 KB'],
    ['2600 GB', '2 TB', '800 000 MB', '95 GB'],
  ],
  t193: [
    ['35 cm', '600 nm', '0.2 m', '7 mm'],
    ['60 cm', '850 nm', '0.07 m', '9 mm'],
  ],
  t327: [[560], [2400]],
  t328: [
    [
      'Which unit is best for the memory of a laptop?',
      'gigabytes',
      ['milligrams', 'kilometres', 'microlitres'],
      'A laptop stores a great deal, and $1$ gigabyte is about $1000$ megabytes. A milligram is a mass, and a microlitre is a volume.',
    ],
    [
      'Which unit is best for the mass of a grain of sand?',
      'milligrams',
      ['tonnes', 'millimetres', 'gigabytes'],
      'A grain of sand is very light, and $1$ milligram is a thousandth of a gram. A millimetre is a length, not a mass.',
    ],
  ],
  t326: [
    [90, 40, 20, 650],
    [70, 40, 30, 450],
  ],
  // Level 8 Chapter 12: ratio and proportion.
  t083: [
    [1, 3, 4, 9],
    [1, 2, 2, 7],
  ],
  t284: [
    [3, 5],
    [5, 6],
  ],
  t285: [
    [5, 8, 7, 4, 3, 2],
    [2, 7, 8, 3, 5, 4],
  ],
  // Level 8 Chapter 14: position and transformation.
  t090: [
    [
      [3, 2],
      [-1, 5],
    ],
    [
      [-2, 4],
      [1, 7],
    ],
  ],
  // For the slots that four attempts need (docs/adr/0192).
  t125: [
    [17, 8, 24],
    [13, 9, 27],
  ],
  t189: [[7.6], [10.3]],
  t242: [
    [
      [30, 35, 40, 45, 50, 55],
      [6, 9, 11, 4, 2],
    ],
    [
      [50, 60, 70, 80, 90, 100],
      [3, 11, 8, 5, 4],
    ],
  ],
  t369: [
    [
      [6, 9, 11],
      [12, 7, 3],
    ],
    [
      [13, 5, 7],
      [9, 10, 8],
    ],
  ],
  t374: [
    [12, 8, 10],
    [4, 6, 8],
  ],
  'own-109-9-2-0b-k1': [
    [2, 3, 1],
    [4, 0, 2],
  ],
  t343: [
    [-2, 12, 4],
    [7, -8, 2],
  ],
  t344: [
    [8, 5, 3, 2],
    [5, 8, 2, 3],
  ],
  t349: [
    [4, 10, 14],
    [6, 13, 18],
  ],
  t091: [
    [
      [-7, 3],
      [5, -6],
    ],
    [
      [9, -4],
      [-2, 10],
    ],
  ],
  t340: [
    [6, 4, 8, 7],
    [3, 6, 5, 9],
  ],
  t341: [
    [2, -3, 5, 4, -1, 6],
    [-4, 1, -2, 5, 8, -3],
  ],
  t342: [
    [14, -36],
    [-21, -8],
  ],
  // Level 9 Chapter 13: position and transformation.
  t205: [[222], [265]],
  t194: [
    [-5, 8, 15, -7, 3, 2],
    [2, -5, 16, 16, 2, 5],
  ],
  t196: [
    [
      [3, -4],
      [-5, 9],
    ],
    [
      [-2, 6],
      [8, -1],
    ],
  ],
  t197: [['a translation, then a reflection'], ['a rotation, then a translation']],
  t198: [
    [3, 1],
    [1, 2],
  ],
  t203: [
    [[6, 3], [4, 5], 3],
    [[2, 5], [6, 4], 2],
  ],
  // Level 9 Chapter 14: volume, surface area and symmetry.
  t208: [
    [24, 264],
    [55, 385],
  ],
  t210: [
    ['decagon', 10],
    ['polygon with $12$ sides', 12],
  ],
  t352: [
    [18, 11],
    [35, 12],
  ],
  // Level 9 Chapter 15: interpreting and discussing results.
  t239: [
    [
      [
        [3, 6, 9],
        [2, 5, 7],
        [1, 4, 8],
        [0, 5],
      ],
      [
        [1, 8],
        [0, 4, 6],
        [3, 5, 8, 9],
        [2, 7],
      ],
    ],
    [
      [
        [0, 5],
        [2, 3, 7, 9],
        [4, 6, 8],
        [1, 9],
      ],
      [
        [2, 9],
        [5, 8],
        [3, 4, 6, 9],
        [0, 4, 8],
      ],
    ],
  ],
  t240: [
    [[0, 5, 10, 15, 20], [6, 14, 12, 7], 'Time, t (minutes)', 't', 'minutes', 'drivers'],
    [[100, 120, 140, 160, 180], [8, 17, 21, 9], 'Height, h (cm)', 'h', 'cm', 'plants'],
  ],
  t379: [
    [
      [8, 12, 16, 20, 24],
      [5, 13, 9, 4],
    ],
    [
      [15, 25, 35, 45, 55],
      [6, 8, 15, 9],
    ],
  ],
  // Level 8 Chapter 16: interpreting and discussing results.
  t371: [
    [[120, 160, 150, 260, 280, 300], 2],
    [[210, 200, 230, 220, 250, 340], 4],
  ],
  t098: [
    [
      [
        [5, 9],
        [2, 6, 8],
        [0, 3, 5, 7],
        [1, 4],
      ],
      80,
    ],
    [
      [
        [1, 4, 8],
        [3, 7, 9],
        [0, 2],
        [2, 6, 7],
      ],
      80,
    ],
  ],
  t099: [
    [26, 41, 'A'],
    [53, 47, 'B'],
  ],
  t372: [
    [[[3, 5, 8], [1, 2, 6], [0, 4, 4, 9], [5]]],
    [
      [
        [2, 7],
        [3, 5, 9],
        [1, 6, 8],
        [0, 4],
      ],
    ],
  ],
  t100: [
    [270, 140, 80],
    [180, 130, 70],
  ],
  t375: [
    [
      'A shop sells shoes of the sizes $37, 38, 38, 38, 39, 41$ and $44$ today. The owner wants to know which size to order most of. Which average helps best?',
      'The mode',
      ['The mean', 'The median', 'The range'],
      'The mode is the size that sells most often: $38$. The mean is about $39.3$, which is not a shoe size. The range is not an average.',
    ],
    [
      'The prices of six flats in a street are $2, 2.1, 2.2, 2.3, 2.4$ and $15$ million pounds. Which average shows a usual price best?',
      'The median',
      ['The mean', 'The mode', 'The range'],
      'The one very large price pulls the mean up to more than $4$ million pounds, which is not usual. The median is $2.25$ million. There is no mode, and the range is not an average.',
    ],
  ],
  t376: [
    [
      'Two groups throw a ball. Group A has a median of $18$ m and a range of $9$ m. Group B has a median of $21$ m and a range of $14$ m.\n\nWhich statement is correct?',
      'Group B throws further on average and is less consistent',
      [
        'Group B throws further on average and is more consistent',
        'Group A throws further on average and is less consistent',
        'Group A throws further on average and is more consistent',
      ],
      'The larger median is the better average throw: $21 > 18$, so group B. The larger range means less consistent results: $14 > 9$, so group B again.',
    ],
    [
      'Two girls time how fast they swim one length of a pool. Laila has a median of $41$ seconds and a range of $6$ seconds. Nour has a median of $38$ seconds and a range of $11$ seconds.\n\nWhich statement is correct?',
      'Nour is faster on average and less consistent',
      [
        'Nour is faster on average and more consistent',
        'Laila is faster on average and less consistent',
        'Laila is faster on average and more consistent',
      ],
      'A smaller time is faster: $38 < 41$, so Nour. The larger range means less consistent times: $11 > 6$, so Nour again.',
    ],
  ],
};
/** The same diagrams as the question on the range: here the two medians are compared. */
MORE_SETS.t238 = MORE_SETS.t239;
