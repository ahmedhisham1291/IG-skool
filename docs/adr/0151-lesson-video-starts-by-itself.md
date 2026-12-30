# 0151 A lesson's video starts by itself, and its token is asked for with the lesson

- Status: accepted
- Date: 2026-12-30
- Work item: W431
- Changes: 0016 (the first stream waited for a tap)

## Context

The owner asked that the video starts, and starts fast, when a kid taps a lesson. The first stream waited for a tap on play. The phone also read the lesson first and asked `playback-token` only then, so the two waits came one after the other.

## Decision

- The first stream plays as soon as it is ready, from the saved place. Not when the kid has opened another screen or put the app away before that: then it waits for a tap.
- The lesson screen asks for the token at once, beside the lesson, when the outline says the lesson is open and not coming soon. The player reads the same query, so there is one call.
- `playback-token` checks the access and reads the video in one step. A caller without access is still refused.
- Android starts with one second in its buffer in place of two.

## Options considered

- Asking for tokens of lessons in the list before a tap: faster still, but each token opens the kid's watch row (0110) and counts against the call limit.

## Consequences

Opening a lesson to read its notes also starts the sound; pause is one tap. Watched time is counted as before, only while the video plays. How long the start takes was not measured on a real phone.
