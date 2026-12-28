# 0145: An answer is judged by its maths, not its spelling

Status: accepted, 28 December 2026 (owner's decision)

## Context

The owner: "if your app is expecting 314 as a result and the kid wrote 10x10x3.14 then you should make it pass", and "make this as a generic rule for all lessons, quiz, exams". Until now nothing a pupil typed was worked out: a key listed every form it took, and `10 × 10 × 3.14` or `r × r × π` was wrong unless an author had thought of it. The keypad had `×` and `÷` on its second page, where the owner did not find them.

## Decision

1. **Any equal answer is right**, for every numeric and exact question of every quiz and exam, with nothing to switch on. A calculation equal to a number passes (`10x10x3.14`, `628 ÷ 2`); so does an expression equal to a formula (`r x r x pi` for `πr²`). In a formula 3.14, 3.142 and 22/7 may stand for π.
2. **Three things hold an equal answer back.**
   - The question asks for a form in words. The key says so in `form`: `simplest`, `expanded`, `factorised`, `power`, `calculation`, `fraction`, `decimal`, `number`, `ratio`, `standard_form` take the key's own form; `in_terms_of_pi` and `formula` take any equal expression, the first with no decimal for π. A right value in another form is `wrong_form`, which already has its words in the app.
   - The question shows the calculation itself. "Work out 10 × 10 × 3.14" is not answered by typing it back. When any expression in the question's text has the value of the key, no calculation is accepted, in any order, only the result. This is read from the stem; there is no flag to forget.
   - The question asks for a rounding. The calculation must come to a number with no more places than asked: `3.14 × 5 × 5` is 78.5 and right, `π × 5²` still has to be rounded and is `precision`. With 3.14, 3.142 or 22/7 typed in the calculation, the key may also be met with π in its place, unless the question gives its own value of π.
3. **How two expressions are compared** (`algebra.ts`): each becomes a quotient of two polynomials over its letters, π and square roots, with exact `BigInt` fractions as coefficients. They are equal when the cross products are the same polynomial. Trying a few values of the letters was the alternative; it is shorter, but it rounds and can accept a near miss, while this cannot. What the form cannot hold (a letter in a power, the root of a sum, ±) is compared as written, as before. An answer with a letter the key does not have is never equal.
4. **`x`** is a times sign between two factors when no accepted form of the key has an x; otherwise the older rule (0046) stays: only between two numbers.
5. The words of a question are read by one function, `formAskedFor()`. The engine uses it for a key without `form` (a question written in the panel), and the content check uses it to demand `form` in a pack.
6. **The keypad** has five rows: `+ − × ÷ /`, brackets, `±`, `=`, `π`, `√`, `x²`, `xⁿ` and the arrows of the caret on the first page, the letters `x y n r d a b h l w` and the other signs on the second. The screen scrolls to the answer at each key.

## Limits

Letters are given 200 characters at most, brackets 40 deep, powers up to 60, 200 terms and 20,000 products of terms; beyond that an answer is not worked out. No `eval`.

A rounded result reached with 3.14 and typed alone (`314` for 314.2) stays wrong: the number does not say how it was reached, and every such question in the packs names the value of π to use.

## Checks

`equal-answers.test.ts` holds the accepted, the refused and the hostile answers. `content-equal-answers.test.ts` goes over every typed question under `content/`: an equal sum is accepted, the shown calculation is refused, and every accepted form can be typed with the keypad.
