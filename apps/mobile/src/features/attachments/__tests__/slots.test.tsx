import { render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { Slot, clearSlots, registerSlots, slotAction } from '@/ui';
import { CLASS, KID, LESSON } from '../model/samples';
import { attachmentSlots } from '../screens/slots';

beforeEach(() => registerSlots(attachmentSlots));
afterEach(() => clearSlots());

describe('attachment slots', () => {
  it('fills the three slots of the host screens', () => {
    expect(Object.keys(attachmentSlots).sort()).toEqual(['classFiles', 'kidFiles', 'lessonFiles']);
  });

  it('points the hosts\' "Add a file" at the attach route', () => {
    expect(slotAction('classFiles', { classId: CLASS })).toBe(`/teacher/attach?class=${CLASS}`);
    expect(slotAction('kidFiles', { kidId: KID, canAdd: true })).toBe(`/teacher/attach?kid=${KID}`);
    expect(slotAction('lessonFiles', { lessonId: LESSON })).toBeUndefined();
  });

  it('shows the samples and the empty copy of each host in the gallery', async () => {
    const view = await render(<Slot name="lessonFiles" lessonId={LESSON} sample="ready" />);
    expect(screen.getAllByRole('button').length).toBeGreaterThan(0);
    await view.rerender(<Slot name="lessonFiles" lessonId={LESSON} sample="empty" />);
    expect(screen.getByText(strings.learn.files.title)).toBeTruthy();
    await view.rerender(<Slot name="classFiles" classId={CLASS} sample="empty" />);
    expect(screen.getByText(strings.attachments.empty.class.title)).toBeTruthy();
    await view.rerender(<Slot name="kidFiles" kidId={KID} canAdd={false} sample="empty" />);
    expect(screen.getByText(strings.attachments.empty.kid.title)).toBeTruthy();
  });
});
