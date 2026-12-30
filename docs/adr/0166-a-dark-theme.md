# 0166 A dark theme

- Status: accepted
- Date: 2026-12-30
- Work item: W456

## Context

The owner asked for a look for studying at night. Components already read semantic colours, in style sheets that are made once when the app starts.

## Decision

- Each colour name has a light and a dark value (`lightColors`, `darkColors` in `src/ui/theme.ts`). A test keeps WCAG AA for both.
- Names that meant two things were split: `action` for a filled control and `ink` for the ground that leads a screen, `light` and `onLight` for what is white in both themes (the button on ink, a QR code, a picture drawn on white), `onStatus` for a sign on green or red.
- The person chooses Light or Dark in the settings of every role; light is the default. The choice is a file on the phone, read before the first style sheet is made, and a change starts the app again (`expo-updates`). It belongs to the phone and not to the account.
- `pnpm screenshots --dark` photographs the gallery in the dark theme.

## Options considered

- Changing the look without a restart: every style sheet, about 170 uses in 80 files, would have to be made again while the app runs. Much work and risk for something done once.
- Following the phone's own setting: `userInterfaceStyle` is fixed to light in the native app, so the phone's setting cannot be read before a new build. It can be added then as a third choice.

## Consequences

- No native change: the installed 1.1.0 gets it over the air.
- The labs and PDF pages keep their light paper, and so do system dialogs.
- The splash before the app starts is the same in both themes.
- The website stays light.
