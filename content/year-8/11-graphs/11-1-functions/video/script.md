# Functions: video script

- **Lesson:** Year 8, Unit 11 Graphs, lesson 11.1 Functions (with the Year 9 part: functions with
  two unknowns)
- **Target length:** about 4 minutes 20 seconds (8 scenes)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, eleven_v4), about 145 words a minute
- **Learning objectives:**
  - Write a function from a situation in words: an amount for each unit plus a fixed charge, with
    letters that fit the situation (c for cost, h for hours).
  - Explain what each number in a function shows.
  - Use a function forwards (substitute) and backwards (take away the fixed amount, then divide).
  - See that doubling the input does not double the output when there is a fixed charge.
  - Decide which values of a letter make sense in a situation.
  - Write and use a function with two unknowns, such as 5w + 15j = 60, and check a pair of values.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). Hook: can the
  team's jar of 420 pounds pay for more than two hours on a football pitch? Answered in scene 6.
  Running gag: Fares doubles everything, fixed charges included; his phone "owes him battery".
- **Characters (all invented):** Fares and his sister Shahd.
- **Pronunciation:** none needed. Letters are read as letters ("one hundred and twenty h").

**Canvas:** 1920 × 1080, background `paper`. Titles Jost, text Inter, maths KaTeX. The booking fee
is `brassDeep`, the hourly charge `skyDeep`, right `success`, wrong `danger`. Every step that goes
with words appears when they are said (`s.said`). Corner zones kept clear (x below 520 or above
1400, with y below 200 or above 780). One brass arc at the very end.

---

## Scene 1: Hook

**Narration:**
Fares and his friends want to book a football pitch. It costs a booking fee of sixty pounds, plus one hundred and twenty pounds for every hour. The team has four hundred and twenty pounds in a jar. Fares is sure that the jar only pays for two hours. By the end of this video, you will know exactly how many hours they get.

**On screen:**
1. 0.0 s: title "Functions" at (960, 130); a pitch outline (ink, surface fill) at (560..1360, 250..560) with a centre line and circle.
2. "a booking fee of sixty pounds": "Booking fee: 60 pounds" (`brassDeep`) under the pitch. "one hundred and twenty pounds for every hour": "+ 120 pounds an hour" (`skyDeep`).
3. "four hundred and twenty pounds in a jar": a jar box "420 pounds" at (1500, 420).
4. "only pays for two hours": "Fares: 2 hours" (`muted`). "you will know exactly": a large brass "?".

**Duration:** 26 s

---

## Scene 2: Writing a function

**Narration:**
His sister Shahd works out a few costs first. One hour costs one hundred and twenty, plus sixty, which makes one hundred and eighty pounds. Two hours cost two times one hundred and twenty, plus sixty, which makes three hundred pounds. The sixty is paid only once, however long they play. Let h be the number of hours, and c the cost in pounds. Then c equals one hundred and twenty h, plus sixty. This function gives the cost for any number of hours. The one hundred and twenty is the charge for each hour, and the sixty is the fixed booking fee.

**On screen:**
1. 0.0 s: heading "Write a function" at (960, 140).
2. "One hour costs": a row "1 hour" with a fee block "60" (`brassDeep`) and one hour block "120" (`skyDeep`), then "= 180".
3. "Two hours cost": a second row with the fee block and two hour blocks, then "= 300".
4. "paid only once": the two fee blocks pulse.
5. "let the letter h": "h = number of hours, c = cost in pounds" in `muted`.
6. "Then c equals": "c = 120h + 60" large; "the charge for each hour": label under 120; "the fixed booking fee": label under 60.

**Duration:** 40 s

---

## Scene 3: Using the function, and Fares doubles

**Narration:**
Fares does it his own way, as usual: one hour costs one hundred and eighty, so he says two hours cost three hundred and sixty. His answer pays the booking fee twice, and the pitch owner would love that. The function gives three hundred, because the sixty is paid only once. With a fixed charge, doubling the hours does not double the cost. For one and a half hours, one hundred and twenty times one and a half is one hundred and eighty. Add sixty, and the cost is two hundred and forty pounds.

**On screen:**
1. 0.0 s: "c = 120h + 60" at (960, 140).
2. Left: "Fares: 2 × 180 = 360" with two fee blocks and two hour blocks; "pays the booking fee twice": the second fee block turns `danger` and is crossed.
3. Right: "c = 120 × 2 + 60 = 300" in `success` at "The function gives three hundred".
4. "doubling the hours does not double the cost": a line across the bottom.
5. "For one and a half hours": "c = 120 × 1.5 + 60"; "one hundred and eighty plus sixty": "= 180 + 60"; "two hundred and forty pounds": "= 240".

**Duration:** 40 s

---

## Scene 4: A function that goes down

**Narration:**
Some functions go down instead of up, like a phone battery. Fares streams a match, and his battery starts at eighty-four percent and drops twelve percent every hour. After t hours the battery is b percent, where b equals eighty-four minus twelve t. After two hours, that is eighty-four minus twenty-four, which is sixty percent. After seven hours, the battery is down to zero. Fares tries nine hours and gets negative twenty-four percent, so now his phone owes him battery. Here, t only makes sense from zero to seven hours.

**On screen:**
1. 0.0 s: heading "A function that goes down" at (960, 140); a battery outline at (560, 470), filled to 84%.
2. "b equals eighty-four minus twelve t": "b = 84 − 12t" at (1180, 270).
3. A table t | b: "After two hours": t = 2, b = 60, the battery fill drops; "After seven hours": t = 7, b = 0.
4. "nine hours": t = 9, b = −24 in `danger`; "owes him battery".
5. "from zero to seven hours": "t from 0 to 7" in `success` under the table.

**Duration:** 42 s

---

## Scene 5: Two unknowns

**Narration:**
After the match, the team spends sixty pounds on drinks. Water costs five pounds a bottle, and juice costs fifteen pounds. With w waters and j juices, five w plus fifteen j equals sixty. This function has two unknowns, w and j. Can they buy three waters and three juices? Fifteen plus forty-five makes sixty, so that pair works. The numbers must be whole numbers, and with five waters the juices would cost thirty-five pounds. That is not a multiple of fifteen, so w cannot be five.

**On screen:**
1. 0.0 s: heading "Two unknowns" at (960, 140); "water 5 pounds" and "juice 15 pounds" price tags.
2. "Let w be": "w = number of waters, j = number of juices" in `muted`.
3. "So five w plus fifteen j equals sixty": "5w + 15j = 60" large.
4. "three waters and three juices": "w = 3, j = 3: 15 + 45 = 60" with "works" in `success`.
5. "With five waters": "w = 5: 25 + 15j = 60, so 15j = 35"; "not a multiple of fifteen": crossed in `danger`, "w cannot be 5".

**Duration:** 40 s

---

## Scene 6: Working backwards

**Narration:**
Back to the jar of four hundred and twenty pounds. We know the cost, so we work backwards to find h. One hundred and twenty h, plus sixty, equals four hundred and twenty. Take away the booking fee, and one hundred and twenty h equals three hundred and sixty. Divide by one hundred and twenty, and h equals three. Check: one hundred and twenty times three, plus sixty, makes four hundred and twenty. So they get three whole hours, and Fares is happy to be wrong for once.

**On screen:**
1. 0.0 s: the jar "420 pounds" at (1500, 300); heading "Work backwards" at (960, 140).
2. "One hundred and twenty h, plus sixty": "120h + 60 = 420".
3. "Take away the booking fee": "− 60" in `muted`, then "120h = 360".
4. "Divide both sides": "÷ 120", then "h = 3" in `success`, boxed.
5. "Check by putting it back": "120 × 3 + 60 = 420".
6. "three whole hours": "3 hours" beside the jar in `success`; "Fares: 2 hours" crossed.

**Duration:** 38 s

---

## Scene 7: Your turn

**Narration:**
Now it is your turn to write a function. A class trip to the pyramids costs nine hundred pounds for the bus, plus fifty pounds for each student. Write a function for the cost c when s students go. Then find how many students can go for two thousand four hundred pounds. Pause the video now and try both parts yourself. The function is c equals fifty s plus nine hundred. Take nine hundred from two thousand four hundred, and fifty s equals one thousand five hundred. Divide by fifty, and thirty students can go.

**On screen:**
1. 0.0 s: heading "Your turn" at (960, 140).
2. "nine hundred pounds for the bus": "Bus: 900 pounds"; "fifty pounds for each student's ticket": "+ 50 pounds a student".
3. "Write a function": "1. Write a function for c." "Then find how many": "2. How many students for 2400 pounds?"
4. "Pause the video": "Pause the video" in `brassDeep`.
5. "The function is": "c = 50s + 900" in `success`; then the working lines; "thirty students": "s = 30" boxed.

**Duration:** 42 s

---

## Scene 8: Summary

**Narration:**
A function shows how one quantity depends on another, such as cost on time. Choose letters that fit, like c for cost and h for hours. A number times the letter is the amount for each unit, and a number added on is a fixed charge. To work backwards, take away the fixed amount, then divide. Check which values make sense in the situation. A function can also have two unknowns, like waters and juices. And remember Fares: never double a fixed charge.

**On screen:**
1. 0.0 s: heading "Summary" at (960, 140).
2. With each sentence, its line from y = 250.
3. At the end: one thin brass arc closes under the list.

**Duration:** 40 s
