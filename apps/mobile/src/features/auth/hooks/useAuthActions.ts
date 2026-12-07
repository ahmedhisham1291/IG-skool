// Every auth action as a TanStack mutation. Screens call these; none of them touches Supabase.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import * as auth from '../api/auth';
import { authKeys } from '../api/keys';
import * as mfa from '../api/mfa';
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
  return useMutation({
    mutationFn: (v: { email: string; password: string; captchaToken?: string }) =>
      auth.signInAdult(v.email, v.password, v.captchaToken),
  });
}

export function useSignUp() {
  return useMutation({
    mutationFn: (v: { email: string; password: string; captchaToken?: string }) =>
      auth.signUpParent(v.email, v.password, v.captchaToken),
  });
}

export function useOAuthSignIn() {
  return useMutation({ mutationFn: (provider: OAuthProvider) => signInWithProvider(provider) });
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: (v: { email: string; code: string }) => auth.verifyEmailCode(v.email, v.code),
  });
}

export function useResendEmail() {
  return useMutation({
    mutationFn: (v: { email: string; captchaToken?: string }) =>
      auth.resendEmailCode(v.email, v.captchaToken),
  });
}

export function useSendResetCode() {
  return useMutation({
    mutationFn: (v: { email: string; captchaToken?: string }) =>
      auth.sendResetCode(v.email, v.captchaToken),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (v: { email: string; code: string; password: string }) =>
      auth.resetPassword(v.email, v.code, v.password),
  });
}

/** Refreshes the second step after a factor is added or used, so the redirect follows. */
function useSecondStepDone() {
  const queryClient = useQueryClient();
  const userId = useUserId();
  return () => queryClient.invalidateQueries({ queryKey: authKeys.secondStep(userId) });
}

export function useEnrollWhatsapp() {
  return useMutation({ mutationFn: (phone: string) => mfa.enrollWhatsapp(phone) });
}

export function useResendWhatsapp() {
  return useMutation({ mutationFn: (factorId: string) => mfa.challengeWhatsapp(factorId) });
}

export function useSendSignInCode() {
  return useMutation({ mutationFn: () => mfa.sendSignInCode() });
}

export function useVerifyChallenge() {
  const done = useSecondStepDone();
  return useMutation({
    mutationFn: (v: { pending: mfa.PendingChallenge; code: string }) =>
      mfa.verifyChallenge(v.pending, v.code),
    onSuccess: done,
  });
}

export function useEnrollTotp() {
  return useMutation({ mutationFn: () => mfa.enrollTotp() });
}

export function useVerifyTotp() {
  const done = useSecondStepDone();
  return useMutation({
    mutationFn: (v: { factorId: string; code: string }) => mfa.verifyTotp(v.factorId, v.code),
    onSuccess: done,
  });
}

export function useVerifySignInTotp() {
  const done = useSecondStepDone();
  return useMutation({ mutationFn: (code: string) => mfa.verifySignInTotp(code), onSuccess: done });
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

export function useRemoveFactor() {
  const changed = useMethodsChanged();
  return useMutation({ mutationFn: mfa.removeFactor, onSuccess: changed });
}

export function useReplaceWhatsapp() {
  const changed = useMethodsChanged();
  return useMutation({
    mutationFn: (v: { pending: mfa.PendingChallenge; code: string }) =>
      mfa.replaceWhatsapp(v.pending, v.code),
    onSuccess: changed,
  });
}

/** Adds an authenticator app from the Security screen. */
export function useAddTotp() {
  const changed = useMethodsChanged();
  return useMutation({
    mutationFn: (v: { factorId: string; code: string }) => mfa.verifyTotp(v.factorId, v.code),
    onSuccess: changed,
  });
}

export function useSignOutEverywhere() {
  return useMutation({ mutationFn: () => auth.signOutEverywhere() });
}

export function useSignOut() {
  return useMutation({ mutationFn: () => auth.signOut() });
}
