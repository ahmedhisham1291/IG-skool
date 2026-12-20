import { strings } from '@/strings';
import { LinkTabs } from '@/ui/link-tabs';
import { lessonSections, type LessonHubParts, type LessonSection } from '../model/lesson-hub';
import { contentPaths } from '../model/paths';

const t = strings.content.hub;

interface LessonTabsProps extends LessonHubParts {
  lessonId: string;
  current: LessonSection;
}

/** The sections of the lesson page, as links under its title. */
function LessonTabs({ lessonId, current, files, exam }: LessonTabsProps) {
  const tabs = lessonSections({ files, exam }).map((section) => ({
    id: section,
    href: contentPaths.lessonSection(lessonId, section),
    label: t.tabs[section],
  }));
  return <LinkTabs tabs={tabs} current={current} label={t.tabsLabel} />;
}

export { LessonTabs };
