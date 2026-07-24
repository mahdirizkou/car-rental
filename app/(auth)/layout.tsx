import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import '../globals.css';
import { siteConfig } from '@/data/config';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

/**
 * Layout for the auth pages (login, signup, password reset, invite). These live
 * OUTSIDE the [locale] segment (no /en prefix, always LTR English), so this
 * layout supplies its own <html>/<body> — the top-level app/layout.tsx is a
 * pass-through.
 */
export const metadata: Metadata = {
  title: {
    default: `Sign in — ${siteConfig.brand}`,
    template: `%s · ${siteConfig.brand}`,
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={inter.variable}>
      <body className="min-h-screen bg-slate-100 font-sans text-slate-800 antialiased">
        <main className="flex min-h-screen items-center justify-center p-4">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </body>
    </html>
  );
}
