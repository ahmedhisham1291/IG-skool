# 0133 Lesson labs can tell the video's story: an optional part of the kit

- Status: replaced for new labs by [0156](0156-plain-labs.md) (30 December 2026); kept for the story labs that are not remade yet
- Date: 2026-12-26
- Work item: W260

## Context

An audit found the lesson labs good but with "no goal, reward, story or free play", and the owner
wants every lesson to have a lab that a kid finds fun and learns from. The Learner 8 chapter 15 labs
share one more layer than the kit gives: the kids of the lesson's video as speakers, a goal with a
reward, a way to type an answer, and free play. The kit (docs/adr/0113) goes into every kit lab,
so putting this there would change 16 approved labs.

## Decision

- **An optional part.** A lab that has `<!-- lab-kit: story yassin youssef hadeer -->` after the
  js marker also gets `tooling/labs/kit/story.css` and `story.js` (`Story`) and the portraits of the
  kids it names. A lab without the marker is built exactly as before.
- **The same kids as in the video.** `tooling/labs/cast.mjs` draws each named kid with the videos'
  own cast (`tooling/rich-video/cast`) in four moods when the lab is built. What the moods share is
  kept once: about 55 KB for three kids. The lab stays one page that loads nothing.
- **The reward is the arc.** `Story.reward` draws the brass arc of docs/DESIGN.md round a small
  picture that the lab fills piece by piece. No confetti, no sound.
- **A number pad in the page** (`Story.pad`), so that the phone's keyboard never covers the drawing.
- **The picture answers.** A wrong answer is acted out in the drawing first (too much paint runs over
  the edge by the exact amount, too little leaves a bare strip), then explained in one or two
  sentences in the same terms.
- **Nothing is lost by accident.** Every step keeps its own state while the lab is open, and Reset
  asks once. Only movable pieces take a finger; grid lines and labels let it through.

## Consequences

- A change in the cast changes these labs too: run `node tooling/labs/kit.mjs` and
  `node tooling/labs/labs.mjs`. CI refuses a page that is out of date.
- Such a lab is about 150 KB, half of the limit of docs/adr/0034.
