// The plain-language lesson map for the owner, written from lesson-map.json (docs/adr/0112).

/** A table cell: a backslash first, then a pipe, so neither breaks the Markdown table. */
export const esc = (x) => String(x).replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
const mmss = (s) => `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
const CLASS = { a: 'a: usable as it is', b: 'b: usable cut short', c: 'c: needs a new video' };

function bookTotals(book, recaps) {
  const lessons = book.units.flatMap((u) => u.items.filter((i) => i.kind === 'lesson'));
  const covered = new Set(recaps.filter((r) => r.book === book.title).flatMap((r) => r.covers));
  return {
    lessons: lessons.length,
    shown: lessons.filter((l) => l.state === 'publish').length,
    withRecap: lessons.filter((l) => covered.has(l.id)).length,
    noVideo: lessons.filter((l) => !covered.has(l.id)).length,
    awaitingRich: lessons.filter((l) => !l.video).length,
    pilots: lessons.filter((l) => l.video).length,
    quiz: lessons.reduce((a, l) => a + l.quiz.length, 0),
    pool: lessons.reduce((a, l) => a + l.chapter_exam_pool.length, 0),
    recapItems: book.units.reduce(
      (a, u) => a + u.items.filter((i) => i.kind === 'recap').length,
      0,
    ),
    exams: book.units.filter((u) => u.chapter_exam.status === 'build').length,
    chapters: book.units.length,
  };
}

function unitTable(unit, book, recaps) {
  const covered = new Set(recaps.filter((r) => r.book === book).flatMap((r) => r.covers));
  const e = unit.chapter_exam;
  const exam =
    e.status === 'build'
      ? `chapter exam: ${e.marks} marks, ${e.time_limit_s / 60} minutes, ${e.max_attempts} attempts, from a pool of ${e.pool_questions} questions (${e.pool_marks} marks)`
      : `chapter exam hidden: its pool has ${e.pool_questions} questions (${e.pool_marks} marks), fewer than 30 marks`;
  const rows = [
    `### ${book}, chapter ${unit.number}: ${unit.title}`,
    '',
    `${exam}.`,
    '',
    '| Section | Lesson | The one idea | Recap in this book | Quiz questions | Chapter exam questions | Lab | Rich video | Notes | Common mistakes | Shown now |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ];
  for (const i of unit.items) {
    if (i.kind === 'recap') {
      const r = recaps.find((x) => x.source === i.source);
      rows.push(
        `| | **${esc(i.title)}** (recap item, ${mmss(r.seconds)}${r.lab ? ', with its lab' : ''}) | covers ${r.covers.filter((c) => c.startsWith(book === 'Learner 8' ? 'L8' : 'L9')).length} lessons above | | | | | | | | yes |`,
      );
      continue;
    }
    const recap = covered.has(i.id)
      ? 'yes, below'
      : i.recap_source
        ? 'none here (its old video is a Learner 9 recap)'
        : 'none yet';
    rows.push(
      `| ${i.section} ${esc(i.section_title)} | ${esc(i.title)} | ${esc(i.idea)} | ${recap} | ${i.quiz.length} | ${i.chapter_exam_pool.length} | ${i.lab} | ${i.video ? `pilot (${i.video.pilot})` : 'not yet'} | ${i.notes} | ${i.common_mistakes} | ${i.state === 'publish' ? 'yes' : 'not yet'} |`,
    );
  }
  return rows.join('\n');
}

export function toMarkdown(map) {
  const out = [
    '# IG Skoool: the lesson map (Learner 8 and Learner 9)',
    '',
    "Written 20 December 2026. Generated from `content/year-8/lesson-map.json` by `node tooling/lesson-map/build.mjs`; the rules are in `tooling/lesson-map/`. Section numbers and titles are the books'; lesson titles and ideas are ours.",
    '',
    '## How to read it',
    '',
    '- **One topic per lesson.** Each book section is split into lessons of one idea each.',
    '- **Recap item.** Each old video becomes one recap item, listed directly below the lessons it covers. A video of Learner 8 only is a recap under Learner 8; a video of Learner 9 only, or a mixed video of both books, is a recap under Learner 9 only (your rule). Whether a mixed video may also serve Learner 8 is in the table "Mixed videos and Learner 8" for you to decide.',
    '- **Quiz questions** are the old quiz questions and the old spare questions of that topic. **Chapter exam questions** are the old exam questions of that topic: they go into the one exam of the chapter, never into a quiz.',
    `- **Shown now:** a lesson is shown once it has at least 3 quiz questions or its own video; until its rich video and its short notes card exist it says so and points to the recap. Lessons marked "not yet" have nothing to use yet.`,
    '- **Notes:** "none yet" everywhere: short revision cards will be written new. The old long notes stay in the old lesson files.',
    '- **Common mistakes:** "none yet" everywhere: each lesson gets a short tab of two to four mistakes, written new.',
    '- **Lab:** "none yet" everywhere: each lesson gets a new lab of its own topic, written later. The old labs stay whole on their recap items. A chapter ends with the chapter lab (its lessons\' labs, once there are some) and then the chapter exam.',
    '- Questions were sorted by their topic tags and wording; spot checks were done, not a full read. Editors can move any question.',
    '',
    '## Totals',
    '',
    '| Book | Chapters | One-topic lessons | Shown now | With a recap in this book | No video at all yet | Awaiting a rich video | Rich pilots | Recap items | Quiz questions | Chapter exam questions | Chapter exams that can be built |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ];
  for (const b of map.books) {
    const t = bookTotals(b, map.recaps);
    out.push(
      `| ${b.title} | ${t.chapters} | ${t.lessons} | ${t.shown} | ${t.withRecap} | ${t.noVideo} | ${t.awaitingRich} | ${t.pilots} | ${t.recapItems} | ${t.quiz} | ${t.pool} | ${t.exams} |`,
    );
  }
  out.push(
    '',
    'Learner 7 is a book of its own from now on; it shows only the chapters that have a shown lesson (today: chapter 15, with Perimeter, once its video is in). Perimeter has no numbered section in the Learner 7 book (the book uses it in 2.2, unit 8 and unit 15), so it opens chapter 15 "Shapes, area and volume" as its own lesson, listed as 15.0.',
    '',
  );
  out.push(
    '## Mixed videos and Learner 8',
    '',
    'Each of the 20 old videos that teach both books, read scene by scene against the Learner 8 section. None is shown under Learner 8 until you decide.',
    '',
    '| Old video | Learner 9 recap length | For Learner 8 | Learner 8 version | Why |',
    '| --- | --- | --- | --- | --- |',
  );
  for (const r of map.recaps.filter((x) => x.learner_8)) {
    const v = r.learner_8.cut_after_scene
      ? `scenes 1 to ${r.learner_8.cut_after_scene}, about ${mmss(r.learner_8.seconds)}`
      : '';
    out.push(
      `| ${esc(r.old_title)} | ${mmss(r.seconds)} | ${CLASS[r.learner_8.class]} | ${v} | ${esc(r.learner_8.why)} |`,
    );
  }
  out.push('', '## Every chapter', '');
  for (const b of map.books)
    for (const u of b.units) out.push(unitTable(u, b.title, map.recaps), '');
  out.push('## Pilot not placed', '');
  for (const p of map.unplaced_pilots)
    out.push(
      `- **${p.title}** (${p.rich}): ${p.idea} No section of Learner 8 or Learner 9 teaches it; it fits Learner 7 or a warm-up before Learner 8 section 8.2. Your decision.`,
    );
  return `${out.join('\n')}\n`;
}
