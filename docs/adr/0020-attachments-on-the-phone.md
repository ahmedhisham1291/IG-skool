# 0020 Attachments on the phone: system picker, in-app viewer

- Status: accepted
- Date: 2026-12-07
- Work item: W16 (phone), W17

## Context

Teachers add PDFs, images and links from the phone; kids and parents open them. The rules: files are PDF, PNG or JPEG up to 20 MB, read through signed links that last minutes, no offline cache, WebViews load bundled content only, and no dependency without need. `attachment-url` gives a 5-minute signed link that asks the browser to download the file under its name, which the web panel wants.

## Decision

- Picking: `expo-document-picker` (an Expo module, one new dependency), filtered to the three types and copied to the app's cache. The app checks the type, the size and the first bytes with the shared rules before it asks for an upload link; the server checks everything again.
- Opening a file: a new signed link on every tap, never stored, shown in the system's in-app browser (`expo-web-browser`: Safari View Controller, Chrome Custom Tabs) with the `download` parameter removed so the file is shown, not saved. The token in the link is untouched.
- Opening a link: only an https link that passes the shared link schema, in the person's browser.
- The lists read `attachments` under RLS (adr/0014); a kid's list on a parent's or teacher's page is the rows for the kid or for a class they are in.

## Options considered

- A WebView of our own for files: against the rule that WebViews load bundled content only, and Android's WebView shows no PDFs.
- A native PDF viewer package: a large native dependency for one screen.
- `expo-image-picker` as well: the document picker already offers photos and images.
- Keeping the server's download behaviour: on iPhone it shows a download prompt, on Android it saves the file to Downloads.

## Consequences

The viewer is the system's, so it looks the same everywhere and needs no upkeep, but it is outside the app's screenshot block. Chrome on older Android phones may download PDFs rather than show them; docs/SETUP.md lists the check, and a bundled PDF viewer is the way out if it fails.
