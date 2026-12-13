// The pictures of an attempt's questions. Links come with start-attempt or the review and last
// 10 minutes; while a player or a review is open they are renewed through image-url. Question
// bodies read them from this context; without a provider (the gallery) they use the link given.
import { createContext, useContext, type ReactNode } from 'react';
import { useImageLinks, type ImageLinks } from '@/features/images';
import type { AttemptQuestion } from '../model/types';

type Pictured = Pick<
  AttemptQuestion,
  'question_id' | 'image_path' | 'image_url' | 'image_expires_at'
>;

const QuestionImages = createContext<ImageLinks | null>(null);

export function QuestionImagesProvider({
  attemptId,
  questions,
  children,
}: {
  attemptId: string;
  questions: Pictured[];
  children: ReactNode;
}) {
  const pictured = questions.filter((q) => q.image_path !== null);
  const expires = pictured.find((q) => q.image_expires_at)?.image_expires_at ?? null;
  const links = useImageLinks(
    pictured.length > 0 ? { kind: 'attempt', attempt_id: attemptId } : null,
    expires
      ? {
          expires_at: expires,
          images: pictured.flatMap((q) =>
            q.image_url ? [{ ref: q.question_id, url: q.image_url }] : [],
          ),
        }
      : undefined,
  );
  return <QuestionImages.Provider value={links}>{children}</QuestionImages.Provider>;
}

export interface QuestionPicture {
  uri: string | null;
  failed: boolean;
  onRefresh: () => void;
}

const noop = () => undefined;

/** The picture of a question, or null when it has none. */
export function useQuestionPicture(question: Pictured): QuestionPicture | null {
  const links = useContext(QuestionImages);
  if (!question.image_path) return null;
  if (!links) return { uri: question.image_url, failed: false, onRefresh: noop };
  return {
    uri: links.url(question.question_id),
    failed: links.failed && !links.loading,
    onRefresh: links.refresh,
  };
}
