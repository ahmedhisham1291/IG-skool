# Generating sequences: video script

- **Lesson:** Year 8, Unit 9 Sequences and functions, lesson 9.1 Generating sequences
- **Target length:** about 4 minutes 30 seconds (8 scenes, about 3 600 narrated characters)
- **Voice:** "Sattar - Warm Egyptian explainer" (ElevenLabs, model eleven_v4), about 145 words a
  minute
- **Learning objectives:**
  - Find and use a term-to-term rule, including steps that are fractions or decimals.
  - Generate a sequence from a first term and a two-step rule, doing the steps in order.
  - Tell a linear sequence from a non-linear one by the differences between consecutive terms.
  - Generate sequences from rules with squares.
  - Work backwards from a later term to an earlier one with inverse operations, last step first.
- **Style:** lively lesson (docs/CONTENT_AGENT_BRIEF.md, "Style: lively lessons"). A riddle in
  the first ten seconds (Yehia doubles and adds one again and again; his fourth number is 47: what
  was his first?), solved in scene 7. Everyday examples: the family group chat, a mint plant on
  the balcony, a phone battery during a game. Running gag: Teta (grandmother) always answers
  first. Rawan makes the classic mistake (undoing the steps in the wrong order) and gets a first
  number of 4.125, which Yehia never picks. Every number and method is exact.
- **Characters (all invented):** Yehia, his sister Rawan, and their grandmother, Teta.
- **Pronunciation:** none needed.

## Style notes for the animator

- Canvas 1920 × 1080, background `paper`. Terms sit in `surface` boxes with an `ink` border.
  Jumps between terms are `skyDeep` arcs with arrow heads and a label; backward jumps are
  `brassDeep`.
- Titles and numbers in Jost, words in Inter, maths in KaTeX. Sentence case.
- Nothing small in the four corner zones of section 9 of the content brief.
- Every step that goes with words appears when they are said (`s.said`). x and y are centres in
  canvas pixels.

## Scene 1: Hook

**Narration:**
"Yehia sends a riddle to the family group chat. I picked a number, then I doubled it and added one, again and again. My fourth number is forty-seven, so what was my first? His sister Rawan starts guessing wildly, while Teta, their grandmother, asks for one minute. By the end of this video, you will beat Teta to the answer."

**On screen:**
1. 0.0 s: title "Generating sequences" at (960, 130), Jost 60 px; a chat card (1100 × 260) at (960, 400).
2. "I picked a number": the riddle lines appear in the card, each when said.
3. "My fourth number": four term boxes at y = 640, x = 660 to 1260: "?", "?", "?", "47" (brass).
4. "starts guessing": "Rawan: 10? 3.7? 20?" at (700, 820), `muted`.
5. "Teta, just replies": "Teta: one minute" at (1220, 820).
6. "beat Teta": the first box pulses.

**Duration:** 26 s

## Scene 2: Term-to-term rules

**Narration:**
"A sequence is a list of numbers that follows a rule, and each number is a term. The term-to-term rule tells you how to get from one term to the next. Rawan's mint plant is three centimetres tall and grows one and a quarter centimetres every week. The first term is three, and the rule is add one and a quarter. The terms are three, four and a quarter, five and a half, six and three quarters, and eight. Making terms from a first term and a rule is called generating the sequence. Rules can subtract decimals too: Yehia's phone battery starts at sixty percent and drops two point five in every round of his game."

**On screen:**
1. 0.0 s: title "Term-to-term rules" at (960, 130).
2. "Rawan's mint plant": label "Mint plant (cm)" at (120, 330), left; term boxes at y = 330, x = 600 to 1480, each when said; "+1¼" hops above; "1st term" under the first box.
3. "Making terms": "Generate: first term + rule" at (960, 500), brass underline.
4. "phone battery": label "Battery (%)" at (120, 720); boxes 60, 57.5, 55 and "…" with "−2.5" hops.

**Duration:** 50 s

## Scene 3: Two-step rules

**Narration:**
"Some rules have two steps, done in the order they are written. Start at four, with the rule multiply by three, then subtract five. Four times three is twelve, minus five is seven, and the next terms are sixteen and forty-three. Now swap the order to subtract five, then multiply by three. Four minus five is negative one, times three is negative three, and the next term is negative twenty-four. A different order gives a completely different sequence."

**On screen:**
1. 0.0 s: title "Two-step rules" at (960, 130).
2. "multiply by three, then subtract five": rule card "×3, then −5" at (960, 240); boxes 4, 7, 16, 43 at y = 380, each when said; the working line at (960, 500) changes with each term.
3. "swap the order": rule card "−5, then ×3" at (960, 620) in `skyDeep`; boxes 4, −3, −24 at y = 760; working at (960, 880).
4. "the order really matters": both rule cards pulse.

**Duration:** 42 s

## Scene 4: Linear or non-linear

**Narration:**
"Now look at the differences between consecutive terms. In the mint plant sequence, every difference is one and a quarter. Terms that go up or down by the same amount each time make a linear sequence. In four, seven, sixteen, forty-three, the differences are three, nine and twenty-seven. When the differences change, the sequence is non-linear. A rule can even list them: start at five, then add two, add four, add six, to get five, seven, eleven, seventeen. Square and triangular numbers are non-linear too."

**On screen:**
1. 0.0 s: title "Linear or non-linear?" at (960, 130); row 3, 4¼, 5½, 6¾ at y = 300.
2. "every difference": the "+1¼" hops; "Linear: the same difference" at (960, 420) in `success`.
3. "In four, seven": row 4, 7, 16, 43 at y = 600; "the differences are": hops +3, +9, +27; "Non-linear: the differences change" at (960, 720) in `skyDeep`.
4. "A rule can even list": the first row is replaced by 5, 7, 11, 17 with hops +2, +4, +6.
5. "Square numbers": "1, 4, 9, 16, … and 1, 3, 6, 10, …" at (960, 860).

**Duration:** 40 s

## Scene 5: Rules with squares

**Narration:**
"With squares in a rule, the terms can grow very fast. Start at two, with the rule square, then add one. Two squared plus one is five, five squared plus one is twenty-six, and then comes six hundred and seventy-seven. Swap the steps to add one, then square, and you get two, nine, one hundred. Teta likes a calmer rule: start at four, square, then subtract twelve. Sixteen minus twelve is four again, so every term is four."

**On screen:**
1. 0.0 s: title "Rules with squares" at (960, 130).
2. "square, then add one": rule card at (960, 240); boxes 2, 5, 26, 677 at y = 380; working at (960, 500).
3. "add one, then square": rule card at (960, 620); boxes 2, 9, 100 at y = 760.
4. "keep the same term": the second rule and row are replaced by "square, then −12" and 4, 4, 4, 4.
5. "Teta says": "Teta: my kind of sequence" at (960, 890), `muted`.

**Duration:** 40 s

## Scene 6: Working backwards

**Narration:**
"Sometimes you know a later term and need an earlier one, so you work backwards with inverse operations. The rule is multiply by three, then subtract four, and the fourth term is twenty-nine. Undo the last step first: add four, then divide by three. Twenty-nine plus four is thirty-three, divided by three is eleven, the third term. Then eleven gives five, and five gives three. Check it forwards and you get three, five, eleven, twenty-nine."

**On screen:**
1. 0.0 s: title "Working backwards" at (960, 130); rule card "×3, then −4" at (960, 240); boxes "?", "?", "?", "29" at y = 400.
2. "Undo the last step first": "Undo: +4, then ÷3" at (960, 560) in `brassDeep`.
3. Each backward step: a brass arc under the boxes from right to left; the "?" becomes the term; the working line at (960, 700) changes.
4. "Check it forwards": "3 → 5 → 11 → 29" with a tick at (960, 850).

**Duration:** 40 s

## Scene 7: Back to the riddle

**Narration:**
"Back to the riddle, where Rawan works backwards in the wrong order. She halves first, then subtracts one, so her first number comes out as four point one two five. Yehia replies with a row of laughing faces. The rule was double, then add one, so undo the add one first. Forty-seven minus one is forty-six, and half of that is twenty-three. Twenty-three gives eleven, and eleven gives five. Yehia's first number was five: five, eleven, twenty-three, forty-seven. Teta answered five in under a minute, of course."

**On screen:**
1. 0.0 s: title "Back to the riddle" at (960, 130).
2. "Rawan works backwards": left column header "Rawan: ÷2 first" at (600, 250), `danger`; her three lines at y = 350, 440, 530; at "laughing faces": a cross over her answer and "Yehia: ha ha ha ha" at (600, 640).
3. "undo the add one first": right column header "−1 first, then ÷2" at (1300, 250), `success`; three lines at y = 350, 440, 530, each when said.
4. "Yehia's first number was five": boxes 5, 11, 23, 47 at y = 760 in `success`.
5. "Teta answered": "Teta: 5. Easy." at (960, 890).

**Duration:** 46 s

## Scene 8: Recap and your turn

**Narration:**
"To recap: do the steps of a rule in order, equal differences mean linear, and to go backwards, undo the last step first. Here is your challenge, so pause the video and try it. The first term is two, and the rule is multiply by three, then add one. What is the fourth term, and is the sequence linear? Two gives seven, seven gives twenty-two, and twenty-two gives sixty-seven. The differences are five, fifteen and forty-five, so it is non-linear. Now you are ready for the quiz, and maybe even for Teta."

**On screen:**
1. Three recap rows at x = 240, y = 230, 340, 450, each with a brass dot, each when said.
2. "Here is your challenge": the rows fade; a card at (960, 330): "Your turn: first term 2, rule ×3, then +1. The 4th term? Linear or not?"; "pause the video": a brass arc closes at (1560, 260).
3. Boxes 2, 7, 22, 67 at y = 600, each when said; hops +5, +15, +45 under them at "the differences".
4. "so it is non-linear": "4th term 67, non-linear" at (960, 830) in `success` with a tick.

**Duration:** 46 s

---

**Total:** 26 + 50 + 42 + 40 + 40 + 40 + 46 + 46 = 330 s planned; the voice reads faster than the
plan (about 4 minutes 30 seconds expected).
