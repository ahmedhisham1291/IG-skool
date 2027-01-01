import { act, render, screen } from '@testing-library/react-native';
import { useRef } from 'react';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { useScrollTarget } from '../components/ScrollTarget';

it('brings the target up, keeps it there while the content grows, and lets go on a drag', async () => {
  const scrollTo = jest.fn();
  let y = 300;
  const node = {
    measureLayout: (_to: unknown, done: (x: number, y: number) => void) => done(0, y),
  } as unknown as ViewInstance;
  let target!: ReturnType<typeof useScrollTarget>;
  function Probe() {
    const scroll = useRef({ scrollTo } as unknown as ScrollViewInstance);
    target = useScrollTarget(scroll);
    return null;
  }
  await render(<Probe />);
  target.contentRef.current = {} as ViewInstance;
  await act(async () => target.bring(node));
  expect(scrollTo).toHaveBeenLastCalledWith({ y: 284, animated: false });
  y = 420;
  target.onContentSizeChange();
  expect(scrollTo).toHaveBeenLastCalledWith({ y: 404, animated: false });
  target.onScrollBeginDrag();
  target.onContentSizeChange();
  expect(scrollTo).toHaveBeenCalledTimes(2);
  expect(screen.toJSON()).toBeNull();
});
