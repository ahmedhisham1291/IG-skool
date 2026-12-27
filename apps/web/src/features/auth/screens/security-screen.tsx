'use client';

// The Security page of the panel (W24): password, second steps, sessions. Every action is a
// server action passed in, so the gallery can show each state with mock actions.

import type { PasswordContext } from '@ig-skool/shared';
import { KeyRound, LogOut, MessageCircle, Smartphone } from 'lucide-react';
import * as React from 'react';

import { strings } from '@/strings';
import { Button } from '@/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/ui/dialog';
import { PageHeader } from '@/ui/page-header';
import { ChangePasswordForm, type ChangePasswordAction } from '../components/change-password-form';
import { FailureNotice } from '../components/failure-notice';
import { SetupFlow, type SetupActions } from '../components/setup-flow';
import type { Method } from '../model/factors';
import { failureOfThrow, type AuthResult, type ShownFailure } from '../model/failures';
import { canRemove, hasMethod, type SecurityState } from '../model/security';

export interface SecurityActions {
  changePassword: ChangePasswordAction;
  /** Add an authenticator app: start and finish. */
  authenticator: SetupActions;
  /** Change the WhatsApp number: start (send to the new number) and finish. */
  number: SetupActions;
  removeMethod: (input: { kind: Method['kind'] }) => Promise<AuthResult>;
  signOutEverywhere: () => Promise<void>;
}

type Open = null | 'authenticator' | 'number' | { remove: Method } | 'everywhere';

interface SecurityScreenProps {
  state: SecurityState;
  passwordContext: PasswordContext;
  actions: SecurityActions;
  /** Turnstile site key for WhatsApp sends; null while Turnstile is off. */
  siteKey?: string | null;
  /** For the gallery: open a dialog at once. */
  initialOpen?: Open;
  initialFailure?: ShownFailure;
}

function Section({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 border-t border-line py-8 lg:grid-cols-[240px_1fr] lg:gap-12">
      <div className="flex flex-col gap-1">
        <h2 className="text-ink type-heading">{title}</h2>
        <p className="text-text-muted type-body">{body}</p>
      </div>
      <div className="max-w-[640px]">{children}</div>
    </section>
  );
}

function MethodRow({
  method,
  removable,
  onChange,
  onRemove,
}: {
  method: Method;
  removable: boolean;
  onChange?: () => void;
  onRemove: () => void;
}) {
  const t = strings.security.methods;
  const Icon = method.kind === 'totp' ? Smartphone : MessageCircle;
  const title = method.kind === 'totp' ? t.totp : t.whatsapp(method.maskedPhone ?? '');
  return (
    <li className="flex min-h-16 items-center gap-4 border-b border-line py-3 last:border-b-0">
      <Icon className="size-6 text-text-muted" strokeWidth={1.5} aria-hidden />
      <span className="flex-1 text-ink type-body">{title}</span>
      {onChange ? (
        <Button variant="tertiary" onClick={onChange} aria-label={t.changeLabel}>
          {t.change}
        </Button>
      ) : null}
      {removable ? (
        <Button variant="tertiary" onClick={onRemove} aria-label={`${t.remove}: ${title}`}>
          {t.remove}
        </Button>
      ) : null}
    </li>
  );
}

function SecurityScreen({
  state,
  passwordContext,
  actions,
  siteKey = null,
  initialOpen = null,
  initialFailure,
}: SecurityScreenProps) {
  const t = strings.security;
  const [open, setOpen] = React.useState<Open>(initialOpen);
  const [failure, setFailure] = React.useState<ShownFailure>(initialFailure ?? null);
  const [pending, startTransition] = React.useTransition();
  const close = () => {
    setOpen(null);
    setFailure(null);
  };
  const { methods } = state;
  const removing = open && typeof open === 'object' ? open.remove : null;

  function remove(method: Method) {
    startTransition(async () => {
      try {
        const result = await actions.removeMethod({ kind: method.kind });
        if (result.ok) close();
        else setFailure(result);
      } catch (error) {
        setFailure(failureOfThrow(error));
      }
    });
  }

  return (
    <>
      <PageHeader eyebrow={t.crumb} title={t.title} description={t.description} />
      <Section title={t.password.title} body={t.password.body}>
        <ChangePasswordForm action={actions.changePassword} context={passwordContext} />
      </Section>
      <Section title={t.methods.title} body={t.methods.body}>
        <ul aria-label={t.methods.title}>
          {methods.map((method) => (
            <MethodRow
              key={method.kind}
              method={method}
              removable={canRemove(methods, method.kind)}
              onChange={
                method.kind === 'whatsapp' && state.whatsappOn ? () => setOpen('number') : undefined
              }
              onRemove={() => setOpen({ remove: method })}
            />
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-3">
          {hasMethod(methods, 'totp') || !state.totpOn ? null : (
            <Button variant="secondary" onClick={() => setOpen('authenticator')}>
              <KeyRound strokeWidth={1.5} aria-hidden />
              {t.methods.addTotp}
            </Button>
          )}
          {state.whatsappOn && !hasMethod(methods, 'whatsapp') ? (
            <Button variant="secondary" onClick={() => setOpen('number')}>
              <MessageCircle strokeWidth={1.5} aria-hidden />
              {t.methods.addWhatsapp}
            </Button>
          ) : null}
        </div>
      </Section>
      <Section title={t.sessions.title} body={t.sessions.body}>
        <Button variant="secondary" onClick={() => setOpen('everywhere')}>
          <LogOut strokeWidth={1.5} aria-hidden />
          {t.sessions.everywhere}
        </Button>
      </Section>

      <Dialog
        open={open === 'authenticator' || open === 'number'}
        onOpenChange={(o) => !o && close()}
      >
        <DialogContent>
          <DialogTitle className="sr-only">
            {open === 'number' ? t.methods.addWhatsapp : t.methods.addTotp}
          </DialogTitle>
          <SetupFlow
            key={String(open)}
            actions={open === 'number' ? actions.number : actions.authenticator}
            whatsappOn={false}
            siteKey={siteKey}
            submitLabel={t.methods.save}
            onDone={close}
            initial={{ step: open === 'number' ? 'phone' : 'totp' }}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={removing !== null} onOpenChange={(o) => !o && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {removing?.kind === 'totp'
                ? t.methods.removeTotpTitle
                : t.methods.removeWhatsappTitle}
            </DialogTitle>
            <DialogDescription>{t.methods.removeBody}</DialogDescription>
          </DialogHeader>
          <FailureNotice failure={failure} />
          <DialogFooter>
            <Button variant="secondary" onClick={close}>
              {t.cancel}
            </Button>
            <Button variant="danger" loading={pending} onClick={() => removing && remove(removing)}>
              {t.methods.remove}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={open === 'everywhere'} onOpenChange={(o) => !o && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.sessions.confirmTitle}</DialogTitle>
            <DialogDescription>{t.sessions.confirmBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={close}>
              {t.cancel}
            </Button>
            <Button
              variant="danger"
              loading={pending}
              onClick={() => startTransition(() => actions.signOutEverywhere())}
            >
              {t.sessions.everywhere}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { SecurityScreen };
