import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { callFunction } from '@/lib/functions';
import { removeAttachment } from '../api/attachments';
import { sampleAttachments } from '../model/samples';
import { AttachmentsView, type RemoveProps } from '../screens/AttachmentsView';

jest.mock('@/lib/functions', () => ({
  ...jest.requireActual('@/lib/functions'),
  callFunction: jest.fn(() => Promise.resolve({ action: 'remove' })),
}));

const words = strings.attachments;
const [own, other] = sampleAttachments as [
  (typeof sampleAttachments)[number],
  (typeof sampleAttachments)[number],
];

function removal(extra: Partial<RemoveProps> = {}): RemoveProps {
  return {
    canRemove: (a) => a.id === own.id,
    onAsk: jest.fn(),
    asking: null,
    onCancel: jest.fn(),
    onConfirm: jest.fn(),
    pending: false,
    error: null,
    ...extra,
  };
}

const base = {
  showLesson: true,
  openingId: null,
  onOpen: jest.fn(),
  onRetry: jest.fn(),
  empty: words.empty.class,
  state: { status: 'ready' as const, data: sampleAttachments },
};

describe('removing an attachment', () => {
  it('offers removal only on the rows the teacher may remove', async () => {
    const remove = removal();
    await render(<AttachmentsView {...base} remove={remove} />);
    expect(screen.queryByTestId(`remove-${other.id}`)).toBeNull();
    await fireEvent.press(screen.getByTestId(`remove-${own.id}`));
    expect(remove.onAsk).toHaveBeenCalledWith(own);
    expect(base.onOpen).not.toHaveBeenCalled();
  });

  it('asks once, names the file, and can be cancelled', async () => {
    const remove = removal({ asking: own });
    await render(<AttachmentsView {...base} remove={remove} />);
    expect(screen.getByText(words.remove.title('Percentages worksheet.pdf'))).toBeTruthy();
    await fireEvent.press(screen.getByText(words.remove.confirm));
    expect(remove.onConfirm).toHaveBeenCalled();
    await fireEvent.press(screen.getByText(words.remove.keep));
    expect(remove.onCancel).toHaveBeenCalled();
  });

  it('shows no remove buttons to parents and kids', async () => {
    await render(<AttachmentsView {...base} />);
    expect(screen.queryByTestId(`remove-${own.id}`)).toBeNull();
  });

  it('asks attachment-url to remove it', async () => {
    await removeAttachment(own.id);
    expect(callFunction).toHaveBeenCalledWith(
      'attachment-url',
      { action: 'remove', attachment_id: own.id },
      expect.anything(),
    );
  });
});
