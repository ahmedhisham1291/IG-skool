// The privacy policy and terms live on the web panel (`/privacy`, `/terms`). Sign-up and the
// parent's Settings link to them; while EXPO_PUBLIC_WEB_URL is not set the links are hidden.
import * as WebBrowser from 'expo-web-browser';
import { env } from './env';

export const LEGAL_PAGES = ['privacy', 'terms'] as const;
export type LegalPage = (typeof LEGAL_PAGES)[number];

/** The page's address, or null while the web panel address is not set. */
export function legalUrl(webUrl: string | null, page: LegalPage): string | null {
  if (!webUrl) return null;
  return `${webUrl.replace(/\/+$/, '')}/${page}`;
}

/** The pages that can be linked in this build. */
export function legalPages(webUrl: string | null = env.webUrl): readonly LegalPage[] {
  return LEGAL_PAGES.filter((page) => legalUrl(webUrl, page) !== null);
}

/** Opens a page in the in-app browser. */
export function openLegalPage(page: LegalPage): void {
  const url = legalUrl(env.webUrl, page);
  if (url) void WebBrowser.openBrowserAsync(url);
}
