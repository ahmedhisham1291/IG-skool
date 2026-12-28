# 0145: An answer is judged by its maths, not its spelling

Status: accepted, 28 December 2026 (owner's decision)

## Context

The owner: "if your app is expecting 314 as a result and the kid wrote 10x10x3.14 then you should make it pass", and "make this as a generic rule for all lessons, quiz, exams". Until now nothing a pupil typed was worked out: a key listed every form it took, and `10 × 10 × 3.14` or `r × r × π` was wrong unless an author had thought of it. The keypad had `×` and `÷` on its second page, where the owner did not find them.

## Decision

1. **Any equal answer is right**, for every numeric and exact question of every quiz and exam, with nothing to switch on. A calculation equal to a number passes (`10x10x3.14`, `628 ÷ 2`); so does an expression equal to a formula (`r x r x pi` for `πr²`). In a formula 3.14, 3.142 and 22/7 may stand for π.
2. **Three things hold an equal answer back.**
   - The question asks for a form in words. The key says so in `form`: with `simplest`, `expanded`, `factorised`, `power`, `calculation`, `fraction`, `decimal`, `number`, `ratio` and `standard_form` no sum and no other equal expression is taken, only what was taken before this record; `in_terms_of_pi` and `formula` take any equal expression, the first with no decimal for π. A right value held back is `wrong_form`. `form` says nothing about one plain number: a decimal where a fraction was asked stays right, and so does a fraction where a decimal was asked and the key has `allow_fraction`. The owner decided on 28 December to be stricter only in the lessons that teach the form; ADR 0147.
   - The question shows the calculation itself. "Work out 10 × 10 × 3.14" is not answered by typing it back. When any expression in the question's text has the value of the key, no calculation is accepted, in any order, only the result. This is read from the stem; there is no flag to forget.
   - The question asks for a rounding. The calculation must come to a number with no more places than asked: `3.14 × 5 × 5` is 78.5 and right, `π × 5²` still has to be rounded and is `precision`. A sum is right only when its own value is: `3.14 × 10 × 10` is 314, so it is right for 314 and wrong for 314.2, exactly as `314` typed alone.
3. **How two expressions are compared** (`algebra.ts`): each becomes a quotient of two polynomials over its letters, π and square roots, with exact `BigInt` fractions as coefficients. They are equal when the cross products are the same polynomial. Trying a few values of the letters was the alternative; it is shorter, but it rounds and can accept a near miss, while this cannot. What the form cannot hold (a letter in a power, the root of a sum, ±) is compared as written, as before. An answer with a letter the key does not have is never equal.
4. **`x`** is a times sign between two factors when no accepted form of the key has an x; otherwise the older rule (0046) stays: only between two numbers.
5. **Units.** A capital letter that names another unit is read as that unit: `Mm`, `Mg`, `Ml`, `Gm`, `GB` are not `mm`, `mg`, `ml`, `m`, `Gb`. Other spellings are still forgiven: `KM`, `Kg`, `CM^2`, `L`, `MM` and `ML` (millilitres, typed with capitals on; except where a lesson teaches the prefixes, ADR 0148), and `gb` in small letters is a gigabyte. An equal amount in another unit (`45 mg` for 0.045 g) is ADR 0148.
6. No new feedback code was added for a sum typed back: the database lists the codes, and the apps already on phones refuse a reply with one they do not know. The words of `wrong_form` cover it.
7. The words of a question are read by one function, `formAskedFor()`. The engine uses it for a key without `form` (a question written in the panel), and the content check uses it to demand `form` in a pack.
8. **The keypad** has five rows: `+ − × ÷ /`, brackets, `±`, `=`, `π`, `√`, `x²`, `xⁿ` and the arrows of the caret on the first page, the letters `x y n r d a b h l w` and the other signs on the second. The screen scrolls to the answer at each key.

## Limits

Letters are given 200 characters at most, brackets 40 deep, powers up to 60, 200 terms and 20,000 products of terms; beyond that an answer is not worked out. No `eval`.

Every question in the packs that rounds a result with π names the value of π to use, so a result reached with another value of π is wrong.

## Checks

`equal-answers.test.ts` holds the accepted, the refused and the hostile answers. `content-equal-answers.test.ts` goes over every typed question under `content/`: an equal sum is accepted, the shown calculation is refused, and every accepted form can be typed with the keypad.

## Addendum, 28 December 2026: spaced thousands inside a sum (review 15-M2)

The lessons write thousands with a thin space, and `1 240` alone was read, but `1 240 × 3` was not. `joinThousands()` in `numbers.ts` now joins spaces as well as commas in the numbers of a sum, with the pattern a number typed alone has: one to three digits, then groups of exactly three. The words of a question are read the same way, so a sum shown as `1 240 × 3` is still not answered by typing it back.

A space is not joined

- before the numerator of a proper fraction: `1 100/200` is one and a half and `2 400/800` two and a half, as they are when typed alone. `÷` and `/` are one sign to the engine, so `2 400 ÷ 800` is read so too and is not 3; `2400 ÷ 800` and `2,400 ÷ 800` are. An improper one cannot be a mixed number, so `2 400/2` is 2400/2, and so is one over a number with spaces of its own (`1 200/1 500`);
- beside other digits (`5 1 240`, `1 240 50`, `0.5 100`) or in a power (`2^3 100`);
- in an exact answer whose key has a comma, where numbers may be a list.

What is not joined stays unread, as before.
