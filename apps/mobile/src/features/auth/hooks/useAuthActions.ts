// Every auth action as a TanStack mutation. Screens call these; none of them touches Supabase.
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as auth from '../api/auth';
import { authKeys } from '../api/keys';
import * as mfa from '../api/mfa';
import { signInWithProvider, type OAuthProvider } from '../api/oauth';
import { registerSession, type RegisterOptions } from '../api/registerSession';
import { useSessionStore } from './sessionStore';

function useUserId(): string {
  return useSessionStore((s) => s.session?.userId ?? '');
}

export function useKidSignIn() {
  return useMutation({
    mutationFn: (v: { username: string; password: string }) =>
      auth.signInKid(v.username, v.password),
  });
}

export function useAdultSignIn() {
  return useMutation({
    mutationFn: (v: { email: string; password: string }) => auth.signInAdult(v.email, v.password),
  });
}

export function useSignUp() {
  return useMutation({
    mutationFn: (v: { email: string; password: string }) => auth.signUpParent(v.email, v.password),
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
  return useMutation({ mutationFn: (email: string) => auth.resendEmailCode(email) });
}

export function useSendResetCode() {
  return useMutation({ mutationFn: (email: string) => auth.sendResetCode(email) });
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

export function useRegisterDevice() {
  const queryClient = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: (options: RegisterOptions) => registerSession(options),
    onSuccess: (device) => queryClient.setQueryData(authKeys.device(userId), device),
  });
}

export function useSignOut() {
  return useMutation({ mutationFn: () => auth.signOut() });
}
