'use client';

import * as React from 'react';
import Link from 'next/link';
import { FileUp } from 'lucide-react';
import {
  parseLessonPack,
  packPictureLinks,
  type PackParseResult,
  type ErrorCode,
} from '@ig-skool/shared';

import { shownFailure } from '@/lib/errors';
import { failureOfThrow } from '@/lib/results';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { EmptyState } from '@/ui/empty-state';
import { ErrorNotice } from '@/ui/error-notice';
import { Field, FieldMessage, Label } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { PageHeader } from '@/ui/page-header';
import { FormSection, Select } from '../components/controls';
import { PackPicturesField } from '../components/pack-pictures-field';
import { linkIssueText, packForm, readPictures, type ChosenPicture } from '../model/pack-form';
import { matchPackPictures } from '../model/pack-pictures';
import { QuestionsTabs } from '../components/questions-tabs';
import { QUESTION_ROUTES } from '../model/routes';
import type { ActionResult, SectionOption } from '../model/types';

const t = strings.questions.packs;

type ImportAction = (form: FormData) => Promise<ActionResult<{ lessonId: string; title: string }>>;

export interface PacksProps {
  sections: SectionOption[];
  importPack: ImportAction;
  /** Gallery: a file already chosen. */
  initialFile?: { name: string; text: string };
  /** Gallery: pictures already chosen. */
  initialPictures?: ChosenPicture[];
}

function CheckResult({ check }: { check: PackParseResult }) {
  if (check.ok) {
    const p = check.pack;
    return (
      <Notice tone="success">
        <p className="font-medium">{t.ready(p.lesson.title)}</p>
        <p className="text-text-muted type-caption">
          {t.summary(p.questions.length, Boolean(p.quiz), Boolean(p.exam))}
        </p>
      </Notice>
    );
  }
  if (check.reason !== 'invalid') {
    return <Notice tone="error">{check.reason === 'too_large' ? t.tooLarge : t.notJson}</Notice>;
  }
  return (
    <Notice tone="error">
      <p className="font-medium">{t.problems(check.issues.length)}</p>
      <ul className="mt-2 flex flex-col gap-1 type-caption">
        {check.issues.map((issue, index) => (
          <li key={index}>
            <code className="rounded-[6px] bg-surface px-1.5 py-0.5">{issue.path || '(file)'}</code>{' '}
            {issue.message}
          </li>
        ))}
      </ul>
    </Notice>
  );
}

function importError(result: { code: ErrorCode; ref?: string; field?: string }) {
  const own: Record<string, string> = {
    pictures: t.picturesRefused,
    pictureStore: t.pictureStoreFailed,
    figures: t.figuresOff,
  };
  return shownFailure(result, own[result.field ?? '']);
}

function LinkIssues({ issues }: { issues: string[] }) {
  return (
    <Notice tone="error">
      <p className="font-medium">{t.problems(issues.length)}</p>
      <ul className="mt-2 flex flex-col gap-1 type-caption">
        {issues.map((issue, index) => (
          <li key={index}>{issue}</li>
        ))}
      </ul>
    </Notice>
  );
}

function ImportCard({ sections, importPack, initialFile, initialPictures }: PacksProps) {
  const [sectionId, setSectionId] = React.useState('');
  const [file, setFile] = React.useState(initialFile ?? null);
  const [pictures, setPictures] = React.useState<ChosenPicture[]>(initialPictures ?? []);
  const [missing, setMissing] = React.useState<'section' | 'file' | 'pictures' | null>(null);
  const check = React.useMemo(() => (file ? parseLessonPack(file.text) : null), [file]);
  const notes = check?.ok ? (check.pack.lesson.notes_md ?? '') : '';
  const links = React.useMemo(() => packPictureLinks(notes), [notes]);
  const match = React.useMemo(() => matchPackPictures(notes, pictures), [notes, pictures]);
  const problems = match.ok ? [] : match.problems;
  const importing = useServerAction(importPack, failureOfThrow, { exclusive: true });
  const inputRef = React.useRef<HTMLInputElement>(null);
  const fileId = React.useId();

  const choose = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    event.target.value = '';
    if (!chosen) return;
    importing.reset();
    setMissing(null);
    setFile({ name: chosen.name, text: await chosen.text() });
  };

  const choosePictures = async (chosen: File[]) => {
    importing.reset();
    setMissing(null);
    setPictures(await readPictures(chosen));
  };

  const onImport = (event: React.FormEvent) => {
    event.preventDefault();
    if (!sectionId) return setMissing('section');
    if (!file || !check?.ok || links.issues.length > 0) return setMissing('file');
    if (!match.ok) return setMissing('pictures');
    void importing.run(packForm(sectionId, file.text, links.files, pictures));
  };

  const done = importing.result?.ok ? importing.result.data : null;

  return (
    <FormSection title={t.importTitle} description={t.importBody}>
      <form onSubmit={onImport} noValidate className="flex flex-col gap-6">
        <Field label={t.section} error={missing === 'section' ? t.noSection : undefined}>
          {(control) => (
            <Select {...control} value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
              <option value="">{t.sectionPlaceholder}</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <div className="flex flex-col gap-2">
          <Label htmlFor={fileId}>{t.file}</Label>
          <input
            id={fileId}
            ref={inputRef}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            onChange={choose}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()}>
              <FileUp strokeWidth={1.5} aria-hidden />
              {t.check}
            </Button>
            {file ? <span className="text-text-muted type-caption">{file.name}</span> : null}
          </div>
          <FieldMessage error={missing === 'file'}>
            {missing === 'file' ? t.noFile : t.fileHint}
          </FieldMessage>
        </div>
        {check?.ok && links.files.length > 0 ? (
          <PackPicturesField
            files={links.files}
            problems={problems}
            onChoose={(chosen) => void choosePictures(chosen)}
            invalid={missing === 'pictures'}
          />
        ) : null}
        <div aria-live="polite" className="flex flex-col gap-3">
          {check && !done ? <CheckResult check={check} /> : null}
          {check?.ok && !done && links.issues.length > 0 ? (
            <LinkIssues issues={links.issues.map(linkIssueText)} />
          ) : null}
          {done ? (
            <Notice tone="success">
              <p className="font-medium">{t.imported(done.title)}</p>
              <Link
                href={QUESTION_ROUTES.content}
                className="text-sky-deep underline underline-offset-4"
              >
                {t.openLesson}
              </Link>
            </Notice>
          ) : null}
          {importing.result?.ok === false ? (
            <ErrorNotice error={importError(importing.result)} />
          ) : null}
        </div>
        <Button
          type="submit"
          size="lg"
          className="self-start"
          loading={importing.pending}
          disabled={Boolean(done)}
        >
          {t.import}
        </Button>
      </form>
    </FormSection>
  );
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function ExportCard({ sections }: { sections: SectionOption[] }) {
  const [lessonId, setLessonId] = React.useState('');
  // The link is built from the lesson the server listed, never from the value the page holds.
  const lesson = sections.flatMap((s) => s.lessons).find((l) => l.id === lessonId);
  const downloadHref =
    lesson && UUID.test(lesson.id) ? QUESTION_ROUTES.packDownload(lesson.id) : null;
  return (
    <FormSection title={t.exportTitle} description={t.exportBody}>
      <Field label={t.lesson} hint={t.keysWarning}>
        {(control) => (
          <Select {...control} value={lessonId} onChange={(e) => setLessonId(e.target.value)}>
            <option value="">{t.lessonPlaceholder}</option>
            {sections.map((section) => (
              <optgroup key={section.id} label={section.title}>
                {section.lessons.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
        )}
      </Field>
      {downloadHref ? (
        <Button asChild variant="secondary" className="self-start">
          <a href={downloadHref} download>
            {t.export}
          </a>
        </Button>
      ) : (
        <Button variant="secondary" className="self-start" disabled>
          {t.export}
        </Button>
      )}
    </FormSection>
  );
}

/** Import a lesson pack into a section, or export a lesson as one. */
function PacksScreen(props: PacksProps) {
  return (
    <>
      <PageHeader title={strings.questions.title} description={t.description} />
      <QuestionsTabs current="packs" />
      {props.sections.length === 0 ? (
        <EmptyState
          title={t.noContentTitle}
          body={t.noContentBody}
          action={
            <Button asChild>
              <Link href={QUESTION_ROUTES.content}>{t.goToContent}</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          <ImportCard {...props} />
          <ExportCard sections={props.sections} />
        </div>
      )}
    </>
  );
}

export { PacksScreen };
