import { fireEvent, render, screen } from '@testing-library/react-native';
import { RemoteImage } from '../components/RemoteImage';

describe('RemoteImage', () => {
  it('shows the picture with its description', async () => {
    await render(
      <RemoteImage
        uri="https://storage.test/a.png"
        description="A triangle"
        onRefresh={jest.fn()}
      />,
    );
    expect(screen.getByLabelText('Picture: A triangle')).toBeTruthy();
  });

  it('asks for a fresh link once when the picture fails, then offers a retry', async () => {
    const onRefresh = jest.fn();
    await render(
      <RemoteImage
        uri="https://storage.test/a.png"
        description="A triangle"
        onRefresh={onRefresh}
      />,
    );
    await fireEvent(screen.getByLabelText('Picture: A triangle'), 'error');
    expect(onRefresh).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByLabelText('Load the picture again'));
    expect(onRefresh).toHaveBeenCalledTimes(2);
  });

  it('asks for one new link until a load succeeds, however often the picture fails', async () => {
    const onRefresh = jest.fn();
    const view = (n: number) => (
      <RemoteImage
        uri={`https://storage.test/a.png?v=${n}`}
        description="A"
        onRefresh={onRefresh}
      />
    );
    const { rerender } = await render(view(1));
    // A picture that downloads but cannot be decoded: every new link fails the same way.
    for (let n = 1; n <= 5; n += 1) {
      await rerender(view(n));
      if (screen.queryByLabelText('Picture: A')) {
        await fireEvent(screen.getByLabelText('Picture: A'), 'error');
      }
    }
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(screen.getByText('This picture did not load.')).toBeTruthy();
    // The person may still ask again, and a load that works allows one new link once more.
    await fireEvent.press(screen.getByLabelText('Load the picture again'));
    expect(onRefresh).toHaveBeenCalledTimes(2);
    await rerender(view(6));
    await fireEvent(screen.getByLabelText('Picture: A'), 'error');
    expect(onRefresh).toHaveBeenCalledTimes(2);
    await rerender(view(7));
    await fireEvent(screen.getByLabelText('Picture: A'), 'load', {
      nativeEvent: { source: { width: 4, height: 3 } },
    });
    await rerender(view(8));
    await fireEvent(screen.getByLabelText('Picture: A'), 'error');
    expect(onRefresh).toHaveBeenCalledTimes(3);
  });

  it('waits for a link and reports a failed one', async () => {
    const { rerender } = await render(
      <RemoteImage uri={null} description="x" onRefresh={jest.fn()} />,
    );
    expect(screen.getByLabelText('Loading')).toBeTruthy();
    await rerender(<RemoteImage uri={null} failed description="x" onRefresh={jest.fn()} />);
    expect(screen.getByText('This picture did not load.')).toBeTruthy();
  });
});
