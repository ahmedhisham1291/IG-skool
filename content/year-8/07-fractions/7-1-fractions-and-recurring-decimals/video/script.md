# Fractions and recurring decimals: video script

- **Lesson:** Year 8, Unit 7 Fractions, lesson 7.1 Fractions and recurring decimals
- **Target length:** 4 to 5 minutes (8 scenes, 3 779 narrated characters); the recording of 15 Dec 2026 is 245.4 s, 250.5 s with its five scene-break silences (4 min 10 s)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a minute
- **Learning objectives:**
  - Write a fraction as a decimal with equivalent fractions or by division (a written method).
  - Tell terminating decimals from recurring decimals by watching the remainders.
  - Write recurring decimals in dot notation.
  - Build the decimal of a fraction from a unit fraction you know, and decide from it whether the fraction terminates or recurs.
  - Decide from the denominator of a fraction in its simplest form whether it terminates.
  - Explain why a calculator shows a rounded last digit, and why zero point nine recurring equals one.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). A mystery in the first ten seconds (the calculator says two thirds ends in a seven: who is right, Khaled or Menna?), paid off in scene 5 (it rounded) and again in scene 7 (zero point nine recurring is exactly one). Everyday Egyptian examples: a pizza shared by three friends, a microbus ride to school. Running gag: Khaled trusts the calculator and his first glance completely, and promises to wash the dishes if he is wrong; he ends up washing them. Every number, definition and method is exact; the humour never changes the maths.
- **Characters (all invented):** Khaled and his sister Menna. They appear in no other lesson.
- **Book check:** the core follows the two book sections the lesson covers (Year 8 "Fractions and recurring decimals", Year 9 "Fractions and recurring decimals"): equivalent fractions and division, terminating and recurring decimals, dot notation, unit fractions, deducing from a unit fraction, simplest form first, the calculator's rounded last digit, and zero point nine recurring equals one. Turning a recurring decimal into a fraction with algebra is in neither book; it is only an extra in the notes.
- **Pronunciation:** no notes.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Divisions are written in Jost 72 in `ink`, with the
  answer on top in `skyDeep` and the carried remainders small in `brassDeep`.
- Titles in Jost 500, maths in KaTeX, labels in Inter. Sentence case. Dot notation is KaTeX
  `\dot{}` over the first and last digit of the block.
- x and y below are the centre of an item in canvas pixels. Nothing small sits in the corner
  zones (x < 520 or x > 1400, with y < 200 or y > 780). Every step that goes with words appears
  when they are said (`s.said`).

---

## Scene 1: Hook

**Narration:**
Three friends share one pizza, so each friend gets one third. Khaled types one divided by three, and the screen fills up with threes. Then he works out two thirds, and the last digit is a seven! Khaled says the calculator is never wrong, so two thirds ends in a seven. His sister Menna says it simply ran out of room. By the end of this video, you will know who is right.

**On screen:**
1. 0.0 s: Title "Fractions and recurring decimals" at (960, 150), Jost 52. A pizza: circle radius 170 at (600, 580), `brassDeep` outline on `surface`.
2. "each friend gets one third": three cuts from the centre at −90°, 30° and 150° are drawn; "1/3 each" at (600, 340).
3. "types one divided by three": "1 ÷ 3" at (1260, 270) and a display box (600 × 120) at (1260, 370). "fills up with threes": "0.3333333333" in it, Jost 60.
4. "works out two thirds": "2 ÷ 3" at (1260, 490), a second display at (1260, 590), "0.666666666"; "the last digit is a seven": the last digit "7" appears and is ringed in `danger`.
5. "never wrong": "Khaled: never wrong" in `muted` at (1060, 730), left-aligned; "ran out of room": "Menna: out of room" in `skyDeep` at (1060, 790). "who is right": a brass question mark pops at (1660, 480).

**Duration:** 30 s

---

## Scene 2: A fraction is a division

**Narration:**
A fraction is a division, so seven eighths means seven divided by eight. Seven twenty-fifths is quicker: the equivalent fraction is twenty-eight hundredths, or zero point two eight. For eighths, use short division on seven point zero zero zero. Eight into seventy goes eight times, with a remainder of six. Eight into sixty goes seven, remainder four, and eight into forty goes five exactly. The remainder is zero, so seven eighths is zero point eight seven five. A decimal that comes to an end is a terminating decimal.

**On screen:**
1. 0.0 s: Heading "A fraction is a division" at (960, 120), Jost 56. A short division bracket: 8 into 7 at (720, 600).
2. "so seven eighths means": "7/8 =" at (960, 230); "seven divided by eight": "7 ÷ 8".
3. "Seven twenty-fifths is quicker": "7/25 =", then "28/100 =" and "0.28" at (960, 350), each part when said.
4. "seven point zero zero zero": the dividend ".000"; then "0." on top and the carried 7.
5. The lines "70 ÷ 8 = 8 r 6", "60 ÷ 8 = 7 r 4", "40 ÷ 8 = 5 r 0" at x = 1180 (left), y = 520, 600, 680, each part when said, with each digit on top and each carry.
6. "so seven eighths is": "7/8 = 0.875" at (960, 800), the decimal at its words; "is a terminating decimal": "terminating decimal" in `success` at (960, 900).

**Duration:** 46 s

---

## Scene 3: When the division never ends

**Narration:**
Now divide one by three, just as Khaled did. Three into ten goes three times, with a remainder of one. Then three into ten again, and the remainder is one again. The same remainder came back, so the same step repeats for ever. One third is zero point three three three, without end. That is a recurring decimal, where a digit or a group of digits repeats for ever.

**On screen:**
1. 0.0 s: Heading "When the division never ends" at (960, 120). Short division of 1.0000 by 3 at (620, 440), the "0." on top and the first carried 1.
2. "Three into ten goes": "10 ÷ 3 = 3 r 1" at (1180, 360), each part and the digit on top when said; "three into ten again": the second line and digit.
3. "same remainder came back": the first and the latest carried 1 ringed; "step repeats for ever": the next two digits and carry.
4. "One third is": "1/3 = 0.333…" at (960, 640); "That is a recurring decimal": "recurring decimal" in `brassDeep` at (960, 740); "a group of digits": "a digit or a group of digits repeats for ever" in `muted` at (960, 830).

**Duration:** 40 s

---

## Scene 4: Dot notation

**Narration:**
In dot notation, put a dot over the first and last digit that repeat. One third is zero point three, with a dot over the three. Three elevenths is zero point two seven two seven, so the two and the seven get dots. One sixth is zero point one six six six, so only the six gets a dot. Two sevenths repeats a block of six digits, so dots go over the two and the four.

**On screen:**
1. 0.0 s: Heading "Dot notation" at (960, 120).
2. "put a dot over the first": "A dot over the first and last digit that repeat" at (960, 220), Inter 40.
3. Four rows, each when said: the long form right-aligned at x = 900, "=" at 960, the dot form left-aligned at 1020 in `skyDeep`: 1/3 = 0.333… = 0.3̇ (y 340); 3/11 = 0.2727… = 0.2̇7̇ (y 470); 1/6 = 0.1666… = 0.16̇ (y 600); 2/7 = 0.285714 285714… = 0.2̇85714̇ (y 740).
4. "only the six gets a dot": the 0.16̇ pulses and "only the 6 repeats" in `muted` appears at (1300, 600).

**Duration:** 38 s

---

## Scene 5: Build from a unit fraction

**Narration:**
A unit fraction has a numerator of one, like one sixteenth or one eleventh. One sixteenth is zero point zero six two five, which terminates. So three sixteenths is three times that: zero point one eight seven five. One eleventh is zero point zero nine recurring, so three elevenths is zero point two seven recurring. Khaled's two thirds is two times zero point three recurring, which is zero point six recurring. His screen only has room for ten digits, so it rounds the last six up to seven. Sorry Khaled, it rounded, so Menna wins round one.

**On screen:**
1. 0.0 s: Heading "Build from a unit fraction" at (960, 120). "A unit fraction has": "A unit fraction has a numerator of 1" at (960, 215).
2. "One sixteenth is": "1/16 = 0.0625" at (640, 330); "So three sixteenths is": "3/16 = 3 × 0.0625" at (640, 440), "= 0.1875" when said; "terminating" in `success` at (640, 530).
3. "One eleventh is": "1/11 = 0.0̇9̇" at (1290, 330); "so three elevenths is": "3/11 = 3 × 0.0̇9̇" at (1290, 440), "= 0.2̇7̇" when said; "recurring" in `brassDeep` at (1290, 530).
4. "two times zero point three recurring": "2/3 = 2 × 0.3̇" at (960, 650), "= 0.6̇" when said.
5. "only has room for ten digits": a display "0.6666666667" at (900, 790); "rounds the last six up to seven": the 7 ringed in `danger` and "rounded" at (1240, 790). "Menna wins round one": "Menna 1, Khaled 0" in `skyDeep` at (960, 905).

**Duration:** 46 s

---

## Scene 6: Which fractions terminate?

**Narration:**
Can you tell without dividing, by looking at the denominator? First write the fraction in its simplest form, then write the denominator in prime factors. If the only primes are two and five, it terminates, and any other prime means it recurs. This works because decimals are built from tens, and ten is two times five. Khaled spots a three in twelve, and promises to wash the dishes if three twelfths terminates. But three twelfths simplifies to one quarter, which is zero point two five. It terminates, so Khaled is washing the dishes tonight.

**On screen:**
1. 0.0 s: Heading "Will it terminate?" at (960, 120).
2. Three steps at x = 560 (left), y = 230, 296, 362, Inter 36, each when said: "1. Write the fraction in its simplest form." "2. Write the denominator in prime factors." "3. Only 2s and 5s: it terminates. Any other prime: it recurs."
3. "ten is two times five": "10 = 2 × 5" in `skyDeep` at (960, 470).
4. "Khaled spots a three": "3/12" at (960, 590); "three in twelve": ": 12 = 2² × 3", the 3 ringed in `danger`. "promises to wash the dishes": "Khaled: it recurs, or I wash the dishes" in `muted` at (960, 685).
5. "But three twelfths simplifies": "3/12 =", "1/4 =", "0.25" at (960, 790), each part when said; "Khaled is washing the dishes": "terminates: Khaled washes the dishes" in `success` at (960, 895).

**Duration:** 46 s

---

## Scene 7: Zero point nine recurring

**Narration:**
Now for Menna's favourite puzzle, about the ninths. One ninth is zero point one recurring, two ninths is zero point two recurring, and so on. Eight ninths is zero point eight recurring, so nine ninths must be zero point nine recurring. But nine ninths is exactly one, so zero point nine recurring equals one. With the pizza, one third plus two thirds is one whole. In decimals, zero point three recurring plus zero point six recurring makes zero point nine recurring, which is exactly one.

**On screen:**
1. 0.0 s: Heading "Zero point nine recurring" at (960, 120).
2. Rows 1/9 = 0.1̇ to 8/9 = 0.8̇ in two columns (1/9 to 4/9 at x = 720, 5/9 to 8/9 at x = 1200; y = 250, 340, 430, 520): the first two when said, 3/9 to 7/9 at "and so on", 8/9 at "Eight ninths is".
3. "so nine ninths must be": "9/9 = 0.9̇" in `brassDeep` at (960, 640); "zero point nine recurring equals one": "= 1" in `success`.
4. "With the pizza": the rows fade; "1/3 + 2/3 = 1" at (960, 300), the 1 at "is one whole"; "0.3̇ + 0.6̇ =" at (960, 430), "0.9̇" at "makes zero point nine recurring" and "= 1" at "which is exactly one".

**Duration:** 40 s

---

## Scene 8: Recap and your turn

**Narration:**
To recap, a remainder of zero means the decimal terminates, and a remainder that comes back means it recurs. Use dot notation, build from unit fractions, and check the denominator. Your challenge: Menna's microbus ride to school takes twenty-five minutes. As a fraction of an hour, is it a terminating or a recurring decimal? Pause the video and try it yourself. Twenty-five sixtieths simplifies to five twelfths, and twelve is two squared times three. Three is not a two or a five, so it recurs: zero point four one six, with the six recurring. Well done, you are ready for the quiz.

**On screen:**
1. 0.0 s: Heading "Recap" at (960, 120).
2. Four recap rows at x = 566 (left), y = 240, 312, 384, 456, Inter 34, each with a brass dot, each when said.
3. "Your challenge": the rows fade; a card (900 × 190) at (960, 325): "Challenge: a microbus ride of 25 minutes." and, at "As a fraction of an hour", "As a fraction of an hour: terminating or recurring?".
4. "Pause the video": a small brass arc is drawn at the card's top right (1360 to 1400, 210 to 250).
5. "Twenty-five sixtieths": "25/60 = 5/12" at (960, 530); "twelve is two squared": "12 = 2² × 3" at (960, 640), the 3 ringed at "Three is not a two"; "so it recurs": "5/12 = 0.416̇" at (960, 760), the decimal at its words; "with the six recurring": "recurring: only the 6 repeats" in `brassDeep` at (960, 860).

**Duration:** 50 s

---

**Total:** 30 + 46 + 40 + 38 + 46 + 46 + 40 + 50 = 336 s planned; the voice reads faster than the plan
(lesson 1.1: 336 s planned, 316.6 s recorded).
