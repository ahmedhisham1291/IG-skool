import {
  IdleWarning,
  SetPasswordScreen,
  SetupScreen,
  SignInScreen,
  VerifyScreen,
  type Method,
} from '@/features/auth';
import {
  mockSendCode,
  mockSetPassword,
  mockSignIn,
  mockSignOut,
  mockStartPhone,
  mockStartTotp,
  mockVerify,
} from '../api/mock-actions';
import { mockPhoneEnrolment, mockTotpEnrolment, mockUsers } from '../model/mock-data';
import type { GalleryScreenId } from '../model/screens';
import { GalleryClasses } from './gallery-classes';
import { GalleryAdmin } from './gallery-admin';
import { GalleryContent } from './gallery-content';
import { GalleryPanel } from './gallery-panel';
import { GalleryQuestions } from './gallery-questions';
import { GalleryVideo } from './gallery-video';
import { GallerySecurity } from './gallery-security';

const totp: Method = { kind: 'totp' };
const whatsapp: Method = {
  kind: 'whatsapp',
  maskedPhone: mockPhoneEnrolment.maskedPhone,
};
const setupActions = { startTotp: mockStartTotp, startPhone: mockStartPhone, finish: mockVerify };

/** One screen in one state, with mock data and mock actions. */
function GalleryScreen({ id }: { id: GalleryScreenId }) {
  switch (id) {
    case 'sign-in':
      return <SignInScreen action={mockSignIn} configured />;
    case 'sign-in-failed':
      return <SignInScreen action={mockSignIn} configured initialFailure="invalid_credentials" />;
    case 'sign-in-idle':
      return <SignInScreen action={mockSignIn} configured reason="idle" />;
    case 'verify-totp':
      return (
        <VerifyScreen
          methods={[totp, whatsapp]}
          sendCode={mockSendCode}
          verifyCode={mockVerify}
          signOut={mockSignOut}
        />
      );
    case 'verify-whatsapp':
      return (
        <VerifyScreen
          methods={[whatsapp, totp]}
          sendCode={mockSendCode}
          verifyCode={mockVerify}
          signOut={mockSignOut}
          autoSend={false}
        />
      );
    case 'verify-wrong':
      return (
        <VerifyScreen
          methods={[totp]}
          sendCode={mockSendCode}
          verifyCode={mockVerify}
          signOut={mockSignOut}
          initialFailure="code_wrong"
        />
      );
    case 'verify-locked':
      return (
        <VerifyScreen
          methods={[totp, whatsapp]}
          sendCode={mockSendCode}
          verifyCode={mockVerify}
          signOut={mockSignOut}
          initialFailure="code_locked"
        />
      );
    case 'setup-choose':
      return <SetupScreen actions={setupActions} whatsappOn signOut={mockSignOut} />;
    case 'setup-totp':
      return (
        <SetupScreen
          actions={setupActions}
          whatsappOn
          signOut={mockSignOut}
          initial={{ step: 'totp', totp: mockTotpEnrolment }}
        />
      );
    case 'setup-phone':
      return (
        <SetupScreen
          actions={setupActions}
          whatsappOn
          signOut={mockSignOut}
          initial={{ step: 'phone' }}
        />
      );
    case 'setup-phone-code':
      return (
        <SetupScreen
          actions={setupActions}
          whatsappOn
          signOut={mockSignOut}
          initial={{ step: 'phone-code', phone: mockPhoneEnrolment }}
        />
      );
    case 'set-password':
      return (
        <SetPasswordScreen
          action={mockSetPassword}
          email={mockUsers.teacher.email}
          context={{ email: mockUsers.teacher.email, firstName: 'Karim' }}
          initialPassword="long walk by the nile"
        />
      );
    case 'panel-admin':
      return <GalleryPanel state="admin" />;
    case 'panel-teacher':
      return <GalleryPanel state="teacher" />;
    case 'panel-table':
      return <GalleryPanel state="table" />;
    case 'panel-loading':
      return <GalleryPanel state="loading" />;
    case 'panel-error':
      return <GalleryPanel state="error" />;
    case 'questions-bank':
    case 'questions-bank-empty':
    case 'questions-bank-loading':
    case 'question-editor':
    case 'question-editor-errors':
    case 'question-editor-numeric':
    case 'assessments':
    case 'assessment-builder':
    case 'packs':
    case 'packs-problems':
      return <GalleryQuestions id={id} />;
    case 'idle-warning':
      return (
        <>
          <GalleryPanel state="table" />
          <IdleWarning open remainingMs={84_000} warningMs={120_000} />
        </>
      );
    case 'classes-admin':
    case 'class-admin':
    case 'classes-teacher':
    case 'classes-teacher-empty':
    case 'class-progress':
    case 'class-progress-empty':
    case 'class-loading':
    case 'class-not-found':
    case 'kid-detail':
    case 'attempt-review':
    case 'attachments':
    case 'attachments-empty':
    case 'attachment-add':
      return <GalleryClasses id={id} />;
    case 'security':
      return <GallerySecurity state="both" />;
    case 'security-one':
      return <GallerySecurity state="one" />;
    case 'security-remove':
      return <GallerySecurity state="remove" />;
    case 'content-subjects':
      return <GalleryContent state="subjects" />;
    case 'content-empty':
      return <GalleryContent state="empty" />;
    case 'content-loading':
      return <GalleryContent state="loading" />;
    case 'content-subject':
      return <GalleryContent state="subject" />;
    case 'content-lesson':
      return <GalleryContent state="lesson" />;
    case 'content-preview':
      return <GalleryContent state="preview" />;
    case 'people':
    case 'people-empty':
    case 'people-loading':
    case 'person-kid':
    case 'person-teacher':
    case 'reports-usage':
    case 'reports-audit':
    case 'settings':
    case 'attachments-admin':
    case 'attachments-admin-empty':
      return <GalleryAdmin state={id} />;
    case 'video-none':
      return <GalleryVideo state="none" />;
    case 'video-uploading':
      return <GalleryVideo state="uploading" />;
    case 'video-ready':
      return <GalleryVideo state="ready" />;
    case 'video-not-configured':
      return <GalleryVideo state="not-configured" />;
  }
}

export { GalleryScreen };
