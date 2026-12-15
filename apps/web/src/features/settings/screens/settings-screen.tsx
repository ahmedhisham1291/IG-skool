'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { FEATURE_NAMES, consentNeedsNewVersion, type AdminSettings } from '@ig-skool/shared';
import * as React from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { fail } from '@/lib/results';
import { useServerAction } from '@/lib/use-server-action';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { CheckRow, FormSection, TextArea } from '@/ui/controls';
import { Field, TextField } from '@/ui/field';
import { Notice } from '@/ui/notice';
import { PageHeader } from '@/ui/page-header';
import { useToast } from '@/ui/toast';
import { fromForm, settingsFormSchema, toForm, type SettingsForm } from '../model/form';
import type { SaveSettings } from '../model/types';

const networkFailure = () => fail('network');
const t = strings.settings;
const FORM_ID = 'settings-form';

/** Access, feature switches, exam defaults and the guardian consent, saved together. */
function SettingsScreen({ settings, save }: { settings: AdminSettings; save: SaveSettings }) {
  const [saved, setSaved] = React.useState(settings);
  const form = useForm<SettingsForm>({
    resolver: zodResolver(settingsFormSchema),
    mode: 'onTouched',
    defaultValues: toForm(settings),
  });
  const { errors, isDirty } = form.formState;
  const [version, text] = useWatch({ control: form.control, name: ['version', 'text'] });
  const needsVersion = consentNeedsNewVersion(saved.guardian_consent, { version, text });
  const toast = useToast();
  const { run, pending } = useServerAction(save, networkFailure);

  const submit = form.handleSubmit(async (values) => {
    if (needsVersion) {
      form.setError('version', { message: t.consent.newVersionNeeded });
      return;
    }
    const result = await run(fromForm(values));
    if (!result) return;
    if (result.ok) {
      setSaved(result.data);
      form.reset(toForm(result.data));
      toast({ title: t.saved, tone: 'success' });
    } else if (
      result.code === 'conflict' &&
      values.version.trim() !== saved.guardian_consent.version
    ) {
      // The database keeps every published version with its words (consent_texts).
      form.setError('version', { message: t.consent.versionUsed });
    } else {
      toast({ title: t.failed, description: strings.errors[result.code], tone: 'error' });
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
            {FEATURE_NAMES.map((name) => (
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
        {isDirty ? <p className="text-text-muted type-body">{t.unsaved}</p> : null}
      </form>
    </>
  );
}

export { SettingsScreen };
