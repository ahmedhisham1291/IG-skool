-- Review 19 Dec night (docs/adr/0109): the two progress views that #264 taught to count placed
-- lessons (docs/adr/0108) found them with `home unit = this unit OR EXISTS (placement)`, which no
-- index serves: v_unit_test_progress read every lesson of every year, with its row-level policies,
-- once per unit test, and v_section_progress read the whole of v_lesson_progress once per unit.
-- Same meaning, read through indexes:
-- * a unit test's lessons are its unit's own lessons (lessons_section_idx) and the lessons placed in
--   it (lesson_placements_section_idx, then lessons by key), each once;
-- * a kid's lessons are read once from v_lesson_progress, paired with the units that show them (the
--   home unit, and the units they are placed in: lesson_placements by lesson), counted per unit, and
--   the counts joined to the kid's units by equality. A unit with nothing to count keeps its row.
-- A unit test now waits only for live lessons (published, in a published home unit and subject), so
-- the count of start-attempt (service role) and the count the kid reads (row-level security) agree:
-- a lesson placed in the unit whose home unit is hidden no longer locks the test for ever.
-- Columns, their order and security_invoker are unchanged.

CREATE OR REPLACE VIEW "public"."v_section_progress" WITH ("security_invoker"='true') AS
 SELECT "k"."id" AS "kid_id",
    "s"."id" AS "section_id",
    COALESCE("lp"."lessons_total", (0)::bigint) AS "lessons_total",
    COALESCE("lp"."lessons_completed", (0)::bigint) AS "lessons_completed",
        CASE
            WHEN (COALESCE("lp"."lessons_total", (0)::bigint) = 0) THEN (0)::numeric
            ELSE "round"(((100.0 * ("lp"."lessons_completed")::numeric) / ("lp"."lessons_total")::numeric), 2)
        END AS "completed_pct",
    "lp"."avg_best_exam_pct",
    "s"."subject_id",
    "s"."title" AS "section_title",
    "s"."position" AS "section_position",
    "lp"."last_activity_at",
    "s"."book"
   FROM ((("public"."profiles" "k"
     CROSS JOIN "public"."sections" "s")
     JOIN "public"."subjects" "su" ON ((("su"."id" = "s"."subject_id") AND "su"."published" AND ("su"."school_year" = "k"."school_year"))))
     LEFT JOIN ( SELECT "v"."kid_id",
            "u"."unit_id",
            "count"("v"."lesson_id") AS "lessons_total",
            "count"("v"."completed_at") AS "lessons_completed",
            "round"("avg"("v"."best_exam_pct"), 2) AS "avg_best_exam_pct",
            "max"("v"."last_activity_at") AS "last_activity_at"
           FROM ("public"."v_lesson_progress" "v"
             CROSS JOIN LATERAL ( SELECT "v"."section_id" AS "unit_id"
                UNION
                 SELECT "pl"."section_id" AS "unit_id"
                   FROM "public"."lesson_placements" "pl"
                  WHERE ("pl"."lesson_id" = "v"."lesson_id")) "u")
          WHERE "public"."lesson_completable"("v"."lesson_id")
          GROUP BY "v"."kid_id", "u"."unit_id") "lp" ON ((("lp"."kid_id" = "k"."id") AND ("lp"."unit_id" = "s"."id"))))
  WHERE (("k"."role" = 'kid'::"public"."app_role") AND "s"."published");

CREATE OR REPLACE VIEW "public"."v_unit_test_progress" WITH ("security_invoker"='true') AS
 WITH "tests" AS (
         SELECT "a"."id" AS "assessment_id",
            "a"."title",
            "a"."time_limit_s",
            "a"."max_attempts",
            "s"."id" AS "section_id",
            "s"."position" AS "section_position",
            "su"."id" AS "subject_id",
            "su"."position" AS "subject_position",
            "su"."school_year"
           FROM (("public"."assessments" "a"
             JOIN "public"."sections" "s" ON (("s"."id" = "a"."section_id")))
             JOIN "public"."subjects" "su" ON (("su"."id" = "s"."subject_id")))
          WHERE (("a"."kind" = 'exam'::"public"."assessment_kind") AND ("a"."lesson_id" IS NULL) AND "a"."published" AND "s"."published" AND "su"."published")
        ), "tries" AS (
         SELECT "t"."kid_id",
            "t"."assessment_id",
            "count"(*) AS "attempts_used",
            "max"("round"((((100)::numeric * "t"."score") / "t"."max_score"), 2)) FILTER (WHERE (("t"."status" = 'submitted'::"public"."attempt_status") AND ("t"."score" IS NOT NULL) AND ("t"."max_score" > (0)::numeric))) AS "best_pct",
            "bool_or"(("t"."status" = 'in_progress'::"public"."attempt_status")) AS "in_progress",
            "max"(COALESCE("t"."submitted_at", "t"."started_at")) AS "last_attempt_at"
           FROM "public"."attempts" "t"
          GROUP BY "t"."kid_id", "t"."assessment_id"
        )
 SELECT "k"."id" AS "kid_id",
    "tests"."subject_id",
    "tests"."subject_position",
    "tests"."section_id",
    "tests"."section_position",
    "tests"."assessment_id",
    "tests"."title",
    "tests"."time_limit_s",
    "tests"."max_attempts",
    (COALESCE("tr"."attempts_used", (0)::bigint))::integer AS "attempts_used",
    "tr"."best_pct",
    "tr"."last_attempt_at",
        CASE
            WHEN COALESCE("tr"."in_progress", false) THEN 'in_progress'::"text"
            WHEN ("tr"."best_pct" IS NOT NULL) THEN 'done'::"text"
            WHEN ("tr"."attempts_used" IS NOT NULL) THEN 'tried'::"text"
            ELSE 'not_started'::"text"
        END AS "status",
    "lc"."lessons_done",
    "lc"."lessons_total",
    ("lc"."lessons_done" < "lc"."lessons_total") AS "locked"
   FROM ((("public"."profiles" "k"
     JOIN "tests" ON (("tests"."school_year" = "k"."school_year")))
     LEFT JOIN "tries" "tr" ON ((("tr"."kid_id" = "k"."id") AND ("tr"."assessment_id" = "tests"."assessment_id"))))
     CROSS JOIN LATERAL ( SELECT ("count"(*))::integer AS "lessons_total",
            ("count"(*) FILTER (WHERE ("p"."completed_at" IS NOT NULL)))::integer AS "lessons_done"
           FROM ((((( SELECT "l"."id" AS "lesson_id"
                   FROM "public"."lessons" "l"
                  WHERE ("l"."section_id" = "tests"."section_id")
                UNION
                 SELECT "pl"."lesson_id"
                   FROM "public"."lesson_placements" "pl"
                  WHERE ("pl"."section_id" = "tests"."section_id")) "u"
             JOIN "public"."lessons" "l" ON (("l"."id" = "u"."lesson_id")))
             JOIN "public"."sections" "hs" ON (("hs"."id" = "l"."section_id")))
             JOIN "public"."subjects" "hsu" ON (("hsu"."id" = "hs"."subject_id")))
             LEFT JOIN "public"."lesson_progress" "p" ON ((("p"."lesson_id" = "l"."id") AND ("p"."kid_id" = "k"."id"))))
          WHERE (("l"."status" = 'published'::"public"."lesson_status") AND "hs"."published" AND "hsu"."published" AND "public"."lesson_completable"("l"."id"))) "lc")
  WHERE ("k"."role" = 'kid'::"public"."app_role");

COMMENT ON VIEW "public"."v_unit_test_progress" IS 'Each published unit test (a section exam) of a kid''s year with the kid''s attempts used, best percentage, status (W66c), and the lessons shown in the unit done (its own and the ones placed in it, W181); locked until all are done (W81), counting only live lessons (published, in a published home unit and subject) that can be completed (lesson_completable). RLS of the caller applies.';
