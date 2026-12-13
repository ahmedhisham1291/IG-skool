import { render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { Slot, clearSlots, hasSlot, registerSlots, slotAction, slotShows } from '../slots';

afterEach(() => clearSlots());

describe('slots', () => {
  it('renders nothing and offers no action while a slot is empty', async () => {
    expect(hasSlot('lessonFiles')).toBe(false);
    expect(slotAction('classFiles', { classId: 'c' })).toBeUndefined();
    const view = await render(<Slot name="lessonFiles" lessonId="lesson one" />);
    expect(view.toJSON()).toBeNull();
  });

  it('renders the live fill with the host props, or the sample in the gallery', async () => {
    registerSlots({
      kidFiles: {
        live: ({ kidId, canAdd }) => <Text>{`live ${kidId} ${String(canAdd)}`}</Text>,
        sample: ({ kidId, state }) => <Text>{`sample ${kidId} ${state}`}</Text>,
        action: ({ kidId }) => `/teacher/attach?kid=${kidId}`,
      },
    });
    expect(hasSlot('kidFiles')).toBe(true);
    expect(hasSlot('classFiles')).toBe(false);
    const view = await render(<Slot name="kidFiles" kidId="k1" canAdd />);
    expect(screen.getByText('live k1 true')).toBeTruthy();
    await view.rerender(<Slot name="kidFiles" kidId="k1" canAdd={false} sample="empty" />);
    expect(screen.getByText('sample k1 empty')).toBeTruthy();
    expect(slotAction('kidFiles', { kidId: 'k1', canAdd: true })).toBe('/teacher/attach?kid=k1');
  });

  it('shows a fill only for the props it has something for', () => {
    expect(slotShows('lessonLab', { slug: 'y8-a' })).toBe(false);
    registerSlots({
      lessonLab: {
        live: ({ slug }) => <Text>{slug}</Text>,
        sample: ({ slug }) => <Text>{slug}</Text>,
        shows: ({ slug }) => slug === 'y8-a',
      },
      classFiles: { live: () => null, sample: () => null },
    });
    expect(slotShows('lessonLab', { slug: 'y8-a' })).toBe(true);
    expect(slotShows('lessonLab', { slug: 'y8-b' })).toBe(false);
    expect(slotShows('classFiles', { classId: 'c' })).toBe(true);
  });
});
