import { render, screen } from '@testing-library/react-native';
import { StyleSheet, Text as RNText } from 'react-native';
import { Screen, layout } from '@/ui';
import { VideoFrame } from '../components/VideoFrame';

// docs/adr/0106: on a tablet the video and the content column are capped and centred.
let mockWindow = { width: 390, height: 844, scale: 2, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => mockWindow,
}));

function at(width: number, height: number) {
  mockWindow = { width, height, scale: 2, fontScale: 1 };
}

/** The style of the nearest ancestor that sets a maximum width. */
function cappedAncestor(node: ReturnType<typeof screen.getByTestId>) {
  let current: typeof node | null = node.parent;
  while (current) {
    const style = StyleSheet.flatten(current.props.style);
    if (style && style.maxWidth !== undefined) return style;
    current = current.parent;
  }
  return null;
}

describe('tablet widths', () => {
  it('keeps the lesson video edge to edge on a phone', async () => {
    at(390, 844);
    await render(<VideoFrame testID="frame">{null}</VideoFrame>);
    const style = StyleSheet.flatten(screen.getByTestId('frame').props.style);
    expect(style).toMatchObject({ width: '100%', maxWidth: 390, alignSelf: 'center' });
  });

  it('caps and centres the lesson video on an iPad, upright and turned', async () => {
    at(1024, 1366);
    await render(<VideoFrame testID="frame">{null}</VideoFrame>);
    expect(StyleSheet.flatten(screen.getByTestId('frame').props.style).maxWidth).toBe(960);
    at(1366, 1024);
    await render(<VideoFrame testID="frame">{null}</VideoFrame>);
    expect(StyleSheet.flatten(screen.getByTestId('frame').props.style).maxWidth).toBe(910);
  });

  it('keeps every screen to one centred reading column', async () => {
    at(1024, 1366);
    await render(
      <Screen title="Family">
        <RNText testID="inside">Kids</RNText>
      </Screen>,
    );
    expect(cappedAncestor(screen.getByTestId('inside'))).toMatchObject({
      maxWidth: layout.maxContentWidth + 2 * layout.screenPadding,
      alignSelf: 'center',
    });
  });
});
