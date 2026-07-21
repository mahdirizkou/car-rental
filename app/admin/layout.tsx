import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import '../globals.css';
import { siteConfig } from '@/data/config';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

/**
 * Admin root layout. Admin routes live OUTSIDE the [locale] segment (no /en
 * prefix, always LTR English), so this layout supplies its own <html>/<body>
 * — the top-level app/layout.tsx is a pass-through.
 */
export const metadata: Metadata = {
  title: {
    default: `Admin — ${siteConfig.brand}`,
    template: `%s · Admin — ${siteConfig.brand}`,
  },
  // Never index the admin area.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr" className={inter.variable}>
      <body className="min-h-screen bg-slate-100 font-sans text-slate-800 antialiased">
        {children}
      </body>
    </html>
  );
}
