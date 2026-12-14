# 0059 Legal pages in force without a lawyer's review

- Status: accepted
- Date: 2026-12-14
- Work item: W55

## Context

ADR 0022 made `/privacy` and `/terms` drafts until a lawyer reviewed them. The owner decided that no lawyer reviews them now and that the current texts, with the publisher's details (vehiclecoders, Giza, Egypt, info@vehiclecoders.com), are the ones the app launches with.

## Decision

- The draft notice is removed and each document's `version` is its date (`2026-12-14`).
- The `review(...)` notes stay in the model as internal questions for a later legal review; the page never shows them (`publicBlocks`). The same questions are listed in `docs/RELEASE.md`, step 1.
- Placeholders are filled only with facts the owner gave or the code enforces (immediate deletion in the app, audit records kept two years by default). Facts nobody gave are not invented: a sentence is reworded neutrally where that keeps its meaning, otherwise the placeholder stays marked on the page and is listed in `docs/SETUP.md`, "Legal pages".

## Consequences

The texts carry no lawyer's check of Egypt's data protection law or of the other launch countries' laws. A later review edits the same two files and gives them a new `version`.
