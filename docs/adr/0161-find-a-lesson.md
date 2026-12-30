# 0161 Find a lesson on the phone itself

- Status: accepted
- Date: 2026-12-30
- Work item: W451

## Context

A kid reaches a lesson through a book and a chapter. With three books and hundreds of lessons that is slow when they know the topic and not the place.

## Decision

- A line on the kid's home opens a search over the lesson list the phone already holds (`kid_outline`, 0153). It answers while the kid types, works without a connection, and shows exactly the lessons the server lets the kid see.
- Every typed word must begin a word of the lesson's title or of its chapter. Titles come first, then help from the chapter's name.
- Nothing typed is sent or stored.

## Consequences

- Only titles are searched, not notes or questions. If kids look for words that are in no title, the list would need topic words from the server.
