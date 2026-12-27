import type { ShownError } from '@ig-skool/shared';
import { StyleSheet, View } from 'react-native';
import { strings } from '../../strings';
import { space, type ColorToken } from '../theme';
import { Text } from './Text';

/** An error in words alone, or with its code for support (docs/ERROR_CODES.md). */
export type ErrorWords = string | ShownError;

export const wordsOf = (error: ErrorWords): string =>
  typeof error === 'string' ? error : error.message;

/** Under an error message: where to write, and the code to read out to support. */
export function ErrorDetails({ error, tone = 'text' }: { error: ErrorWords; tone?: ColorToken }) {
  if (typeof error === 'string') return null;
  return (
    <View style={styles.box}>
      {error.help ? (
        <Text variant="body" tone={tone}>
          {error.help}
        </Text>
      ) : null}
      <Text variant="caption" tone={tone} tabular selectable>
        {strings.errorNotes.code(error.code)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ box: { gap: space(2), marginTop: space(2) } });
