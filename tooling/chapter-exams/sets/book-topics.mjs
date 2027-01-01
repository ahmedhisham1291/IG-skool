// Sets for the chapter exams alone, for the kinds of ../../quiz-bank/bank/book-topics.mjs: the topics
// of the books that no exam asked about (docs/adr/0190, 0194).
const r = String.raw;
export const BOOK_TOPICS = {
  // Level 8.
  'own-2-2-1-0a-k1': [
    [
      'Which of these is a linear expression?',
      ['$8 + 3p$', '$p^2 + 8$', '$8p^3$', r`$p \times p - 8$`],
      'Look at the letter: in a linear expression it stands alone, with no power.',
    ],
    [
      'Which expression is not linear?',
      ['$5t^2 + t$', '$5t + 2$', '$2 - 5t$', r`$\dfrac{t}{2}$`],
      'Look for a power of the letter. One squared term is enough.',
    ],
    [
      r`Ziad says: "$x \times x + 1$ is linear, because it has no small raised number." Is he right?`,
      [
        r`No, $x \times x$ is $x^2$`,
        'Yes, it is linear',
        'No, because of the $+ 1$',
        'Yes, if $x$ is positive',
      ],
      'Write the product in a shorter way first. Then look for a power.',
    ],
    [
      'Which list has only linear expressions?',
      ['$2a$, $a - 9$, $7 - a$', '$2a$, $a^2$, $7$', '$a^3$, $a - 9$', '$a^2 - a$, $2a$'],
      'Test every expression in the list. One power of the letter is enough to leave the list out.',
    ],
  ],
  'own-2-2-1-0a-k2': [
    [
      'What is the coefficient of $m$ in the expression $6 - 11m$?',
      ['$-11$', '$6$', '$11$', '$-5$'],
      'The coefficient multiplies the letter. Take the sign in front of it as well.',
    ],
    [
      'Which expression has the constant $7$ and the coefficient $2$?',
      ['$2n + 7$', '$7n + 2$', '$9n$', '$14n$'],
      'The coefficient stands in front of the letter. The constant stands alone.',
    ],
    [
      'In the expression $12 + 5d$, which part can change its value?',
      ['$d$', '$12$', '$5$', 'The $+$ sign'],
      'A variable can stand for different numbers. Constants and coefficients stay the same.',
    ],
    [
      'What is the coefficient of $x$ in the expression $x + 4$?',
      ['$1$', '$4$', '$0$', '$x$'],
      r`Write the multiplication in full: $x$ is the same as a number times $x$. Which number is it?`,
    ],
  ],
  'own-3-3-2-0a-k1': [
    [
      'Farida divides $100$ pounds equally among $3$ friends. Her calculator shows $33.333333$. What can she give each friend?',
      ['$33.33$ pounds', '$33.333333$ pounds', '$33.3333$ pounds', '$40$ pounds'],
      'Money has two decimal places. Also check that three times the amount is not more than $100$ pounds.',
    ],
    [
      'A kitchen scale shows whole grams. A cook divides $500$ g of flour into $7$ equal parts and gets $71.428571$ g. Which mass is sensible?',
      ['$71$ g', '$71.428571$ g', '$71.43$ g', '$100$ g'],
      'Think of what the scale can show: whole grams only. Then round to the nearest one.',
    ],
    [
      'The length and the width of a field are $38$ m and $21$ m, each correct to $2$ significant figures. Which value for the area has a sensible accuracy?',
      ['$800$ m$^2$', '$798.00$ m$^2$', '$798.0$ m$^2$', '$1000$ m$^2$'],
      r`First $38 \times 21 = 798$. The answer should not look more exact than the lengths, so keep $2$ significant figures.`,
    ],
    [
      'A runner needs $12.48$ s for $100$ m. Her speed is $8.01282$ m/s on the calculator. Which speed is sensible?',
      ['$8.01$ m/s', '$8.01282$ m/s', '$8.0128$ m/s', '$10$ m/s'],
      'The time has four figures, so three or so are enough for the speed. One figure is too rough, and six say more than we know.',
    ],
  ],
  'own-4-4-1-0a-k5': [
    [
      r`Which statement is true?`,
      [r`$1.05 \neq 1.5$`, r`$1.50 \neq 1.5$`, r`$0.30 \neq 0.3$`, r`$4.0 \neq 4$`],
      r`The sign means "is not equal to". Compare place by place, and remember that a zero at the end changes nothing.`,
    ],
    [
      'Which two signs are both right? $0.8 \\; \\square \\; 0.75$',
      [r`$>$ and $\neq$`, '$>$ and $=$', r`$<$ and $\neq$`, '$<$ and $=$'],
      'Write $0.8$ as $0.80$ and compare the tenths. Two different numbers are not equal.',
    ],
    [
      'Which sign is right? $6.10 \\; \\square \\; 6.1$',
      ['$=$', r`$\neq$`, '$>$', '$<$'],
      'Write both numbers with two decimal places. Then compare them.',
    ],
    [
      'Which statement is false?',
      [r`$7.0 \neq 7$`, r`$0.2 \neq 0.02$`, '$5.3 > 5.29$', '$0.60 = 0.6$'],
      r`Test each one. Look for two equal numbers with the sign $\neq$ between them.`,
    ],
  ],
  'own-5-5-1-0b-k5': [
    [
      'Lines $p$ and $q$ are parallel. Line $t$ crosses both. Which word describes line $t$?',
      ['Transversal', 'Perpendicular', 'Parallel', 'Alternate'],
      r`Line $t$ need not be at $90^\circ$. Ask what we call any line that crosses parallel lines.`,
    ],
    [
      'The distance between two parallel lines is $4$ cm. A slanting line joins them. What do you know about its length between the lines?',
      ['It is more than $4$ cm', 'It is exactly $4$ cm', 'It is less than $4$ cm', 'It is $8$ cm'],
      r`The distance is measured at $90^\circ$ and is the shortest way. Compare a slanting way with it.`,
    ],
    [
      'When are the corresponding angles at a transversal equal?',
      [
        'When the two lines are parallel',
        'Always',
        r`Only when they are $90^\circ$`,
        'When the two lines cross each other',
      ],
      'Turn one of the two lines a little in your mind, and see what happens to its angles.',
    ],
    [
      'Two lines are $5$ cm apart at one end and $5.2$ cm apart at the other end. What can you say?',
      [
        'They are not parallel',
        'They are parallel',
        'They are perpendicular',
        'They are transversals',
      ],
      'Parallel lines have the same distance everywhere. Compare the two ends.',
    ],
  ],
  'own-7-7-1-0b-k2': [
    [5, '3', '08', '0.5', '0.083', r`0.\dot{5}`],
    [25, '6', '41', '0.25', '0.417', r`0.\dot{2}\dot{5}`],
    [35, '3', '58', '0.35', '0.583', r`0.\dot{3}\dot{5}`],
    [55, '6', '91', '0.55', '0.917', r`0.\dot{5}`],
  ],
  'own-8-8-3-0b-k4': [
    [
      [4, 1, 1],
      [1, 4, 1],
      [4, 4, 1],
    ],
    [
      [2, 2, 1],
      [2, 1, 2],
      [2, 1, 1],
    ],
    [
      [4, 2, 1],
      [2, 1, 4],
      [1, 4, 2],
    ],
    [
      [4, 3, 1],
      [3, 1, 4],
      [1, 4, 3],
    ],
  ],
  'own-9-9-1-0a-k1': [
    [4, [2, 1, 2], 4],
    [6, [1, 1, 4], 5],
    [7, [2, 3, 4], 3],
    [2, [1, 1, 5], 4],
  ],
  'own-10-10-2-0a-k1': [
    [60, 81],
    [500, 465],
    [90, 63],
    [48, 60],
  ],
  'own-16-16-5-0c-k1': [
    [
      'What does a Carroll diagram do?',
      [
        'It sorts things by two yes-or-no questions',
        'It shows how something changes over time',
        'It shows whether two measurements go together',
        'It shows the median and the range',
      ],
      'Picture it: rows and columns, with "yes" and "no" for each question.',
    ],
    [
      'A Carroll diagram sorts shapes by "has a right angle" or not, and by "has $4$ sides" or not. Where does a square go?',
      [
        'Right angle, and $4$ sides',
        'Right angle, and not $4$ sides',
        'No right angle, and $4$ sides',
        'No right angle, and not $4$ sides',
      ],
      'Answer the two questions one after the other for a square.',
    ],
    [
      'A town wants to show visitors four facts about its river at a glance. What fits best?',
      [
        'An infographic',
        'A back-to-back stem-and-leaf diagram',
        'A scatter graph',
        'A Carroll diagram',
      ],
      'Think of people who look for only a few seconds. They need pictures and few numbers.',
    ],
    [
      'A librarian sorts books by "for children" or not, and by "new" or not. She wants to see the number in each of the four groups. What fits best?',
      ['A Carroll diagram', 'A time series graph', 'A scatter graph', 'A frequency diagram'],
      'Count the questions: there are two, each with yes or no. That makes four groups.',
    ],
  ],
  // Level 9.
  'own-101-1-1-0a-k3': [
    [
      'Which of these is not a number on the number line?',
      [r`$\sqrt{-49}$`, r`$\sqrt[3]{-27}$`, r`$-\sqrt{49}$`, r`$\sqrt{50}$`],
      'Ask if a number times itself can give the number under the square root.',
    ],
    [
      r`What is $\sqrt[3]{-125}$?`,
      ['$-5$', '$5$', 'It has no answer', '$-25$'],
      'Look for a number that gives $-125$ when it is a factor three times. Three negative factors give a negative number.',
    ],
    [
      r`Why has $\sqrt{-4}$ no answer among the rational and irrational numbers?`,
      [
        'The square of a number is never negative',
        '$-4$ is not a whole number',
        '$4$ is not a square number',
        r`The answer would be too small to write`,
      ],
      'Square a positive number, a negative number and zero. Look at the signs of the three results.',
    ],
    [
      'Which one can you work out?',
      [r`$\sqrt[3]{-1}$`, r`$\sqrt{-1}$`, r`$\sqrt{-9}$`, r`$\sqrt{-81}$`],
      'Check the sign of the product: two negative factors give plus, three give minus.',
    ],
  ],
  'own-102-2-1-0a-k2': [
    [
      r`Yara says: "$\dfrac{12}{n}$ is always less than $12$." Which value of $n$ is a counter-example?`,
      ['$n = 0.5$', '$n = 2$', '$n = 12$', '$n = 24$'],
      'Divide $12$ by each value. Look for an answer that is not less than $12$.',
    ],
    [
      'Kareem says: "$x + y$ is always greater than $x$." Which values are a counter-example?',
      ['$x = 5$, $y = -2$', '$x = 5$, $y = 2$', '$x = -5$, $y = 2$', '$x = 0$, $y = 1$'],
      'Add the two values each time and compare with $x$. Think about what a negative $y$ does.',
    ],
    [
      'Dina says: "$n^2 + n + 1$ is a prime number for every positive integer $n$." Which value is a counter-example?',
      ['$n = 4$', '$n = 1$', '$n = 2$', '$n = 3$'],
      r`Work out the value for each $n$. You get $3$, $7$, $13$ and one number that is $3 \times 7$.`,
    ],
    [
      'Adam finds one counter-example to a statement. What does he know?',
      [
        'The statement is not always true',
        'The statement is never true',
        'The statement is always true',
        'He must find a second one',
      ],
      'The statement may still fit many other cases. Ask what one case that does not fit tells you.',
    ],
  ],
  'own-102-2-3-0a-k1': [
    ['n', 4, 6, 2],
    ['k', 10, 2, 3],
    ['w', 3, 5, 4],
    ['b', 6, 7, 2],
  ],
  'own-102-2-5-0a-k4': [
    ['k', 5, 3, 4],
    ['m', 8, 3, 1],
    ['w', 7, 8, 5],
    ['b', 1, 9, 2],
  ],
  'own-103-3-4-0a-k2': [
    [1700, 100],
    [40, 10],
    [7000, 1000],
    [250, 50],
  ],
  'own-106-6-1-0a-k5': [
    [
      'What is a trial, before a large survey?',
      [
        'A small test of the questions on a few people',
        'The final conclusion',
        'A survey of the whole population',
        'A graph of the results',
      ],
      'Think of what you can do early, with little work, to find problems.',
    ],
    [
      'A prediction says: "Students who live further away sleep less." What type of data is the distance to school?',
      ['Continuous data', 'Discrete data', 'Categorical data', 'Data in words'],
      'Ask if a distance is counted or measured.',
    ],
    [
      'A prediction says: "Blue is the favourite colour of most students." What type of data must you collect?',
      ['Categorical data', 'Continuous data', 'Discrete data', 'Measured data'],
      'Each answer is a word, not a number. Ask how the answers are put into groups.',
    ],
    [
      'In a trial of a question about sleep, people write "a lot", "$8$" and "not enough". What should you change?',
      [
        'Ask for the number of hours',
        'Ask more people the same question',
        'Use only the answer "$8$"',
        'Ask about food instead',
      ],
      'The answers cannot be compared. Ask what the question must say so that everybody answers in the same way.',
    ],
  ],
  'own-107-7-1-0a-k1': [[3], [7], [8], [20]],
  'own-108-8-2-0a-k3': [
    [4, 2, 5],
    [1, 3, 6],
    [7, 1, 3],
    [8, 2, 6],
  ],
  'own-108-8-3-0a-k4': [
    [
      [6, 9, 10],
      [3, 1, 8],
    ],
    [
      [1, 7, 9],
      [6, 1, 8],
    ],
    [
      [7, 5, 6],
      [4, 1, 9],
    ],
    [
      [8, 10, 11],
      [5, 1, 6],
    ],
  ],
  'own-108-8-4-0a-k5': [
    [
      [11, 8, 9],
      [1, 11, 12],
    ],
    [
      [15, 7, 8],
      [1, 5, 6],
    ],
    [
      [17, 9, 10],
      [1, 8, 9],
    ],
    [
      [19, 5, 6],
      [1, 9, 10],
    ],
  ],
  'own-109-9-3-0a-k2': [
    [-2, 9],
    [-7, -9],
    [-1, 6],
    [-8, -14],
  ],
  'own-110-10-4-0a-k5': [
    [8, 3, 32],
    [25, 5, 55],
    [18, 7, 46],
    [40, 4, 84],
  ],
  'own-110-10-4-0a-k6': [
    [50, 4, 82],
    [15, 5, 140],
    [70, 2, 106],
    [45, 6, 87],
  ],
  'own-112-12-4-0a-k4': [
    [
      'A graph shows the relative frequency of a win after each of $600$ games. It settles near $0.35$. What is a good estimate for the probability of a win?',
      ['$0.35$', '$0.5$', '$210$', '$1$'],
      'After many trials the relative frequency is close to the probability. Read the height where the graph stays.',
    ],
    [
      'A bag has $3$ red and $7$ blue balls. One ball is taken out at random, its colour is written down and it is put back. This is done many times. A graph shows the relative frequency of red, with a dashed line for the theoretical probability. At which height is the line?',
      ['$0.3$', '$0.7$', '$3$', '$0.43$'],
      'Three of the ten balls are red. Write this as a decimal.',
    ],
    [
      'Why does a graph of relative frequency jump up and down most at the beginning?',
      [
        'One result changes a small number of trials a lot',
        'The probability is larger at the beginning',
        'The first results are always wrong',
        'The theoretical probability changes',
      ],
      'Work out the relative frequency after $1$, $2$ and $3$ throws, and then think about throw $1000$.',
    ],
    [
      r`A die is rolled $1200$ times. The relative frequency of a five is $0.168$. What can you say?`,
      [
        'The die looks fair',
        'The die is not fair',
        'There were too few rolls to say anything',
        'The next roll will be a five',
      ],
      r`Compare with the theoretical probability, $\frac{1}{6} \approx 0.167$, and look at the number of rolls.`,
    ],
  ],
  'own-115-15-5-0a-k1': [
    [
      'A survey asks adults and children how they travel: by bus, by car or on foot. A report needs all the exact numbers and the totals. What fits best?',
      ['A two-way table', 'A frequency polygon', 'A scatter graph', 'A time series graph'],
      'Each person has two answers: the group and the way to travel. Think of rows, columns and a total for each.',
    ],
    [
      'Some students swim, some run, and some do both. What shows this best?',
      ['A Venn diagram', 'A frequency polygon', 'A time series graph', 'A stem-and-leaf diagram'],
      'Some students belong to both sets. Look for a diagram with a part that is shared.',
    ],
    [
      'The masses of $60$ apples from two farms are in equal classes. Why are two frequency polygons better than two Venn diagrams?',
      [
        'The data are measured and grouped',
        'The apples belong to both farms',
        'Venn diagrams need more colours',
        'Frequency polygons show every single mass',
      ],
      'Ask what type of data it is. Then ask what each diagram can show.',
    ],
    [
      'Two classes each give their favourite sport. What type of data is this, and which chart can compare the classes?',
      [
        'Categorical: a dual bar chart',
        'Continuous: a frequency polygon',
        'Discrete: a scatter graph',
        'Categorical: a scatter graph',
      ],
      'The answers are words, not numbers. Then look for a chart with two bars for each sport.',
    ],
  ],
};
