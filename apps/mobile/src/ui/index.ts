// The UI kit of docs/DESIGN.md. Screens build from these and the tokens; no one-off styles.
export * from './theme';
export { fontAssets } from './fonts';
export { haptics } from './haptics';
export { useReducedMotion } from './hooks/useReducedMotion';
export { mediaMaxWidth, useMediaMaxWidth } from './hooks/useMediaMaxWidth';
export { Arc, type ArcProps, type ArcTone } from './components/Arc';
export { Badge, type BadgeProps, type BadgeTone } from './components/Badge';
export { Button, type ButtonProps, type ButtonVariant } from './components/Button';
export { Calendar, type CalendarProps } from './components/Calendar';
export { Card, type CardProps } from './components/Card';
export { Checkbox, type CheckboxProps } from './components/Checkbox';
export { CodeInput, cleanCode, type CodeInputProps } from './components/CodeInput';
export { ConstructionLines } from './components/ConstructionLines';
export { Disclosure, type DisclosureProps } from './components/Disclosure';
export { EmptyState, type EmptyStateProps } from './components/EmptyState';
export { ErrorDetails, wordsOf, type ErrorWords } from './components/ErrorDetails';
export { ErrorState, type ErrorStateProps } from './components/ErrorState';
export { Figure, type FigureProps } from './components/Figure';
export { FigurePage } from './components/FigureFullScreen';
export { FigureAside } from './components/FigureParts';
export { HeaderButton, type HeaderButtonProps } from './components/HeaderButton';
export { Hero } from './components/Hero';
export { HighlightCard, type HighlightCardProps } from './components/HighlightCard';
export { Icon } from './components/Icon';
export { Input, type InputProps } from './components/Input';
export { MathView, type MathViewProps } from './components/MathView';
export { Notice, type NoticeTone } from './components/Notice';
export {
  PasswordInput,
  StrengthMeter,
  type PasswordInputProps,
  type StrengthLevel,
} from './components/PasswordInput';
export { RemoteImage, type RemoteImageProps } from './components/RemoteImage';
export { Row, type RowProps } from './components/Row';
export { Screen, type ScreenProps } from './components/Screen';
export { ScrollTarget } from './components/ScrollTarget';
export { Segmented, type SegmentedOption, type SegmentedProps } from './components/Segmented';
export { Sheet, type SheetProps } from './components/Sheet';
export { Skeleton, SkeletonGroup, SkeletonRow, SkeletonText } from './components/Skeleton';
export { StatCell, StatStrip, type StatCellProps } from './components/StatStrip';
export { Switch, type SwitchProps } from './components/Switch';
export { TabIcon, tabBarOptions } from './components/TabIcon';
export { Text, type TextProps } from './components/Text';
export { TourTarget, type TourTargetProps } from './components/TourTarget';
export { ToastHost, toast, useToastStore, type ToastTone } from './components/Toast';
export type { GalleryEntry } from './gallery/types';
export { kitGallery } from './gallery/kit';
export { samplePictureUri } from './gallery/samplePicture.generated';
export { findTourTarget, useTourTargets, type TourTargetId } from './tourTargets';
export {
  Slot,
  clearSlots,
  hasSlot,
  registerSlots,
  slotAction,
  slotShows,
  useSlotHasContent,
  type SlotFill,
  type SlotFills,
  type SlotName,
  type SlotProps,
  type SlotSample,
} from './slots';
