-- W02 permissive policies: content, videos, attachments, questions and assessments.
-- Editors (and admins) manage content; everyone else reads what is published.

create policy "subjects: published or editor read" on public.subjects for select to authenticated
  using (published or (select public.is_editor()));
create policy "subjects: editor insert" on public.subjects for insert to authenticated
  with check ((select public.is_editor()));
create policy "subjects: editor update" on public.subjects for update to authenticated
  using ((select public.is_editor())) with check ((select public.is_editor()));
create policy "subjects: editor delete" on public.subjects for delete to authenticated
  using ((select public.is_editor()));

create policy "sections: published or editor read" on public.sections for select to authenticated
  using (published or (select public.is_editor()));
create policy "sections: editor insert" on public.sections for insert to authenticated
  with check ((select public.is_editor()));
create policy "sections: editor update" on public.sections for update to authenticated
  using ((select public.is_editor())) with check ((select public.is_editor()));
create policy "sections: editor delete" on public.sections for delete to authenticated
  using ((select public.is_editor()));

create policy "lessons: live or editor read" on public.lessons for select to authenticated
  using ((select public.is_editor()) or (select public.lesson_is_live(id)));
create policy "lessons: editor insert" on public.lessons for insert to authenticated
  with check ((select public.is_editor()));
create policy "lessons: editor update" on public.lessons for update to authenticated
  using ((select public.is_editor())) with check ((select public.is_editor()));
create policy "lessons: editor delete" on public.lessons for delete to authenticated
  using ((select public.is_editor()));

-- Video rows are written by mux-upload-url and mux-webhook only.
create policy "lesson_videos: live or editor read" on public.lesson_videos for select to authenticated
  using ((select public.is_editor()) or (select public.lesson_is_live(lesson_id)));

-- Attachments: lesson-wide ones follow the lesson; class and kid ones follow the class or kid.
create policy "attachments: scoped read" on public.attachments for select to authenticated
  using (
    created_by = (select auth.uid())
    or (select public.is_admin())
    or (class_id is null and kid_id is null
        and ((select public.is_editor()) or (select public.lesson_is_live(lesson_id))))
    or (class_id is not null and ((select public.teaches_class(class_id)) or (select public.in_class(class_id))))
    or (kid_id is not null and (select public.can_see_kid(kid_id)))
  );
create policy "attachments: staff insert" on public.attachments for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and (
      (select public.is_admin())
      or ((select public.is_editor()) and class_id is null and kid_id is null)
      or (class_id is not null and (select public.teaches_class(class_id)))
      or (kid_id is not null and (select public.teaches_kid(kid_id)))
    )
  );
create policy "attachments: owner or admin delete" on public.attachments for delete to authenticated
  using (created_by = (select auth.uid()) or (select public.is_admin()));

-- Questions and keys: editors only. Kids get questions through start-attempt.
create policy "questions: editor read" on public.questions for select to authenticated
  using ((select public.is_editor()));
create policy "questions: editor insert" on public.questions for insert to authenticated
  with check ((select public.is_editor()));
create policy "questions: editor update" on public.questions for update to authenticated
  using ((select public.is_editor())) with check ((select public.is_editor()));
create policy "questions: editor delete" on public.questions for delete to authenticated
  using ((select public.is_editor()));

create policy "question_keys: editor read" on public.question_keys for select to authenticated
  using ((select public.is_editor()));
create policy "question_keys: editor insert" on public.question_keys for insert to authenticated
  with check ((select public.is_editor()));
create policy "question_keys: editor update" on public.question_keys for update to authenticated
  using ((select public.is_editor())) with check ((select public.is_editor()));
create policy "question_keys: editor delete" on public.question_keys for delete to authenticated
  using ((select public.is_editor()));

create policy "assessments: published or editor read" on public.assessments for select to authenticated
  using (
    (select public.is_editor())
    or (published and (lesson_id is null or (select public.lesson_is_live(lesson_id))))
  );
create policy "assessments: editor insert" on public.assessments for insert to authenticated
  with check ((select public.is_editor()));
create policy "assessments: editor update" on public.assessments for update to authenticated
  using ((select public.is_editor())) with check ((select public.is_editor()));
create policy "assessments: editor delete" on public.assessments for delete to authenticated
  using ((select public.is_editor()));

create policy "assessment_questions: editor read" on public.assessment_questions for select to authenticated
  using ((select public.is_editor()));
create policy "assessment_questions: editor insert" on public.assessment_questions for insert to authenticated
  with check ((select public.is_editor()));
create policy "assessment_questions: editor update" on public.assessment_questions for update to authenticated
  using ((select public.is_editor())) with check ((select public.is_editor()));
create policy "assessment_questions: editor delete" on public.assessment_questions for delete to authenticated
  using ((select public.is_editor()));
