# 0152 A new brand mark: the cut integral sign with a pearl in orbit

- Status: accepted
- Date: 2026-12-30
- Work item: W432
- Changes: 0022 (the icon and splash were drawn from the arc mark)

## Context

The owner chose a new logo for the app and the website. The old mark was the progress arc at three quarters, so the logo and a progress ring looked the same.

## Decision

- The app icon is a 3D picture. Its three originals (`icon.png`, `icon-dark.png`, `icon-tinted.png` in `apps/mobile/assets/images`) are kept in the repository, and iOS gets all three looks.
- Inside the apps and in the favicon the mark is drawn flat, from one set of shapes in `packages/shared` (`BRAND_MARK`), in the colours of `docs/DESIGN.md`. The 3D picture loses its detail at 40 points.
- `brand-assets` makes every other file (Android icons, splash, favicon, Google Play pictures) from these.
- The palette does not change: ink and brass already fit the mark. The arc stays the sign of progress.

## Consequences

A new icon and splash reach phones only with a new store build, not with an update over the air. The 3D originals cannot be redrawn by the script; a change to them starts from a new picture.
