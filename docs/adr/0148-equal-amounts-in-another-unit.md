# 0148: An equal amount in another unit is right

Status: accepted, 28 December 2026 (owner's decision)

## Context

A key of 0.045 g refused `45 mg`, though the amount is the same. The owner wants equal amounts accepted.

## Decision

1. **One table** (`equal-units.ts`) gives each unit its kind and its size in the base unit, as two ordinary numbers. The conversion is done in floating point; the engine's comparison absorbs the error in the last digit (tried on awkward cases such as 1.1 kg and 1100 g): length and mass from nano to tera, tonnes; areas; volumes together with litres (1 L is 1000 cm³); seconds to days; km/h and m/s; bytes by 1024, as the course teaches them. Miles, pounds, temperatures, angles, percentages and money are not in it, so they are never converted. `m` is metres and `min` minutes; one kind is never read as another.
2. **The key is converted, not the answer.** It is rewritten in the unit the pupil typed and marked again by the same engine, so sums, forms, the final-number rule of ADR 0147 and tolerances hold unchanged. If that is not right, the verdict stays what it was, usually `wrong_unit`.
3. **A rounding holds in the key's unit**: the rounded value is converted, so 471.2 cm³ is `0.4712 L`. `0.47124 L` is judged as 471.24 cm³ would be.
4. **A question that names the unit of its answer** ("in metres", "how many grams") takes only that unit or the bare number. The key says `unit_asked: true`; the content check asks for it, and the engine reads the words where the key is silent, as with `form`. The words are read widely: a unit named beside the data also counts, which only keeps the old behaviour.
5. **Lessons that teach units** have the skill `units`: every key there has `unit_asked`, and says `units_strict`: `true` in the lessons that teach the prefixes, where `ML` is a megalitre, else `false`. Elsewhere `ML` stays millilitres typed with capitals on (ADR 0145).

## Limits

Two units in one answer (`1 m 80 cm`) are not read. An amount that would be under 0.001 in the typed unit is compared in the key's unit, and there only as a plain number, not as a sum.

## Later

Move the table to the `BigInt` fractions of `algebra.ts`, so that a conversion is exact by construction.

## Checks

`equal-units.test.ts` holds the factors and the traps (cm² to m² is 10 000). `content-equal-answers.test.ts` types the amount of every key with units in the other units of its kind, right and out by ten and a hundred.

## Addendum, 28 December 2026: the micro units and bytes as they are typed (review 15-D4, 15-K2, 15-M5)

- No keypad has a µ, so `um`, `ug`, `mcg` and `ul` are spellings of µm, µg and µl wherever units are compared (`units.ts`), and both signs, U+00B5 and U+03BC, are one. `mm`, `mg` and `m` stay other units.
- Bytes were in the table but were never found: `B` was lower-cased to `b`, and `bytes` had no symbol. Now `B`, `byte` and `bytes` are one unit and convert, by 1024: 2 kB is `2048 B`, and `2000 B` and `0.002 MB` stay wrong.
- Bits are not in the table and never convert: `2048 b`, `2048 bits` and `Gb` are not bytes. One old leniency stays: a key whose own unit is `B` takes `b`, as `gb` in small letters is a gigabyte. A key in `b` no longer takes `B`.
