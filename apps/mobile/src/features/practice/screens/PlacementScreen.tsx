// The placement test (docs/adr/0176): choose a book, answer one question of each chapter, and see where
// to begin.
import {
  chapterNumber,
  isAppError,
  type PlacementChapterRow,
  type PlacementDrawn,
} from '@ig-skool/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PlayerHeader, PlayerLoading } from '@/features/assessments';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import {
  Button,
  ErrorState,
  Notice,
  Row,
  Screen,
  Segmented,
  Text,
  space,
  type ErrorWords,
} from '@/ui';
import { Check, Compass } from '@/ui/icons';
import { QuestionRound } from '../components/QuestionRound';
import { useMarkPlacement, useOpenPlacement, usePlacement } from '../hooks/usePlacement';
import { leave } from '../model/leave';
import { placementState, type PlacementState } from '../model/placement';

const words = strings.placement;

/** A book, and how many questions its test has: one of each chapter with a lesson to open. */
export interface PlacementChoice {
  title: string;
  chapters: number;
}

export interface PlacementScreenProps {
  /** The books to choose from, the kid's own first; the route reads them. Null while they load. */
  books: readonly PlacementChoice[] | null;
  onOpenChapter: (sectionId: string) => void;
}

export interface PlacementIntroProps {
  books: readonly PlacementChoice[];
  /** The test begun earlier, to go on with. */
  open: Extract<PlacementState, { status: 'open' }> | null;
  starting: boolean;
  error: ErrorWords | null;
  onBegin: (book: string | null) => void;
  onClose: () => void;
}

export function PlacementIntro(props: PlacementIntroProps) {
  const { books, open } = props;
  const [book, setBook] = useState(books[0]?.title ?? '');
  const chapters = books.find((b) => b.title === book)?.chapters;
  return (
    <Screen
      testID="placement-intro"
      footer={
        <>
          {open ? (
            <Button
              label={words.resume}
              onPress={() => props.onBegin(null)}
              loading={props.starting}
            />
          ) : null}
          <Button
            label={open ? words.restart : words.begin}
            variant={open ? 'secondary' : 'primary'}
            onPress={() => props.onBegin(book)}
            loading={props.starting}
            disabled={book === ''}
          />
        </>
      }
    >
      <PlayerHeader title={words.title} onClose={props.onClose} />
      <Text variant="body">{chapters ? words.intro(chapters) : words.none}</Text>
      <Text variant="body" tone="textMuted">
        {words.calm}
      </Text>
      {books.length > 1 ? (
        <View style={styles.group}>
          <Text variant="label">{words.book}</Text>
          <Segmented
            options={books.map(({ title }) => ({ value: title, label: title }))}
            value={book}
            onChange={setBook}
            accessibilityLabel={words.book}
          />
        </View>
      ) : null}
      {props.error ? <Notice tone="danger" message={props.error} /> : null}
    </Screen>
  );
}

const chapterTitle = (row: PlacementChapterRow) =>
  strings.learn.chapter(chapterNumber(row.section_position), row.section_title);

export interface PlacementResultProps {
  begin: readonly PlacementChapterRow[];
  known: readonly PlacementChapterRow[];
  onOpenChapter: (sectionId: string) => void;
  onAgain: () => void;
  onClose: () => void;
}

export function PlacementResult(props: PlacementResultProps) {
  const { begin, known } = props;
  const [first] = begin;
  return (
    <Screen
      testID="placement-result"
      footer={
        <>
          {first ? (
            <Button
              label={words.start(chapterNumber(first.section_position))}
              onPress={() => props.onOpenChapter(first.section_id)}
            />
          ) : null}
          <Button
            label={words.again}
            variant={first ? 'text' : 'primary'}
            onPress={props.onAgain}
          />
        </>
      }
    >
      <PlayerHeader title={words.title} onClose={props.onClose} />
      <Text variant="title">{words.result(known.length, begin.length + known.length)}</Text>
      <Text variant="body" tone="textMuted">
        {first ? words.meaning : words.allKnown}
      </Text>
      {[
        { title: words.beginWith, rows: begin, icon: Compass },
        { title: words.known, rows: known, icon: Check },
      ].map(({ title, rows, icon }) =>
        rows.length > 0 ? (
          <View key={title}>
            <Text variant="label">{title}</Text>
            {rows.map((row, i) => (
              <Row
                key={row.section_id}
                icon={icon}
                title={chapterTitle(row)}
                onPress={() => props.onOpenChapter(row.section_id)}
                last={i === rows.length - 1}
              />
            ))}
          </View>
        ) : null,
      )}
    </Screen>
  );
}

export function PlacementScreen({ books, onOpenChapter }: PlacementScreenProps) {
  const latest = usePlacement();
  const open = useOpenPlacement();
  const mark = useMarkPlacement();
  const [drawn, setDrawn] = useState<PlacementDrawn | null>(null);
  const [again, setAgain] = useState(false);

  if (drawn && drawn.questions.length > 0)
    return (
      <QuestionRound
        title={words.title}
        questions={drawn.questions}
        mark={mark}
        goneMessage={words.gone}
        onFinish={() => {
          void latest.refetch();
          setAgain(false);
          setDrawn(null);
        }}
        onClose={leave}
      />
    );
  if (latest.error && !latest.data)
    return (
      <Screen testID="placement-error">
        <PlayerHeader title={words.title} onClose={leave} />
        <ErrorState
          message={showError(latest.error)}
          offline={isAppError(latest.error) && latest.error.code === 'network'}
          onRetry={() => void latest.refetch()}
          retrying={latest.isFetching}
        />
      </Screen>
    );
  if (!latest.data || !books) return <PlayerLoading title={words.title} onClose={leave} />;

  const state = placementState(latest.data);
  if (state.status === 'done' && !again)
    return (
      <PlacementResult
        begin={state.begin}
        known={state.known}
        onOpenChapter={onOpenChapter}
        onAgain={() => setAgain(true)}
        onClose={leave}
      />
    );
  return (
    <PlacementIntro
      books={books}
      open={state.status === 'open' ? state : null}
      starting={open.isPending}
      error={open.error ? showError(open.error) : drawn && drawn.total === 0 ? words.nothing : null}
      onBegin={(book) => open.mutate(book, { onSuccess: setDrawn })}
      onClose={leave}
    />
  );
}

const styles = StyleSheet.create({ group: { gap: space(2) } });
