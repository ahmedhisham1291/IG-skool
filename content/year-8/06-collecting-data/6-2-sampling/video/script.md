# Sampling: video script

- **Lesson:** Year 8, Unit 6 Collecting data, lesson 6.2 Sampling
- **Target length:** about 4 minutes 48 seconds (8 scenes, 288 seconds, about 3 600 narrated characters at about 145 words a minute)
- **Voice:** Sattar (ElevenLabs), warm explainer, about 145 words a minute
- **Learning objectives:**
  - Tell the population from a sample, and give the sample size.
  - Explain why we often take a sample instead of a census.
  - Choose a random sample by drawing names or with random numbers, skipping repeats and numbers not on the list.
  - See that a bigger random sample gives more reliable results.
  - Spot a sample that does not represent the population (bias in how it is chosen, in brief).
  - Choose a systematic sample: the step k = population size ÷ sample size, a random start, then every kth member.
  - Choose a method that suits an investigation and say why.
- **Pronunciation:** no notes needed.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. A student is a dot: `ink` for the population, a `brass`
  ring for a student in the sample, a `brass` fill for "likes football". Chosen random numbers are
  `success`, skipped ones `danger`.
- Titles in Jost 500, maths in KaTeX, labels in Inter. Sentence case.
- Motion 260 ms ease-out for moves, 180 ms for fades. One brass arc at the very end.
- Every count, bar and step is computed in `scenes.js` from the numbers said: 840 dots for 840
  students, 42 ringed dots for a sample of 42, bars to scale on a 0 to 100% axis, every 20th number
  from a start of 7.
- x and y below are the centre of an item in canvas pixels. Nothing small sits in the corner zones
  (x < 520 or x > 1400, with y < 200 or y > 780).

## Scene 1: Hook

**Narration:**
"The student council at a school in Giza is planning sports day. The school has eight hundred and
forty students. The council wants to know which sport they like best. Asking every single student
would take days. So the council asks some of them instead. But which students should it ask? Today
we learn how to choose a sample you can trust."

**On screen:**
1. 0.0 s: a grid of 840 small `ink` dots, 42 columns by 20 rows, centred at (960, 540).
2. "eight hundred and forty students": "840 students" at (960, 860), Jost 52.
3. "asks some of them": 42 dots, chosen by a fixed random seed, get `brass` rings.
4. "which students should it ask?": the rings pulse once.
5. "Today we learn": the title "Sampling" at (960, 130), Jost 64.

**Duration:** 28 s

## Scene 2: Population and sample

**Narration:**
"First, two key words. The population is the whole group you want to find out about. Here, that is
all eight hundred and forty students. A sample is the part of the population you collect data from.
The number in the sample is the sample size. If the council asks forty-two students, the sample
size is forty-two. Collecting data from every member of the population is called a census."

**On screen:**
1. 0.0 s: the heading "Population and sample" at (960, 120); the 840-dot grid, smaller, at (760, 520).
2. "The population is": a `skyDeep` frame round the whole grid; "Population: 840 students" in the
   list at x = 1290.
3. "A sample is": 42 dots get `brass` rings; "Sample: the students asked" joins the list.
4. "the sample size is forty-two": "Sample size n = 42".
5. "called a census": "Census: ask everyone".

**Duration:** 31 s

## Scene 3: Why we take samples

**Narration:**
"Why not just ask everyone? A census takes a lot of time and money. Sometimes testing destroys what
you test. A factory that checks how long batteries last must use them up. And some populations can
never all be reached, like every fish in a lake. A good sample gives an estimate for the whole
population, much more quickly."

**On screen:**
1. 0.0 s: the heading "Why take a sample?" at (960, 120).
2. "takes a lot of time and money": card 1 at (560, 470), "Time and money".
3. "Sometimes testing destroys": card 2 at (960, 470), "Testing can destroy", a battery outline.
4. "can never all be reached": card 3 at (1360, 470), "Cannot reach them all".
5. "A good sample gives an estimate": "sample → estimate for the population" at (960, 760).

**Duration:** 27 s

## Scene 4: Random samples

**Narration:**
"In a random sample, every member has the same chance of being chosen. One way is to draw names.
Write each name on the same size of card, mix them in a box, and pick without looking. Another way
uses random numbers. Number the students from one to eight hundred and forty. A calculator gives
random numbers. Five hundred and seven is on the list, so we take it. Nine hundred and twelve is
too big, so we skip it. Sixty-three is on the list, so we take it. Five hundred and seven again is
a repeat, so we skip that too. Keep going until the sample is full."

**On screen:**
1. 0.0 s: the heading "Random samples" at (960, 120).
2. "every member has the same chance": the rule at (960, 210).
3. "draw names": a box outline at (700, 420) with five equal cards.
4. "Number the students": "Students 001 to 840" at (960, 600).
5. "Five hundred and seven is on the list": a `success` box "507" at (660, 700), "take".
6. "Nine hundred and twelve": a `danger` box "912" at (860, 700), "too big".
7. "Sixty-three": a `success` box "063" at (1060, 700), "take".
8. "a repeat": a `danger` box "507" at (1260, 700), "repeat".

**Duration:** 47 s

## Scene 5: Sample size

**Narration:**
"How big should a sample be? Suppose forty percent of the school likes football. A random sample of
ten might give sixty percent, just by chance. A sample of fifty gives forty-six percent. A sample of
two hundred gives forty-one and a half percent. The bigger random sample is closer to the truth, so
it is more reliable. But a bigger sample takes more time and money, so choose a size you can
collect."

**On screen:**
1. 0.0 s: the heading "Sample size" at (960, 120); an axis from 0% (x = 660) to 100% (x = 1460) at
   y = 700, ticks every 20%.
2. "forty percent of the school": a `brass` dashed line at 40% and "true value 40%".
3. "sample of ten": a bar to 60% at y = 300, "n = 10" on the left, "60%" on the right.
4. "A sample of fifty": a bar to 46% at y = 420.
5. "two hundred": a bar to 41.5% at y = 540.
6. "closer to the truth": "Bigger random sample: more reliable" at (960, 840).

**Duration:** 33 s

## Scene 6: A sample that does not represent

**Narration:**
"A sample must be like the population. Suppose the council asks only the students next to the
football pitch. Nine out of ten say football. But in the whole school, only forty percent do. This
sample is biased. The way it was chosen made football fans more likely to be picked. Volunteers, or
the people easiest to reach, often give biased samples too. And a bigger sample does not fix a
biased method. We look at bias in more detail in the next lesson."

**On screen:**
1. 0.0 s: the heading "Is the sample like the population?" at (960, 120); a yard of 60 dots
   (10 by 6) with a pitch on its left; 24 dots filled `brass` (likes football), 9 of them in the two
   columns next to the pitch.
2. "next to the football pitch": a dashed `skyDeep` box round the 10 dots by the pitch.
3. "Nine out of ten": "By the pitch: 9 of 10 = 90%".
4. "in the whole school": "Whole school: 24 of 60 = 40%".
5. "This sample is biased": the word "Biased" in `danger`.
6. "does not fix": "Bigger does not fix bias".

**Duration:** 37 s

## Scene 7: Systematic sampling

**Narration:**
"Another method is a systematic sample. You take members at equal steps along a list. Say the
council wants forty-two students from its list of eight hundred and forty. First find the step.
Eight hundred and forty divided by forty-two is twenty. Next, choose a random start from one to
twenty. Say it is seven. Then add twenty each time. Seven, twenty-seven, forty-seven, and so on.
The last one is eight hundred and twenty-seven. Always choose the start at random, so every student
has the same chance. And watch out for a list with a pattern that repeats at the same step."

**On screen:**
1. 0.0 s: the heading "Systematic sampling" at (960, 120); the numbers 1 to 100 in 5 rows of 20.
2. "find the step": "k = 840 ÷ 42" then "= 20" when said.
3. "Say it is seven": number 7 gets a `brass` ring; "start = 7".
4. "add twenty each time": rings on 27, 47, 67 and 87, one per beat, with jumps of +20.
5. "eight hundred and twenty-seven": "… 827" (7 + 41 × 20 = 827).
6. "Always choose the start at random": "Random start: 1 to k".

**Duration:** 45 s

## Scene 8: Choosing a method and summary

**Narration:**
"So which method should you use? Choose the one that suits the investigation, and say why. With a
full list, a random or a systematic sample is fair. Systematic is quicker when members come one
after another, like bottles on a factory belt. Avoid samples of volunteers, or of people who are
easy to reach. To sum up. The population is the whole group, and a sample is part of it. Random
samples give everyone the same chance. Bigger samples are more reliable. And a sample must
represent the population."

**On screen:**
1. 0.0 s: the heading "Choosing a method" at (960, 120).
2. "With a full list": "Full list: random or systematic".
3. "Systematic is quicker": "One after another: systematic".
4. "Avoid samples of volunteers": "Avoid: volunteers, easiest to reach" in `danger`.
5. "To sum up": the summary lines, one as each is said.
6. "must represent the population": a thin `brass` arc closes once with a dot at its end.

**Duration:** 40 s

## Timing check

| Scene | Seconds |
| ----- | ------- |
| 1     | 28      |
| 2     | 31      |
| 3     | 27      |
| 4     | 47      |
| 5     | 33      |
| 6     | 37      |
| 7     | 45      |
| 8     | 40      |
| Total | 288     |

Total about 4 minutes 48 seconds, inside the 4 to 5 minute target.
