import { strings } from '@/strings';
import { LinkTabs } from '@/ui/link-tabs';
import { lessonSections, type LessonSection } from '../model/lesson-hub';
import { contentPaths } from '../model/paths';

const t = strings.content.hub;

interface LessonTabsProps {
  lessonId: string;
  current: LessonSection;
  /** Whether the Files section is shown (see lessonSections). */
  files: boolean;
}

/** The sections of the lesson page, as links under its title. */
function LessonTabs({ lessonId, current, files }: LessonTabsProps) {
  const tabs = lessonSections({ files }).map((section) => ({
    id: section,
    href: contentPaths.lessonSection(lessonId, section),
    label: t.tabs[section],
  }));
  return <LinkTabs tabs={tabs} current={current} label={t.tabsLabel} />;
}

export { LessonTabs };
