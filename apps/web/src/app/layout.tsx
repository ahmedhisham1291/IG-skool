import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import '@fontsource-variable/inter';
import '@fontsource-variable/inter/wght-italic.css';
import '@fontsource-variable/jost';

import { strings } from '@/strings';
import { StyleNonce } from '@/ui/style-nonce';
import { ToastProvider } from '@/ui/toast';
import './globals.css';

export const metadata: Metadata = {
  title: { default: strings.meta.title, template: `%s · ${strings.meta.title}` },
  description: strings.meta.description,
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  themeColor: '#0F2542',
};

// Every page is rendered per request: the Content-Security-Policy nonce is new each time and
// Next.js can only put it on scripts it renders for that request.
export const instant = false;

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  // Reading the request makes every page render per request; the proxy put the nonce here.
  const nonce = (await headers()).get('x-nonce') ?? '';
  return (
    <html lang="en">
      <body>
        <StyleNonce nonce={nonce} />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
