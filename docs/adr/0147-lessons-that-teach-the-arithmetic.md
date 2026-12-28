# 0147: Lessons that teach the arithmetic, or how a number is written

Status: accepted, 28 December 2026 (owner's decision)

## Context

ADR 0145 made every equal answer right. In "Multiplying decimals" a kid could then answer a word problem with `0.4 x 0.25` and never multiply. The owner: "Should the lessons that teach the arithmetic itself require the final number? Yes." In the same way "as a mixed number" took `17.5`, because a plain number was never held to the form asked for; he decided to hold it there only in the lessons that teach that form.

## Decision

1. **A lesson pack names what it teaches** where that changes the marking: `lesson.skill`, a list of `arithmetic` and `number_form`, empty where neither is the skill. The content check asks every pack with typed questions for it, so a new lesson cannot forget. It is chosen by the lesson's topic, not question by question. It is read by the content check only and is not stored, so it needs no migration.
2. **`arithmetic`**: every typed question whose answer is a number, or a list of numbers, has `form: "number"`, so a sum is `wrong_form`; also where the sum has several steps, since the arithmetic is the skill. A finished fraction or mixed number is a finished answer: where the value is not whole and the question does not ask for a decimal or a rounding, the key takes it (`allow_fraction` with `written_as` `decimal`, `mixed_number`, `simplest_fraction`), so 73.5 is also `73 1/2` and `147/2`, but not `735/10`, which still has a division to do.
3. **`number_form`**: a numeric key that takes fractions says how the number may be written, `written_as`: `fraction`, `simplest_fraction`, `mixed_number`, `decimal`, one or more. `["mixed_number"]` takes `17 1/2` and refuses `17.5` and `35/2` as `wrong_form`. A whole number has one way to be written and always passes. Exact keys were strict already.
4. **The engine reads the key only.** It does not know lessons, so a question means the same in a quiz, in a chapter exam and in the panel.
5. Everywhere else a plain number stays free: `0.2` for a probability asked as a fraction is right.

## Addendum, 28 December 2026: a solved inequality is a number too

The lessons that teach solving inequalities had `skill: []`, so `x > 3-7` was right for "Solve x + 7 > 3", while the equation lessons refused `(25+11)/6`. Solving is arithmetic by point 2, so "Solving inequalities", "Multiplying by a negative" and "Recap: Solving inequalities" now have `arithmetic`. Reading, joining and listing inequalities is not solving: those lessons keep `[]`.

- The content check counts an inequality with one letter and numbers (`x > -4`, `7 >= x`, `-2 < x <= 4`) as an answer that is a number, and asks for `form: "number"`. `2x > 16` is not one.
- With a `form` the engine takes an inequality only as an accepted form is written: signs (`≤`, `<=`, `\le`), dashes, spaces and capitals are read alike, but the numbers are compared as text. So the key lists both ways round, `=<` and `=>`, and each bound also as `-4.0`, `-4.00` and `(-4)`. Finished bounds in other spellings (`x > -04`, `x > -4.000`, `x <= (7)`, `x <= 7/1`) were right before and are `wrong_form` now. Later: let the engine compare the numbers of an inequality by value, then the lists can go back to one form.

## Checks

`content-equal-answers.test.ts` types every one-step sum of a question's own numbers that has the value of its key, for every key with `number`, and expects `wrong_form`; it does the same for each bound of every "Solve" inequality, whatever its key says. `key-check.test.ts` holds what the content check asks.
