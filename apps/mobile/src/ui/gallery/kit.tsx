// Gallery pages of the kit. Text here is sample content for the development gallery only.
import { BookOpen, ChartLine, Inbox, Play, UserRound } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';
import { Arc } from '../components/Arc';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { CodeInput } from '../components/CodeInput';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { Input } from '../components/Input';
import { Notice } from '../components/Notice';
import { PasswordInput } from '../components/PasswordInput';
import { Row } from '../components/Row';
import { Screen } from '../components/Screen';
import { Segmented } from '../components/Segmented';
import { Sheet } from '../components/Sheet';
import { SkeletonGroup, SkeletonRow, SkeletonText, Skeleton } from '../components/Skeleton';
import { Text } from '../components/Text';
import { useToastStore } from '../components/Toast';
import { radius } from '../theme';
import { KitRow, KitSection } from './KitSection';
import { MathPage } from './mathPage';
import { PicturePage } from './picturePage';
import { TabBarPreview } from './TabBarPreview';
import type { GalleryEntry } from './types';

const noop = () => undefined;

function TypePage() {
  return (
    <Screen title="Type">
      <View style={{ gap: 12 }}>
        <Text variant="display">Display 34</Text>
        <Text variant="title">Title 26</Text>
        <Text variant="heading">Heading 20</Text>
        <Text variant="numeral" tabular>
          86%
        </Text>
        <Text variant="button">Button 17</Text>
        <Text variant="bodyLarge">Body large 17. The area of a circle is pi r squared.</Text>
        <Text variant="body">Body 15. Lesson notes keep lines under seventy characters.</Text>
        <Text variant="label">Label 13</Text>
        <Text variant="caption" tone="textMuted">
          Caption 12, muted
        </Text>
        <Text variant="body" tone="link">
          A link in sky deep
        </Text>
      </View>
    </Screen>
  );
}

function ControlsPage() {
  return (
    <Screen title="Controls">
      <KitSection title="Buttons">
        <Button label="Start exam" onPress={noop} icon={Play} />
        <Button label="Save changes" variant="secondary" onPress={noop} />
        <Button label="Sending" onPress={noop} loading />
        <KitRow>
          <Button label="Send a new code" variant="text" onPress={noop} />
          <Button label="Delete" variant="text" destructive onPress={noop} />
        </KitRow>
      </KitSection>
      <KitSection title="Segmented">
        <Segmented
          accessibilityLabel="Lesson part"
          value="notes"
          onChange={noop}
          options={[
            { value: 'notes', label: 'Notes' },
            { value: 'quiz', label: 'Quiz' },
            { value: 'exam', label: 'Exam' },
            { value: 'files', label: 'Files' },
          ]}
        />
      </KitSection>
      <KitSection title="Badges">
        <KitRow>
          <Badge label="Done" tone="success" />
          <Badge label="New" tone="brass" />
          <Badge label="2 attempts left" />
          <Badge label="Late" tone="danger" />
          <Badge label="Quiz" tone="info" />
        </KitRow>
      </KitSection>
      <KitSection title="Tabs">
        <TabBarPreview
          tabs={[
            { icon: BookOpen, label: 'Learn' },
            { icon: ChartLine, label: 'Progress' },
            { icon: Inbox, label: 'Inbox' },
            { icon: UserRound, label: 'Me' },
          ]}
        />
      </KitSection>
    </Screen>
  );
}

function FieldsPage() {
  return (
    <Screen title="Fields">
      <Input label="Email" value="omar@example.com" onChangeText={noop} />
      <Input label="Username" value="" onChangeText={noop} hint="Your parent made it for you." />
      <Input
        label="Email"
        value="omar@"
        onChangeText={noop}
        error="Enter an email address, like name@example.com."
      />
      <PasswordInput
        label="New password"
        value="tall green river boats"
        onChangeText={noop}
        purpose="new"
        strength={3}
      />
      <CodeInput label="Code from WhatsApp" value="4821" onChangeText={noop} />
      <CodeInput
        label="Code from the email"
        value="123"
        onChangeText={noop}
        error="Enter all 6 digits."
      />
      <Notice
        tone="danger"
        message={{ message: 'That code has expired. Send a new one.', code: 'CD-102' }}
      />
    </Screen>
  );
}

function SurfacesPage() {
  return (
    <Screen title="Surfaces">
      <Card variant="ink">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="heading" tone="onInk">
              Area of a circle
            </Text>
            <Text variant="body" tone="onInkMuted">
              Continue at 3:12
            </Text>
          </View>
          <Arc progress={0.42} onInk accessibilityLabel="Lesson progress" />
        </View>
        <Button label="Continue lesson" onInk onPress={noop} />
      </Card>
      <Card>
        <Text variant="heading">Number</Text>
        <Text variant="body" tone="textMuted">
          Fractions, percentages and standard form.
        </Text>
      </Card>
      <View>
        <Row
          title="Number"
          value="7 of 12"
          trailing={<Arc progress={7 / 12} size={32} accessibilityLabel="Number progress" />}
          onPress={noop}
        />
        <Row
          title="Algebra"
          value="2 of 15"
          trailing={<Arc progress={2 / 15} size={32} accessibilityLabel="Algebra progress" />}
          onPress={noop}
        />
        <Row
          title="Geometry"
          subtitle="Starts after Algebra"
          trailing={<Badge label="Locked" />}
          last
        />
      </View>
    </Screen>
  );
}

function ArcPage() {
  return (
    <Screen title="Arc">
      <KitRow>
        <Arc progress={0} accessibilityLabel="Not started" />
        <Arc progress={0.25} accessibilityLabel="Quarter" />
        <Arc progress={0.66} accessibilityLabel="Two thirds" />
        <Arc progress={1} accessibilityLabel="Complete" />
      </KitRow>
      <KitRow>
        <Arc
          progress={0.8}
          tone="sky"
          accessibilityLabel="Time left"
          accessibilityValueText="16 minutes left"
        />
        <Arc
          progress={0.05}
          tone="danger"
          accessibilityLabel="Time left"
          accessibilityValueText="1 minute left"
        />
      </KitRow>
      <Arc progress={0.86} size={160} accessibilityLabel="Exam grade" animate>
        <Text variant="numeral" tabular>
          86%
        </Text>
      </Arc>
    </Screen>
  );
}

function StatesPage() {
  return (
    <Screen title="States">
      <KitSection title="Loading">
        <SkeletonGroup>
          <Skeleton height={140} radius={radius.card} />
          <SkeletonText lines={2} />
          <View>
            <SkeletonRow />
            <SkeletonRow last />
          </View>
        </SkeletonGroup>
      </KitSection>
      <EmptyState
        icon={Inbox}
        title="Nothing new"
        body="Your messages appear here."
        actionLabel="Open lessons"
        onAction={noop}
      />
      <ErrorState onRetry={noop} />
      <ErrorState offline onRetry={noop} />
    </Screen>
  );
}

function SheetPage() {
  return (
    <Screen title="Sheet">
      <Sheet
        visible
        onClose={noop}
        title="Delete Omar's account?"
        description="His lessons, grades and sign-in are removed. This cannot be undone."
      >
        <View style={{ gap: 12 }}>
          <Button label="Delete account" destructive onPress={noop} />
          <Button label="Keep account" variant="secondary" onPress={noop} />
        </View>
      </Sheet>
    </Screen>
  );
}

function ToastPage() {
  const show = useToastStore((s) => s.show);
  useEffect(() => show('Code sent', 'success'), [show]);
  return (
    <Screen title="Toast">
      <Button label="Show toast" variant="secondary" onPress={() => show('Saved', 'info')} />
      <Button
        label="Show error toast"
        variant="secondary"
        onPress={() => show('That did not save. Try again.', 'danger')}
      />
    </Screen>
  );
}

export const kitGallery: GalleryEntry[] = [
  { id: 'kit-type', title: 'Type', group: 'Kit', render: () => <TypePage /> },
  { id: 'kit-controls', title: 'Controls', group: 'Kit', render: () => <ControlsPage /> },
  { id: 'kit-fields', title: 'Fields', group: 'Kit', render: () => <FieldsPage /> },
  { id: 'kit-surfaces', title: 'Surfaces and rows', group: 'Kit', render: () => <SurfacesPage /> },
  { id: 'kit-arc', title: 'Arc', group: 'Kit', render: () => <ArcPage /> },
  { id: 'kit-math', title: 'Maths', group: 'Kit', render: () => <MathPage /> },
  { id: 'kit-pictures', title: 'Pictures', group: 'Kit', render: () => <PicturePage /> },
  { id: 'kit-states', title: 'Loading, empty, error', group: 'Kit', render: () => <StatesPage /> },
  { id: 'kit-sheet', title: 'Sheet', group: 'Kit', render: () => <SheetPage /> },
  { id: 'kit-toast', title: 'Toast', group: 'Kit', render: () => <ToastPage /> },
];
