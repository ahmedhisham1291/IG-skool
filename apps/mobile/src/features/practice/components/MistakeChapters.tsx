// The chapters with questions to try again, under their books: the list a kid chooses from, and the same
// list on the parent's page (docs/adr/0195).
import { chapterNumber, type ChapterMistakesRow } from '@ig-skool/shared';
import { StyleSheet, View } from 'react-native';
import { strings } from '@/strings';
import { Row, Text, space } from '@/ui';
import { BookOpen } from '@/ui/icons';
import { byBook } from '../model/chapters';

export interface MistakeChaptersProps {
  rows: readonly ChapterMistakesRow[];
  onOpen: (sectionId: string) => void;
}

export function MistakeChapters({ rows, onOpen }: MistakeChaptersProps) {
  return (
    <View style={styles.books} testID="mistake-chapters">
      {byBook(rows).map(({ book, chapters }) => (
        <View key={book ?? ''}>
          {book ? <Text variant="label">{book}</Text> : null}
          {chapters.map((row, i) => (
            <Row
              key={row.section_id}
              icon={BookOpen}
              title={strings.learn.chapter(chapterNumber(row.section_position), row.section_title)}
              subtitle={strings.practice.waiting(row.mistakes)}
              onPress={() => onOpen(row.section_id)}
              last={i === chapters.length - 1}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ books: { gap: space(5) } });
