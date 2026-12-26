import { strings } from '@/strings';
import { AuthFrame, AuthHeading } from '../components/auth-frame';
import { ConfirmLinkForm, type ConfirmLinkAction } from '../components/confirm-link-form';
import type { EmailLink } from '../model/email-link';

// The page an invite (or reset) link opens. It spends nothing by itself: mail scanners fetch
// every link, so the token is used only when the person presses the button (review E-2).

interface ConfirmLinkScreenProps {
  link: EmailLink;
  action: ConfirmLinkAction;
}

function ConfirmLinkScreen({ link, action }: ConfirmLinkScreenProps) {
  const t = strings.auth.confirm;
  return (
    <AuthFrame>
      <AuthHeading
        title={link.forParent ? t.parentTitle : t.title}
        body={link.forParent ? t.parentBody : t.body}
      />
      <ConfirmLinkForm link={link} action={action} />
      <p className="mt-6 text-text-muted type-body">{t.note}</p>
    </AuthFrame>
  );
}

export { ConfirmLinkScreen };
