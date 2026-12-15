import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Thai } from 'next/font/google';
import type { ReactNode } from 'react';
import { DemoFrame } from '@/components/layout/DemoFrame';
import { THEME_INIT_SCRIPT } from '@/lib/theme';
import './globals.css';

const plex = IBM_Plex_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'WANGJAI วางใจ — Web Demo',
  description:
    'Interactive web demo of WANGJAI (วางใจ), a Thai digital life and legacy app. All data is fictional; DOPA, face check, OTP, SMS/Push and death-certificate review are simulated.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="th" className={plex.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <DemoFrame>{children}</DemoFrame>
      </body>
    </html>
  );
}
