# 0154 Large bundled texts are packed, and icons come one by one

- Status: accepted
- Date: 2026-12-30
- Work item: W433
- Changes: 0034 and 0084 (how the phone keeps the lab pages and the PDF viewer; what a page may do stays)

## Context

The owner finds the app slow. Its code for iPhone was 28 MB. Half of that was the lab pages, 6.8 million characters kept as plain strings, which the phone's engine stores at two bytes a character as soon as one of them is outside ASCII; the PDF viewer was another 1.9 million. The icon package's main entry also loaded all of its 2,000 icons at every start, for the 71 the app draws.

## Decision

- The lab pages and the two pdf.js scripts are committed packed: gzip in base64, written by `apps/mobile/scripts/pack.mjs` and unpacked by `src/lib/packed.ts` when a lab or a PDF opens. A lab's title is kept beside it, so lists and the lesson page unpack nothing. The website keeps its plain copy.
- `fflate` (plain JavaScript, no dependencies) does both. Its output does not change with the Node version, so CI can compare the committed files with a fresh build.
- Icons are imported from `@/ui/icons`, which takes each from its own file.

The iPhone code is 11 MB after this; compressed, as phones download it, 5.8 MB in place of 6.5. The native fingerprint does not change, so it goes out as an update.

## Options considered

- Labs as separate files of the app: an update would then carry only the labs that changed, but Android gives a fresh install and an updated app different addresses for such files, and reading them needs a native package to be named in `package.json`. Not without a real phone to test on.
- Labs from the server: a WebView loads bundled content only.

## Consequences

An update still carries every lab. Opening a lab takes the time to unpack one page of at most 300 KB. The effect on the start was not measured on a real phone.
