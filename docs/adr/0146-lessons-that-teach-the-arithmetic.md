# 0146: Lessons that teach the arithmetic, or how a number is written

Status: accepted, 28 December 2026 (owner's decision)

## Context

ADR 0145 made every equal answer right. In "Multiplying decimals" a kid could then answer a word problem with `0.4 x 0.25` and never multiply. The owner: "Should the lessons that teach the arithmetic itself require the final number? Yes." In the same way "as a mixed number" took `17.5`, because a plain number was never held to the form asked for; he decided to hold it there only in the lessons that teach that form.

## Decision

1. **A lesson pack names what it teaches** where that changes the marking: `lesson.skill`, a list of `arithmetic` and `number_form`. It is chosen by the lesson's topic, not question by question. It is read by the content check only and is not stored, so it needs no migration.
2. **`arithmetic`**: every typed question with one number for its answer has `form: "number"`, so a sum is `wrong_form`. Where the arithmetic is one step of a longer problem (the profit after sharing in a ratio) the author writes `form: "any"`, which keeps the rule of 0145. A key without either fails the content check.
3. **`number_form`**: a numeric key that takes fractions says how the number may be written, `written_as`: `fraction`, `simplest_fraction`, `mixed_number`, `decimal`, one or more. `["mixed_number"]` takes `17 1/2` and refuses `17.5` and `35/2` as `wrong_form`. Exact keys were strict already.
4. **The engine reads the key only.** It does not know lessons, so a question means the same in a quiz, in a chapter exam and in the panel.
5. Everywhere else a plain number stays free: `0.2` for a probability asked as a fraction is right.

## Checks

`content-equal-answers.test.ts` types every one-step sum of a question's own numbers that has the value of its key, for every key with `number`, and expects `wrong_form`. `key-check.test.ts` holds what the content check asks.
