// The question bank, builder and packs in the gallery, with mock data and mock actions.
import { UNKNOWN_FIGURE } from '@ig-skool/shared';

import { parseFilters } from '../model/filters';
import { emptyQuestionValues } from '../model/question-form';
import { AssessmentEditorScreen } from './assessment-editor-screen';
import { AssessmentsScreen } from './assessments-screen';
import { lessonAssessmentGallery } from './lesson-gallery';
import { PacksScreen } from './packs-screen';
import { QuestionBankScreen } from './question-bank-screen';
import { QuestionEditorScreen } from './question-editor-screen';
import { PanelShell, allNavItems, mockSignOut, mockUsers, navFor } from '@/features/panel';
import { strings } from '@/strings';
import { Figure } from '@/ui/figure';
import { sampleFigure, sampleFigures } from '@/ui/gallery/figures';
import { MathMarkdown } from '@/ui/math-markdown';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';
import {
  mockDelete,
  mockFindQuestions,
  mockImportPack,
  mockSaveAssessment,
  mockSaveQuestion,
} from '../api/mock-actions';
import {
  mockAssessments,
  mockBankRows,
  mockExamValues,
  mockPooledItems,
  mockMcqValues,
  mockHiddenRule,
  mockNumericValues,
  mockRefusedKey,
  mockPackPictures,
  mockPackPicturesWithProblems,
  mockPackWithPictureProblems,
  mockPackWithProblems,
  mockSections,
  mockValidPack,
} from '../model/gallery-mocks';

export type QuestionsGalleryId =
  | 'questions-bank'
  | 'questions-bank-empty'
  | 'questions-bank-loading'
  | 'question-editor'
  | 'question-editor-errors'
  | 'question-editor-key-rules'
  | 'question-editor-not-saved'
  | 'question-editor-numeric'
  | 'question-editor-figure'
  | 'question-figures'
  | 'assessments'
  | 'assessment-builder'
  | 'packs'
  | 'packs-pictures'
  | 'packs-problems';

const noImage = { url: null, stored: false };
const MOCK_VERSION = '2026-12-07T10:00:00.000000+00:00';

const withFigure = sampleFigure('grid');

/** One worked example of each kind of figure, as a student's question shows it. */
function EveryFigure() {
  return (
    <ul className="grid gap-8 lg:grid-cols-2">
      {sampleFigures.map(({ kind, question }) => (
        <li key={kind} className="flex min-w-0 flex-col gap-4">
          <MathMarkdown source={question.stem_md} className="type-body" />
          {question.figure ? <Figure figure={question.figure} /> : null}
        </li>
      ))}
      <li>
        <Figure figure={UNKNOWN_FIGURE} />
      </li>
    </ul>
  );
}

function Screen({ id }: { id: QuestionsGalleryId }) {
  const filters = parseFilters({});
  switch (id) {
    case 'questions-bank':
      return (
        <QuestionBankScreen
          filters={filters}
          state={{ kind: 'ready', page: { rows: mockBankRows, total: 61 } }}
        />
      );
    case 'questions-bank-empty':
      return (
        <QuestionBankScreen
          filters={parseFilters({ q: 'hexagon' })}
          state={{ kind: 'ready', page: { rows: [], total: 0 } }}
        />
      );
    case 'questions-bank-loading':
      return <QuestionBankScreen filters={filters} state={{ kind: 'loading' }} />;
    case 'question-editor':
      return (
        <QuestionEditorScreen
          id={mockBankRows[2]?.id ?? null}
          version={MOCK_VERSION}
          initial={mockMcqValues}
          image={noImage}
          usedIn={3}
          save={mockSaveQuestion}
          remove={mockDelete}
          initialAnswer="b"
        />
      );
    case 'question-editor-errors':
      return (
        <QuestionEditorScreen
          id={null}
          version={null}
          initial={{ ...emptyQuestionValues('mcq'), marks: '0' }}
          image={noImage}
          usedIn={0}
          save={mockSaveQuestion}
          remove={mockDelete}
          validateOnMount
        />
      );
    case 'question-editor-key-rules':
    case 'question-editor-not-saved':
      return (
        <QuestionEditorScreen
          id={null}
          version={null}
          initial={id === 'question-editor-key-rules' ? mockRefusedKey : mockHiddenRule}
          image={noImage}
          usedIn={0}
          save={mockSaveQuestion}
          remove={mockDelete}
          validateOnMount
        />
      );
    case 'question-editor-numeric':
      return (
        <QuestionEditorScreen
          id={null}
          version={null}
          initial={mockNumericValues}
          image={noImage}
          usedIn={0}
          save={mockSaveQuestion}
          remove={mockDelete}
          initialAnswer="63.62 cm²"
        />
      );
    case 'question-editor-figure':
      return (
        <QuestionEditorScreen
          id={mockBankRows[2]?.id ?? null}
          version={MOCK_VERSION}
          initial={{ ...mockNumericValues, stem_md: withFigure.question.stem_md }}
          image={noImage}
          figures={{
            figure: withFigure.question.figure ?? null,
            solutionFigure: withFigure.solutionFigure,
          }}
          usedIn={1}
          save={mockSaveQuestion}
          remove={mockDelete}
        />
      );
    case 'question-figures':
      return <EveryFigure />;
    case 'assessments':
      return <AssessmentsScreen state={{ kind: 'ready', rows: mockAssessments }} />;
    case 'assessment-builder':
      return (
        <AssessmentEditorScreen
          id={mockAssessments[1]?.id ?? null}
          version={MOCK_VERSION}
          initial={{ ...mockExamValues, items: mockPooledItems }}
          sections={mockSections}
          save={mockSaveAssessment}
          remove={mockDelete}
          find={mockFindQuestions}
          initialResults={mockBankRows.slice(2, 6)}
        />
      );
    case 'packs':
      return (
        <PacksScreen
          sections={mockSections}
          importPack={mockImportPack}
          initialFile={{ name: 'area-of-a-circle.lesson-pack.json', text: mockValidPack }}
          initialPictures={mockPackPictures}
        />
      );
    case 'packs-pictures':
      return (
        <PacksScreen
          sections={mockSections}
          importPack={mockImportPack}
          initialFile={{ name: 'pack.json', text: mockPackWithPictureProblems }}
          initialPictures={mockPackPicturesWithProblems}
        />
      );
    case 'packs-problems':
      return (
        <PacksScreen
          sections={mockSections}
          importPack={mockImportPack}
          initialFile={{ name: 'draft.json', text: mockPackWithProblems }}
        />
      );
  }
}

/** A question bank screen inside the panel shell, with mock data and mock actions. */
function GalleryQuestions({ id }: { id: QuestionsGalleryId }) {
  const items = navFor(allNavItems(strings.panel.nav), (href) => href.startsWith('/admin/'));
  return (
    <PanelShell
      items={items}
      user={mockUsers.admin}
      signOut={mockSignOut}
      activeHref="/admin/questions"
    >
      <Screen id={id} />
    </PanelShell>
  );
}

export const questionsGallery: GalleryEntry[] = [
  galleryEntry('questions-bank', () => <GalleryQuestions id="questions-bank" />),
  galleryEntry('questions-bank-empty', () => <GalleryQuestions id="questions-bank-empty" />),
  galleryEntry('questions-bank-loading', () => <GalleryQuestions id="questions-bank-loading" />),
  galleryEntry('question-editor', () => <GalleryQuestions id="question-editor" />),
  galleryEntry('question-editor-errors', () => <GalleryQuestions id="question-editor-errors" />),
  galleryEntry('question-editor-key-rules', () => (
    <GalleryQuestions id="question-editor-key-rules" />
  )),
  galleryEntry('question-editor-not-saved', () => (
    <GalleryQuestions id="question-editor-not-saved" />
  )),
  galleryEntry('question-editor-numeric', () => <GalleryQuestions id="question-editor-numeric" />),
  galleryEntry('question-editor-figure', () => <GalleryQuestions id="question-editor-figure" />),
  galleryEntry('question-figures', () => <GalleryQuestions id="question-figures" />),
  galleryEntry('assessments', () => <GalleryQuestions id="assessments" />),
  galleryEntry('assessment-builder', () => <GalleryQuestions id="assessment-builder" />),
  galleryEntry('packs', () => <GalleryQuestions id="packs" />),
  galleryEntry('packs-pictures', () => <GalleryQuestions id="packs-pictures" />),
  galleryEntry('packs-problems', () => <GalleryQuestions id="packs-problems" />),
  ...lessonAssessmentGallery,
];
