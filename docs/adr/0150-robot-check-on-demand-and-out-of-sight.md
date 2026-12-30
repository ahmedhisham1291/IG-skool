# 0150 The robot check runs when a form is sent, out of sight

- Status: accepted
- Date: 2026-12-30
- Work item: W430
- Changes: 0021 (when the widget loads and what is seen; what the server checks stays)

## Context

The owner reported that sign-in freezes and is slow because of Cloudflare, and asked that people do not see the check. Turnstile's work can hold up the page's main thread for seconds on WebKit (iPhone, Safari; several reports in Cloudflare's community, 2025 and 2026). We ran it when a form opened, so just as people typed; again after every try, a successful one too; and every 4.5 minutes on an idle phone screen. The phone's button was off until a pass came, and on the website a check that hung had no end.

## Decision

- The widget loads when a form is sent, never before. The button is busy while it runs, and the request goes with the pass by itself. Nothing loads after the pass is used.
- The widget is rendered with `appearance: 'interaction-only'`; the phone keeps its WebView out of sight too. The box shows only when Cloudflare asks for a tap.
- The website has the phone's limits: 25 seconds, or 5 minutes once a tap is asked for. Then the button works again and a message with RC-201 says to press it again.
- The widgets stay in "Managed" mode. The server's checks and limits are unchanged: no pass, no request.

## Options considered

- "Non-interactive" or "Invisible" mode: nobody ever sees a box, but Cloudflare can then not ask a suspicious visitor for a tap, and a real person it doubts has no way through.
- No robot check: parents sign in with a password alone (0132), so no.

## Consequences

- A press takes a second or more longer, where the check used to run before it. The work itself is Cloudflare's: on WebKit the page can still stall for that time, behind a busy button.
- A phone with an app older than this one opens the same `/captcha` page: it still runs the check when the screen opens, without the box unless a tap is asked for.
- Not measured on a real phone.

## Addendum, 30 December 2026: "Non-interactive" on production, the owner's choice

With the change live, the owner was still asked for the tick at every sign-in in the phone app, and switched the production widget to "Non-interactive". The box went. Sign-in works, but now and then ends in RC-101 after a long wait: in that mode Cloudflare cannot ask someone it doubts, so it refuses. The owner keeps this mode. Cloudflare's number for the refusals has not been seen.

- The `/captcha` page leaves two refusals to Cloudflare's own next try, 1.5 seconds later, before it tells the app. The app reloads the whole page for each failure it is told of, so this is quicker, and it reaches the app versions already installed.
- The page then passes Cloudflare's number on (`reason`), and the phone shows and logs it, so that the cause can be found.
- "Managed" is the way back: a doubted person gets a box in place of a refusal.

## Addendum, 30 December 2026: the first pass is fetched early

The owner then found the wait after the press too long. So on the phone the sign-in, sign-up, code and reset screens fetch the first pass out of sight as they open: the widget runs in the WebView's own process there and holds nothing up. The website's sign-in, sign-up and reset forms do the same, but not on WebKit (Safari, every iPhone browser), where the work can stall the page while a person types. A pass fetched early is used for one request, kept 4.5 minutes and not fetched again by itself; when it fails nobody is told and the press fetches one. The phone's `/captcha` page preloads Cloudflare's script.
