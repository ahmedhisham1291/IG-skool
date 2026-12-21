-- Review of 21 December, night: the six restrictive `school_year` select policies decided nothing.
-- Since W191 (docs/adr/0112) year_allows_subject(user, subject) is true when the user is the
-- caller, and each policy passed the caller's own id, so every row passed; the check still ran
-- per row with a lookup in `sections` or `lessons` (a kid's kid_lesson_progress() about 3.5 times
-- slower on 303 lessons, measured locally). The year no longer limits content. The three
-- year_allows_*() functions stay: can_access_lesson() and can_access_section() call them.
-- A year limit, if it ever returns, needs new policies.

drop policy "school_year" on public.subjects;
drop policy "school_year" on public.sections;
drop policy "school_year" on public.lessons;
drop policy "school_year" on public.lesson_videos;
drop policy "school_year" on public.assessments;
drop policy "school_year" on public.attachments;
