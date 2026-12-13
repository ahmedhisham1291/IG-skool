import { strings } from '@/strings';
import { Arc } from '@/ui/arc';
import { Button } from '@/ui/button';
import { ConstructionLines } from '@/ui/construction-lines';
import { Notice } from '@/ui/notice';
import { Section } from './section';

const SWATCHES = [
  ['ink', 'bg-ink'],
  ['ink-deep', 'bg-ink-deep'],
  ['paper', 'bg-paper'],
  ['surface', 'bg-surface'],
  ['line', 'bg-line'],
  ['text-muted', 'bg-text-muted'],
  ['brass', 'bg-brass'],
  ['brass-deep', 'bg-brass-deep'],
  ['sky', 'bg-sky'],
  ['sky-deep', 'bg-sky-deep'],
  ['success', 'bg-success'],
  ['danger', 'bg-danger'],
] as const;

const TYPE = [
  ['Display', 'type-display', 'Jost 34 / 40'],
  ['Title', 'type-title', 'Jost 28 / 36'],
  ['Heading', 'type-heading', 'Jost 20 / 28'],
  ['Body large', 'type-body-lg', 'Inter 16 / 26'],
  ['Body', 'type-body', 'Inter 14 / 22'],
  ['Table', 'type-table', 'Inter 13 / 20'],
  ['Label', 'type-label', 'Inter 13 / 18, 500'],
  ['Caption', 'type-caption', 'Inter 12 / 16'],
] as const;

function KitBasics() {
  const d = strings.gallery.demo;
  const s = strings.gallery.sections;
  return (
    <>
      <Section id="colour" title={s.colour}>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {SWATCHES.map(([name, bg]) => (
            <li key={name} className="flex flex-col gap-2">
              <span className={`h-14 rounded-control border border-line ${bg}`} />
              <span className="text-text-muted type-caption">{name}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="type" title={s.type}>
        <dl className="flex flex-col">
          {TYPE.map(([name, cls, spec]) => (
            <div
              key={name}
              className="flex items-baseline gap-6 border-b border-line py-3 last:border-0"
            >
              <dt className="w-40 shrink-0 text-text-muted type-caption">{spec}</dt>
              <dd className={`${cls} text-ink`}>{name}: area of a circle, 78.5 cm²</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="buttons" title={s.buttons}>
        <div className="flex flex-wrap items-center gap-3">
          <Button>{d.primary}</Button>
          <Button variant="secondary">{d.secondary}</Button>
          <Button variant="tertiary">{d.tertiary}</Button>
          <Button variant="danger">{d.danger}</Button>
          <Button loading>{d.loading}</Button>
          <Button disabled>{d.disabled}</Button>
        </div>
        <div className="relative isolate mt-6 flex flex-wrap items-center gap-3 overflow-hidden rounded-card bg-ink p-6">
          <ConstructionLines className="-z-10" />
          <Button variant="onInk">{d.primary}</Button>
          <Button variant="ghostOnInk">{d.tertiary}</Button>
        </div>
      </Section>

      <Section id="arc" title={s.arc}>
        <div className="flex flex-wrap items-end gap-10">
          <figure className="flex flex-col items-start gap-3">
            <Arc value={0.42} size={64} />
            <figcaption className="text-text-muted type-caption">{d.arcLesson}</figcaption>
          </figure>
          <figure className="flex flex-col items-start gap-3">
            <Arc value={0.7} size={64} tone="sky">
              <span className="font-display text-sm font-medium tabular-nums">14:00</span>
            </Arc>
            <figcaption className="text-text-muted type-caption">{d.arcTimer}</figcaption>
          </figure>
          <figure className="flex flex-col items-start gap-3">
            <Arc value={0.04} size={64} tone="danger">
              <span className="font-display text-sm font-medium tabular-nums">0:48</span>
            </Arc>
            <figcaption className="text-text-muted type-caption">{d.arcLastMinute}</figcaption>
          </figure>
          <figure className="flex flex-col items-start gap-3">
            <Arc value={0.86} size={120} label="86%">
              <span className="type-numeral text-ink">86</span>
            </Arc>
            <figcaption className="text-text-muted type-caption">{d.arcGrade}</figcaption>
          </figure>
        </div>
      </Section>

      <Section id="notices" title={s.notices}>
        <div className="flex max-w-[640px] flex-col gap-3">
          <Notice tone="info">{d.noticeInfo}</Notice>
          <Notice tone="success">{d.noticeSuccess}</Notice>
          <Notice tone="error">{d.noticeError}</Notice>
        </div>
      </Section>
    </>
  );
}

export { KitBasics };
