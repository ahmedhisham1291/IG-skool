import { render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { sampleLessons, sampleUnitTest } from '../model/samples';
import { SectionView } from '../screens/SectionScreen';

const words = strings.family.lesson;
const view = (unitTest: typeof sampleUnitTest) => (
  <SectionView
    title="Number"
    subtitle="Laila"
    state={{ status: 'ready', data: sampleLessons }}
    onRetry={jest.fn()}
    onBack={jest.fn()}
    unitTest={unitTest}
  />
);

describe('the child section unit test (W81)', () => {
  it('says the test is locked until all lessons are done', async () => {
    await render(
      view({ ...sampleUnitTest, attempts_used: 0, status: 'not_started', locked: true }),
    );
    expect(screen.getByText(words.unitTestLocked)).toBeTruthy();
  });

  it('shows an open attempt and the attempts once unlocked', async () => {
    await render(view({ ...sampleUnitTest, status: 'in_progress', locked: true }));
    expect(screen.getByText(words.unitTest(1, 2, true))).toBeTruthy();
    await render(view(sampleUnitTest));
    expect(screen.queryByText(words.unitTestLocked)).toBeNull();
  });
});
