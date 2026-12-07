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

  it('waits for a link and reports a failed one', async () => {
    const { rerender } = await render(
      <RemoteImage uri={null} description="x" onRefresh={jest.fn()} />,
    );
    expect(screen.getByLabelText('Loading')).toBeTruthy();
    await rerender(<RemoteImage uri={null} failed description="x" onRefresh={jest.fn()} />);
    expect(screen.getByText('This picture did not load.')).toBeTruthy();
  });
});
