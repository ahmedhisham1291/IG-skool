# 0197 The Files tab of a lesson only where there is a file

- Status: accepted
- Date: 2027-01-02
- Work item: W567

## Context

The owner, 2 January 2027: "What this “Files” tab doing? Can't see any files in any lesson". The tab stood on every lesson while `feature.attachments` was on, also with nothing behind it. The other parts of a lesson are shown only when they have something (docs/adr/0112).

## Decision

- The phone's lesson page shows Files only when the lesson has a file or a link. It appears by itself after an admin adds one.
- The fill of the slot answers whether there is content (`useHasContent` in `src/ui/slots.tsx`), so the lesson page still knows nothing of attachments. The answer is the same query as the list, so nothing is read twice.
- While the files load, or when they cannot be read, there is no tab.
