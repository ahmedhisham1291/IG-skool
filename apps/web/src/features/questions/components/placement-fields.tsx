'use client';

import { useWatch, type UseFormReturn } from 'react-hook-form';

import { strings } from '@/strings';
import { Field } from '@/ui/field';
import type { AssessmentFormValues, Placement } from '../model/assessment-form';
import type { SectionOption } from '../model/types';
import { CheckRow, ChoiceCards, FormSection, Select } from './controls';

const t = strings.questions.builder;

/** Where a quiz or exam is attached (nowhere, a lesson or a section), and whether it is live. */
function PlacementFields({
  form,
  sections,
}: {
  form: UseFormReturn<AssessmentFormValues>;
  sections: SectionOption[];
}) {
  const placement = useWatch({ control: form.control, name: 'placement' });
  const errors = form.formState.errors;
  return (
    <FormSection title={t.place}>
      <ChoiceCards
        legend={t.place}
        hideLegend
        name="placement"
        value={placement}
        options={[
          { value: 'none' as Placement, label: t.placeNone, hint: '' },
          { value: 'lesson' as Placement, label: t.placeLesson, hint: '' },
          { value: 'section' as Placement, label: t.placeSection, hint: '' },
        ]}
        onChange={(next) => form.setValue('placement', next, { shouldDirty: true })}
      />
      {placement === 'lesson' ? (
        <Field label={t.lesson} error={errors.lessonId ? t.errors.lessonId : undefined}>
          {(control) => (
            <Select {...control} {...form.register('lessonId')}>
              <option value="">{t.choose}</option>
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
      ) : null}
      {placement === 'section' ? (
        <Field label={t.section} error={errors.sectionId ? t.errors.sectionId : undefined}>
          {(control) => (
            <Select {...control} {...form.register('sectionId')}>
              <option value="">{t.choose}</option>
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.title}
                </option>
              ))}
            </Select>
          )}
        </Field>
      ) : null}
      <CheckRow label={t.published} {...form.register('published')} />
    </FormSection>
  );
}

export { PlacementFields };
