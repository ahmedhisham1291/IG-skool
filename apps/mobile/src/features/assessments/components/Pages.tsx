// The foot of a long review: which questions this page holds, and the pages beside it.
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Button, Text, space } from '@/ui';
import { QUESTIONS_PER_PAGE, pageCount } from '../model/pages';

export function Pages({
  page,
  total,
  onPage,
}: {
  page: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const words = strings.assessments.review.pages;
  const pages = pageCount(total);
  if (pages === 1) return null;
  const from = page * QUESTIONS_PER_PAGE + 1;
  return (
    <View style={styles.pages} testID="review-pages">
      <Text variant="label" tone="textMuted" align="center" tabular>
        {words.range(from, Math.min(total, from + QUESTIONS_PER_PAGE - 1), total)}
      </Text>
      {page < pages - 1 ? (
        <Button label={words.next} variant="secondary" onPress={() => onPage(page + 1)} />
      ) : null}
      {page > 0 ? (
        <Button label={words.previous} variant="text" onPress={() => onPage(page - 1)} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ pages: { gap: space(3) } });
