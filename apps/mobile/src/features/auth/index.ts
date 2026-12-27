// The auth feature: sign-in (adults by password and second step, kids by a parent's code),
// sign-up and the session gate.
export { AuthProvider } from './components/AuthProvider';
export {
  AuthGroupLayout,
  RoleGroupGuard,
  SecurityGuard,
  SessionRedirect,
} from './components/Guards';
export { SECURITY_ROUTES } from './model/route';
export { useHandOverToKid, useSignOut } from './hooks/useAuthActions';
export {
  useCurrentName,
  useCurrentUserId,
  useHasSecondStep,
  useWhatsappNamed,
} from './hooks/useCurrentPerson';
// Form plumbing other features reuse, so the password policy has one set of words.
export { useZodForm } from './components/useZodForm';
export { meterLevel } from './model/password';
export { AddAuthenticatorScreen } from './screens/AddAuthenticatorScreen';
export { EmailCodeScreen } from './screens/EmailCodeScreen';
export { ChangeEmailScreen } from './screens/ChangeEmailScreen';
export { ResetPasswordScreen } from './screens/ResetPasswordScreen';
export { SignInScreen } from './screens/SignInScreen';
export { SecurityScreen } from './screens/SecurityScreen';
export {
  SecurityAuthenticatorScreen,
  SecurityWhatsappScreen,
} from './screens/SecurityStepsScreens';
export { SignUpScreen } from './screens/SignUpScreen';
export { TwoStepScreen } from './screens/TwoStepScreen';
export { VerifyWhatsappScreen } from './screens/VerifyWhatsappScreen';
export { WebOnlyScreen } from './screens/WebOnlyScreen';
export { WelcomeScreen } from './screens/WelcomeScreen';
export { authGallery } from './screens/gallery';
export { securityGallery } from './screens/securityGallery';
