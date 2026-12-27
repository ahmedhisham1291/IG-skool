'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { FEATURE_NAMES, consentNeedsNewVersion, type AdminSettings } from '@ig-skool/shared';
import * as React from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { beginSave } from '@/lib/begin-save';
import { shownFailure } from '@/lib/errors';
import { failureOfThrow } from '@/lib/results';
import { useEditorVersion } from '@/lib/use-editor-version';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { CheckRow, FormSection, TextArea } from '@/ui/controls';
import { Field, TextField } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { PageHeader } from '@/ui/page-header';
import { StaleNotice } from '@/ui/stale-notice';
import { useToast } from '@/ui/toast';
import { fromForm, settingsFormSchema, toForm, type SettingsForm } from '../model/form';
import type { SaveSettings } from '../model/types';

const t = strings.settings;
const FORM_ID = 'settings-form';

/** While teachers are off, their switches are not listed: SQL turns them on (docs/adr/0124). */
const shownSwitches = (settings: AdminSettings) =>
  FEATURE_NAMES.filter(
    (name) => settings.features.teachers || (name !== 'teachers' && name !== 'teacher_mode'),
  );

/**
 * Access, feature switches, exam defaults and the guardian consent. A save sends what the page
 * loaded with what the admin wants, so only the admin's own changes are written (docs/adr/0093).
 */
function SettingsScreen({ settings, save }: { settings: AdminSettings; save: SaveSettings }) {
  // What this page loaded or last saved: the base of the next save.
  const [saved, setSaved] = React.useState(settings);
  const [stale, setStale] = React.useState(false);
  const form = useForm<SettingsForm>({
    resolver: zodResolver(settingsFormSchema),
    mode: 'onTouched',
    defaultValues: toForm(settings),
  });
  const { errors, isDirty } = form.formState;
  const [version, text] = useWatch({ control: form.control, name: ['version', 'text'] });
  const needsVersion = consentNeedsNewVersion(saved.guardian_consent, { version, text });
  const toast = useToast();
  const { run, pending } = useServerAction(save, failureOfThrow);
  // Fresh page data is taken while the form holds no edits (docs/adr/0072).
  const editor = useEditorVersion({
    loaded: JSON.stringify(settings),
    dirty: isDirty,
    adopt: () => {
      setSaved(settings);
      setStale(false);
      form.reset(toForm(settings));
    },
  });

  const submit = form.handleSubmit(async (values) => {
    if (needsVersion) {
      form.setError('version', { message: t.consent.newVersionNeeded });
      return;
    }
    const settle = beginSave(form);
    const result = await run({ loaded: saved, wanted: fromForm(values, saved) });
    if (!result) return;
    // Another admin changed a setting this page changed too.
    setStale(!result.ok && result.code === 'conflict');
    if (result.ok) {
      setSaved(result.data);
      editor.saved(JSON.stringify(result.data));
      settle(toForm(result.data));
      toast({ title: t.saved, tone: 'success' });
    } else if (
      result.code === 'bad_request' &&
      values.version.trim() !== saved.guardian_consent.version
    ) {
      // The database keeps every published version with its words (consent_texts).
      form.setError('version', { message: t.consent.versionUsed });
    } else if (result.code !== 'conflict') {
      // A conflict shows the stale notice below; what was typed stays in the form.
      const { message, code } = shownFailure(result);
      toast({ title: t.failed, description: message, code, tone: 'error' });
    }
  });

  return (
    <>
      <PageHeader
        title={t.title}
        description={t.description}
        actions={
          <Button type="submit" form={FORM_ID} loading={pending} disabled={!isDirty}>
            {t.save}
          </Button>
        }
      />
      <form id={FORM_ID} onSubmit={submit} noValidate className="flex max-w-[640px] flex-col gap-6">
        <FormSection title={t.access.title}>
          <CheckRow
            label={t.access.freePeriod}
            hint={t.access.freePeriodHint}
            {...form.register('freePeriod')}
          />
        </FormSection>
        <FormSection title={t.features.title} description={t.features.description}>
          <div className="flex flex-col gap-2">
            {shownSwitches(settings).map((name) => (
              <React.Fragment key={name}>
                <CheckRow
                  label={t.features.switches[name].label}
                  hint={t.features.switches[name].hint}
                  {...form.register(`features.${name}`)}
                />
                {name === 'whatsapp_codes' ? <Notice>{t.features.whatsappWarning}</Notice> : null}
              </React.Fragment>
            ))}
          </div>
        </FormSection>
        <FormSection title={t.exams.title} description={t.exams.description}>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField
              label={t.exams.minutes}
              inputMode="numeric"
              autoComplete="off"
              error={errors.minutes?.message}
              {...form.register('minutes')}
            />
            <TextField
              label={t.exams.attempts}
              inputMode="numeric"
              autoComplete="off"
              error={errors.attempts?.message}
              {...form.register('attempts')}
            />
          </div>
        </FormSection>
        <FormSection title={t.consent.title} description={t.consent.description}>
          <TextField
            label={t.consent.version}
            hint={t.consent.versionHint}
            autoComplete="off"
            maxLength={40}
            error={errors.version?.message}
            {...form.register('version')}
          />
          <Field label={t.consent.text} error={errors.text?.message}>
            {(control) => <TextArea {...control} rows={8} {...form.register('text')} />}
          </Field>
          {needsVersion ? <Notice tone="info">{t.consent.newVersionNeeded}</Notice> : null}
        </FormSection>
        {stale ? <StaleNotice onReload={editor.reload} /> : null}
        {isDirty ? <p className="text-text-muted type-body">{t.unsaved}</p> : null}
      </form>
    </>
  );
}

export { SettingsScreen };
