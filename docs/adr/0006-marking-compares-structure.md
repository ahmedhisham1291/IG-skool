# 0006 Marking compares the structure of an answer, not its value

- Status: accepted
- Date: 2026-12-06
- Work item: W09

## Context

Exact-form answers (`25π`, `2√3`, `π/2`) can be written many ways, and IGCSE questions often ask for a particular form: "in terms of π", "as a simplified surd", "as a fraction". Numeric answers often ask for a precision ("to 3 significant figures") and sometimes a unit. The engine must run in Node, Deno and React Native.

## Decision

- Exact answers are parsed into an expression tree and written in one canonical form: terms and factors sorted, nested sums and products flattened, signs moved to the front, one spelling for π, roots, powers and fractions. Nothing is evaluated, so a decimal never matches an exact form and an unsimplified form never matches a simplified one. Editors list every form they accept. Text that cannot be parsed is compared as lower-case text without spaces.
- Numeric answers are read from the text as typed, so the precision shown can be checked. Rounding is half away from zero, as taught in school, and works on the decimal text (`1.005` to 2 d.p. is `1.01`).
- Marking is all or nothing per question. A malformed key throws `MarkingError` (an `internal` `AppError`); a malformed answer is marked wrong with a feedback code.
- Key and answer fields in jsonb use snake_case, like `text_md` in `questions.options`.
- Letters compare ignoring case unless the key sets `case_sensitive`; units always ignore case.

## Options considered

- Evaluate both sides numerically: accepts `78.54` for "in terms of π" and `√12` for "simplify", which IGCSE mark schemes refuse.
- A computer algebra library: large, not designed for React Native and Deno at once, and still needs rules about which forms count.
- Compare raw text after removing spaces: too strict; `25π` and `25pi` would differ.

## Consequences

Simple and predictable; one accepted form covers spelling and ordering variants. Mathematically equal but differently built forms (`3(x+2)` and `3x+6`, `1/2` and `2/4`) must each be listed. Revisit if editors need algebraic equivalence, for example by adding an opt-in `equivalent: true` key field that evaluates at sample points.
