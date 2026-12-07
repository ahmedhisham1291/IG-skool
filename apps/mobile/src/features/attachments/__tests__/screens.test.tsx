import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import {
  CLASS,
  KID,
  LESSON,
  sampleAttachments,
  sampleClasses,
  sampleLessons,
  samplePdf,
} from '../model/samples';
import { AddAttachmentView, type AddAttachmentViewProps } from '../screens/AddAttachmentView';
import { AttachmentsView } from '../screens/AttachmentsView';

const words = strings.attachments;

describe('AttachmentsView', () => {
  const base = {
    showLesson: true,
    openingId: null,
    onRetry: jest.fn(),
    empty: { ...words.empty.class, actionLabel: words.add, onAction: jest.fn() },
  };

  it('lists files and links and opens the one pressed', async () => {
    const onOpen = jest.fn();
    await render(
      <AttachmentsView
        {...base}
        state={{ status: 'ready', data: sampleAttachments }}
        onOpen={onOpen}
      />,
    );
    expect(screen.getByText('Percentages worksheet.pdf')).toBeTruthy();
    expect(screen.getByText('desmos.com')).toBeTruthy();
    expect(screen.getByText('Questions 1 to 8 before Thursday. Show your working.')).toBeTruthy();
    await fireEvent.press(screen.getByText('desmos.com'));
    expect(onOpen).toHaveBeenCalledWith(sampleAttachments[1]);
  });

  it('shows one action when empty, and Retry when it failed', async () => {
    const view = await render(
      <AttachmentsView {...base} state={{ status: 'ready', data: [] }} onOpen={jest.fn()} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: words.add }));
    expect(base.empty.onAction).toHaveBeenCalled();
    await view.rerender(
      <AttachmentsView
        {...base}
        state={{ status: 'error', message: 'Failed', offline: false, retrying: false }}
        onOpen={jest.fn()}
      />,
    );
    expect(screen.getByText('Failed')).toBeTruthy();
  });

  it('marks the row that is opening', async () => {
    const first = sampleAttachments[0];
    await render(
      <AttachmentsView
        {...base}
        openingId={first?.id ?? null}
        state={{ status: 'ready', data: sampleAttachments }}
        onOpen={jest.fn()}
      />,
    );
    expect(screen.getByText(words.opening)).toBeTruthy();
  });
});

function formProps(overrides: Partial<AddAttachmentViewProps> = {}): AddAttachmentViewProps {
  return {
    lessons: { status: 'ready', data: sampleLessons },
    classes: { status: 'ready', data: sampleClasses },
    onPick: jest.fn(() => Promise.resolve(samplePdf)),
    onSubmit: jest.fn(),
    sending: false,
    serverError: null,
    onRetry: jest.fn(),
    onBack: jest.fn(),
    ...overrides,
  };
}

describe('AddAttachmentView', () => {
  const form = words.form;

  it('shows what is missing instead of sending', async () => {
    const props = formProps();
    await render(<AddAttachmentView {...props} />);
    await fireEvent.press(screen.getByTestId('add-attachment-submit'));
    expect(screen.getByText(form.errors.noFile)).toBeTruthy();
    expect(screen.getByText(form.errors.lesson)).toBeTruthy();
    expect(screen.getByText(form.errors.target)).toBeTruthy();
    expect(props.onSubmit).not.toHaveBeenCalled();
  });

  it('picks a file, a lesson and a kid, then sends them', async () => {
    const props = formProps();
    await render(<AddAttachmentView {...props} />);
    await fireEvent.press(screen.getByTestId('pick-file'));
    expect(await screen.findByText('Percentages worksheet.pdf')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('choose-lesson'));
    await fireEvent.press(screen.getByTestId(`choice-${LESSON}`));
    await fireEvent.press(screen.getByTestId('choose-target'));
    await fireEvent.press(screen.getByTestId(`choice-kid:${KID}`));
    expect(screen.getByText('Omar, Year 10 Blue')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('add-attachment-submit'));
    expect(props.onSubmit).toHaveBeenCalledWith({
      mode: 'file',
      scope: { lesson_id: LESSON, class_id: null, kid_id: KID },
      file: samplePdf,
      note: '',
    });
  });

  it('starts from the class it was opened for, and sends a link', async () => {
    const props = formProps({
      initial: { lessonId: LESSON, target: { kind: 'class', id: CLASS } },
    });
    await render(<AddAttachmentView {...props} />);
    expect(screen.getByText('Everyone in Year 10 Blue')).toBeTruthy();
    await fireEvent.press(screen.getByRole('tab', { name: form.mode.link }));
    await fireEvent.changeText(screen.getByTestId('attachment-link'), 'desmos.com/calculator');
    await fireEvent.press(screen.getByRole('button', { name: form.addLink }));
    expect(props.onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ mode: 'link', url: 'https://desmos.com/calculator' }),
    );
  });

  it('ignores a starting class the teacher does not teach', async () => {
    const other = '00000000-0000-4000-8000-000000009999';
    await render(
      <AddAttachmentView {...formProps({ initial: { target: { kind: 'class', id: other } } })} />,
    );
    expect(screen.getByText(form.chooseWho)).toBeTruthy();
  });

  it('has nothing to fill in without classes', async () => {
    await render(<AddAttachmentView {...formProps({ classes: { status: 'ready', data: [] } })} />);
    expect(screen.getByText(form.noClasses.title)).toBeTruthy();
    expect(screen.queryByTestId('add-attachment-submit')).toBeNull();
  });
});
