// The answers of a running exam are kept on the server (docs/adr/0204).
import { AppError } from '@ig-skool/shared';
import { act, renderHook } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';
import { saveExamDraft } from '../api/examDraft';
import { DRAFT_DELAY_MS, DRAFT_RETRY_MS, useExamDraft } from '../hooks/useExamDraft';
import type { SubmittedAnswerInput } from '../model/types';
import { SAMPLE_IDS } from '../screens/samples';

jest.mock('../api/examDraft', () => ({ saveExamDraft: jest.fn() }));
const save = jest.mocked(saveExamDraft);

const given = (text: string): SubmittedAnswerInput[] => [
  { question_id: SAMPLE_IDS.assessment, answer: { text } },
];
interface Props {
  answers: SubmittedAnswerInput[];
  running: boolean;
}
let leave: (state: AppStateStatus) => void = () => undefined;

beforeEach(() => {
  jest.useFakeTimers();
  save.mockReset().mockResolvedValue(true);
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    leave = listener as typeof leave;
    return { remove: jest.fn() };
  });
});
afterEach(() => {
  jest.useRealTimers();
  jest.mocked(AppState.addEventListener).mockRestore();
});

const exam = (answers: SubmittedAnswerInput[] = []) =>
  renderHook(({ answers: a, running }: Props) => useExamDraft(SAMPLE_IDS.attempt, a, running), {
    initialProps: { answers, running: true },
  });
const wait = (ms: number) => act(async () => jest.advanceTimersByTimeAsync(ms));
const sent = () => save.mock.calls.map(([, answers]) => answers);

it('saves the last answers a few seconds after a change, and only when they changed', async () => {
  const { rerender } = await exam();
  await wait(60_000);
  expect(save).not.toHaveBeenCalled();
  await rerender({ answers: given('1'), running: true });
  await wait(DRAFT_DELAY_MS / 2);
  await rerender({ answers: given('12'), running: true });
  await wait(DRAFT_DELAY_MS);
  expect(sent()).toEqual([given('12')]);
  await rerender({ answers: given('12'), running: true });
  await wait(60_000);
  expect(save).toHaveBeenCalledTimes(1);
});

it('saves while the kid keeps answering', async () => {
  const { rerender } = await exam();
  for (const n of ['1', '12', '123']) {
    await rerender({ answers: given(n), running: true });
    await wait(DRAFT_DELAY_MS - 1_000);
  }
  expect(sent()).toEqual([given('12')]);
});

it('saves at once when the app is left', async () => {
  const { rerender } = await exam();
  await rerender({ answers: given('7'), running: true });
  await act(async () => leave('background'));
  expect(sent()).toEqual([given('7')]);
});

it('saves the answers of an exam gone on with', async () => {
  await exam(given('3'));
  await wait(DRAFT_DELAY_MS);
  expect(sent()).toEqual([given('3')]);
});

it('tries again after a failure, with the newest answers', async () => {
  save.mockRejectedValueOnce(new Error('offline'));
  const { rerender } = await exam(given('1'));
  await wait(DRAFT_DELAY_MS);
  await wait(DRAFT_RETRY_MS);
  expect(save).toHaveBeenCalledTimes(2);
  await rerender({ answers: [], running: true });
  await wait(DRAFT_DELAY_MS);
  expect(sent()).toEqual([given('1'), given('1'), []]);
});

it('sends one save at a time', async () => {
  let done: (saved: boolean) => void = () => undefined;
  save.mockImplementationOnce(() => new Promise((resolve) => (done = resolve)));
  const { rerender } = await exam(given('1'));
  await wait(DRAFT_DELAY_MS);
  await rerender({ answers: given('2'), running: true });
  await wait(DRAFT_DELAY_MS * 2);
  expect(save).toHaveBeenCalledTimes(1);
  await act(async () => done(true));
  await wait(DRAFT_DELAY_MS);
  expect(sent()).toEqual([given('1'), given('2')]);
});

it('saves what was answered last when the app is left during a save', async () => {
  let done: (saved: boolean) => void = () => undefined;
  save.mockImplementationOnce(() => new Promise((resolve) => (done = resolve)));
  const { rerender } = await exam(given('1'));
  await wait(DRAFT_DELAY_MS);
  await rerender({ answers: given('2'), running: true });
  await act(async () => leave('background'));
  expect(save).toHaveBeenCalledTimes(1);
  await act(async () => done(true));
  expect(sent()).toEqual([given('1'), given('2')]);
});

it('does not try again what the server refuses for good', async () => {
  save.mockRejectedValue(new AppError('not_found', 'gone'));
  await exam(given('1'));
  await wait(60_000);
  expect(save).toHaveBeenCalledTimes(1);
});

it('stops when the exam is handed in, or closed on the server', async () => {
  const handing = await exam();
  await handing.rerender({ answers: given('1'), running: false });
  await wait(60_000);
  expect(save).not.toHaveBeenCalled();
  await handing.unmount();
  save.mockResolvedValue(false);
  const closed = await exam(given('1'));
  await wait(DRAFT_DELAY_MS);
  await closed.rerender({ answers: given('2'), running: true });
  await wait(60_000);
  expect(save).toHaveBeenCalledTimes(1);
});
