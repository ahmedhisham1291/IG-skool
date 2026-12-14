# 0055 Phone video on focus, data refresh, user-owned memory and request time limits

- Status: accepted
- Date: 2026-12-14
- Work item: review of 14 December (D-3, D-4, D-5, D-5b, D-8, D-10)

## Context

A review of the phone app found five ways in which a student could lose video progress, hear a video behind an exam, look at old data or wait without end:

- The heartbeat (docs/adr/0031) marked a body as sent before `save-progress` answered, so after a failed save the next flush with the same body sent nothing.
- expo-video keeps a player going when its view leaves the window (`VideoView.kt` `onDetachedFromWindow` and `VideoView.swift` `didMoveToWindow` only detach the view). The lesson stays mounted under the quiz and the exam, so the video played on.
- TanStack Query's focus and online managers listen to browser events, which React Native does not have. Screens that stay mounted (tabs, a screen under a stack) never refetched.
- Zustand stores outside the query cache survived a change of user: lab progress and the push prompt.
- React Native's networking has no time limit on Android: `OkHttpClientProvider.createClientBuilder` sets connect, read and write timeouts of 0, and `NetworkingModule` sets the call timeout from `XMLHttpRequest.timeout`, which is 0 for `fetch`. Expo 58 replaces the global `fetch` with `expo/fetch`, whose Android module builds on the same `OkHttpClientProvider.createClient` and adds no timeout. On iOS both `RCTNetworking` and `expo/fetch` set the request's `timeoutInterval` to 0, which leaves the session's default `timeoutIntervalForRequest` of 60 seconds without data, and 7 days for the whole resource.

## Decision

- Heartbeat: a body counts as sent only when the server took it. A body on its way is not sent again while it travels; after a failure, the next flush (pause, background, focus lost, leaving) sends it again.
- Video: when the lesson screen loses navigation focus, or the token query fails and the error frame replaces the video, the player pauses and the heartbeat flushes once. Nothing plays it again by itself.
- Refresh: `src/lib/queryClient.ts` points `focusManager` at `AppState`, so stale queries on screen refetch, paused retries continue and intervals pause in the background. `useRefreshOnFocus` in `src/lib` runs the same focus pass when a mounted screen regains navigation focus; it is used by the tab screens and the parent's child screen. Both honour each query's `refetchOnWindowFocus` and `staleTime`, so a query that must not repeat opts out once (the exam start already does). No package that reports the connection is installed, so `onlineManager` is left as it is.
- A failed background refresh never replaces data on screen. A screen shows a query's error only while it has no data (`toViewState` already reads data first); this holds for the exam (once a session runs, the intro cannot replace it, and the intro no longer refetches on focus), the results and review screens, the child's device row, question and notes pictures, and the lesson video (a renewal that fails for a passing reason keeps the playing video; only a final refusal shows the error frame). The exam player keeps the cached saved answers in step with each save, so a session mounted again for the same attempt restores the latest answers, never the snapshot read when the attempt opened.
- User-owned memory: `onUserChange` in `src/lib/session.ts` runs a reset when the signed-in user changes (sign-out, or another person signing in). The lab progress store and the push prompt register with it. The auth flow store is left alone: its handover code must survive the parent's sign-out and its notice is written at sign-out.
- Time limits: the Supabase client uses `timedFetch`, which gives each request 20 seconds (5 minutes for an upload to Storage) unless the request brings its own signal, as an Edge Function call with `timeoutMs` does. A request that runs out rejects as an `AbortError`, which `callFunction` and `dbError` already turn into `network`.

## Options considered

- Pausing on unmount only: the lesson does not unmount when a quiz or an exam opens over it.
- Replacing `router.push` for quizzes and exams with `replace`: loses the way back to the lesson.
- A limit only on the database API (`db.timeout` of supabase-js): Edge Functions and auth would still wait without end.
- An idle limit that resets on each chunk of the body: needs a stream wrapper; the 20 seconds cover the time to the answer's headers, which is where a dead connection waits.
- Resetting the stores from the auth feature: it would have to import the labs feature.

## Consequences

A screen shows fresh data when it comes back, at the cost of one read per stale query on each return. A screen that reads a query must test its data before its error. A new query whose function changes something on the server must set `refetchOnWindowFocus: false` and a `staleTime` of `Infinity`. A new store that holds one person's data registers with `onUserChange`. A call that needs more than 20 seconds passes its own `timeoutMs`. If a package that reports the connection is added, wire `onlineManager` to it in `src/lib/queryClient.ts`.
