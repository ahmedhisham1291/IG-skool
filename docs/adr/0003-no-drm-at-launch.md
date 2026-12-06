# 0003 No DRM at launch: signed, short-lived video playback

- Status: accepted
- Date: 2026-12-06
- Work item: W07

## Context

Lesson videos are the main content. We want to make copying them hard, but the app is free at launch and the audience is students, not a piracy market. DRM (FairPlay, Widevine) adds licence servers, cost per play, device testing and support load.

## Decision

- Videos are hosted on Mux with signed playback only. `playback-token` checks `can_access_lesson()` and returns a token valid for 2 hours.
- No downloads and no offline cache of videos or questions.
- The phone app blocks screenshots and screen recording on every screen and shows the kid's username floating over the video, so a leaked recording points back to its account.
- No DRM at launch. We revisit when payment is added or when leaks are seen.

## Options considered

- Mux DRM (FairPlay and Widevine): stronger, but per-licence cost, more integration and device testing before the first user.
- Public playback IDs: anyone with the link could watch.

## Consequences

- A determined user can still film the screen with another device; the username overlay discourages it.
- Adding DRM later is a change inside `playback-token` and the player, not a new content pipeline.
