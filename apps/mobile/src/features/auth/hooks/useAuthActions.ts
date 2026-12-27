// Every auth action as a TanStack mutation. Screens call these; none of them touches Supabase.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import type { Identifier } from '@ig-skool/shared';
import * as auth from '../api/auth';
import { authKeys } from '../api/keys';
import * as mfa from '../api/mfa';
import * as recovery from '../api/recovery';
import { signInWithProvider, type OAuthProvider } from '../api/oauth';
import { signInWithKidCode } from '../api/kidSignIn';
import { ROUTES } from '../model/route';
import { useAuthFlowStore, useSessionStore } from './sessionStore';

function useUserId(): string {
  return useSessionStore((s) => s.session?.userId ?? '');
}

export function useKidSignIn() {
  const setNotice = useAuthFlowStore((s) => s.setNotice);
  return useMutation({
    mutationFn: (v: { code: string; captchaToken?: string }) =>
      signInWithKidCode(v.code, v.captchaToken),
    onMutate: () => setNotice(null),
  });
}

/**
 * The parent's "Use on this phone": signs the parent out of this phone and hands the code to
 * the student sign-in, which signs the child in with it (after its Turnstile check).
 */
export function useHandOverToKid() {
  const router = useRouter();
  const setHandoverCode = useAuthFlowStore((s) => s.setHandoverCode);
  return useMutation({
    mutationFn: async (code: string) => {
      setHandoverCode(code);
      await auth.signOut();
    },
    onError: () => setHandoverCode(null),
    onSuccess: () => router.replace(ROUTES.signIn),
  });
}

export function useAdultSignIn() {
  const setNotice = useAuthFlowStore((s) => s.setNotice);
  return useMutation({
    onMutate: () => setNotice(null),
    mutationFn: (v: { identifier: Identifier; password: string; captchaToken?: string }) =>
      v.identifier.kind === 'phone'
        ? recovery.signInByPhone(v.identifier.phone, v.password, v.captchaToken)
        : auth.signInAdult(v.identifier.email, v.password, v.captchaToken),
  });
}

export function useSignUp() {
  return useMutation({
    mutationFn: (v: { email: string; captchaToken?: string }) =>
      auth.sendEmailCode('sign_up', v.email, v.captchaToken),
  });
}

export function useOAuthSignIn() {
  return useMutation({ mutationFn: (provider: OAuthProvider) => signInWithProvider(provider) });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (v: { email: string; password: string; code: string; captchaToken?: string }) =>
      auth.confirmSignUp(v.email, v.code, v.password, v.captchaToken),
  });
}

export function useResendEmail() {
  return useMutation({
    mutationFn: (v: { email: string; captchaToken?: string }) =>
      auth.sendEmailCode('sign_up', v.email, v.captchaToken),
  });
}

export function useSendResetCode() {
  return useMutation({
    mutationFn: (v: { to: Identifier; captchaToken?: string }) =>
      v.to.kind === 'phone'
        ? recovery.sendWhatsappReset(v.to.phone, v.captchaToken)
        : auth.sendEmailCode('reset', v.to.email, v.captchaToken),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (v: { to: Identifier; code: string; password: string; captchaToken?: string }) =>
      v.to.kind === 'phone'
        ? recovery.resetByWhatsapp(v.to.phone, v.code, v.password)
        : auth.resetPassword(v.to.email, v.code, v.password, v.captchaToken),
  });
}

/** Whether signed-out screens name WhatsApp: false until the server says so (docs/adr/0131). */
export function useWhatsappSignIn(): boolean {
  const offered = useQuery({
    queryKey: authKeys.whatsappOffered,
    queryFn: recovery.fetchWhatsappOffered,
    staleTime: 10 * 60_000,
    retry: false,
  });
  return offered.data === true;
}

export function useStartEmailChange() {
  return useMutation({ mutationFn: (email: string) => recovery.startEmailChange(email) });
}

export function useConfirmEmailChange() {
  return useMutation({ mutationFn: (code: string) => recovery.confirmEmailChange(code) });
}

/** Refreshes the second step after a method is added or used, so the redirect follows. */
function useSecondStepDone() {
  const queryClient = useQueryClient();
  const userId = useUserId();
  return () => queryClient.invalidateQueries({ queryKey: authKeys.secondStep(userId) });
}

/** Sends a code to a new number (set up or change); answers the number masked. */
export function useStartWhatsapp() {
  return useMutation({
    mutationFn: (v: { phone: string; captchaToken?: string }) =>
      mfa.startWhatsapp(v.phone, v.captchaToken),
  });
}

/** Proves the number at first set-up: the session becomes strong. */
export function useConfirmWhatsapp() {
  const done = useSecondStepDone();
  return useMutation({ mutationFn: (code: string) => mfa.confirmWhatsapp(code), onSuccess: done });
}

export function useSendSignInCode() {
  return useMutation({ mutationFn: (captchaToken?: string) => mfa.sendSignInCode(captchaToken) });
}

export function useVerifyStep() {
  const done = useSecondStepDone();
  return useMutation({
    mutationFn: (v: { method: 'whatsapp' | 'totp'; code: string }) =>
      mfa.verifyStep(v.method, v.code),
    onSuccess: done,
  });
}

export function useStartTotp() {
  return useMutation({ mutationFn: () => mfa.startTotp() });
}

/** Proves the authenticator app at first set-up: the session becomes strong. */
export function useConfirmTotp() {
  const done = useSecondStepDone();
  return useMutation({ mutationFn: (code: string) => mfa.confirmTotp(code), onSuccess: done });
}

/** Refreshes the second steps after a change on the Security screen. */
function useMethodsChanged() {
  const queryClient = useQueryClient();
  const userId = useUserId();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: authKeys.methods(userId) }),
      queryClient.invalidateQueries({ queryKey: authKeys.secondStep(userId) }),
    ]);
}

export function useMethods() {
  const userId = useUserId();
  return useQuery({ queryKey: authKeys.methods(userId), queryFn: mfa.listMethods });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (v: { current: string; password: string }) =>
      auth.changePassword(v.current, v.password),
  });
}

export function useRemoveMethod() {
  const changed = useMethodsChanged();
  return useMutation({ mutationFn: mfa.removeMethod, onSuccess: changed });
}

/** Proves a new number from the Security screen: it replaces the old one on the server. */
export function useReplaceWhatsapp() {
  const changed = useMethodsChanged();
  return useMutation({
    mutationFn: (code: string) => mfa.confirmWhatsapp(code),
    onSuccess: changed,
  });
}

/** Adds or replaces the authenticator app from the Security screen. */
export function useAddTotp() {
  const changed = useMethodsChanged();
  return useMutation({ mutationFn: (code: string) => mfa.confirmTotp(code), onSuccess: changed });
}

export function useSignOutEverywhere() {
  return useMutation({ mutationFn: () => auth.signOutEverywhere() });
}

export function useSignOut() {
  return useMutation({ mutationFn: () => auth.signOut() });
}
