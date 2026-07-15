import Link from 'next/link';
import { defaultLocale } from '@/i18n/config';

/**
 * Root-level 404 fallback. This handles the rare case of a request that never
 * received a locale prefix from the middleware. Because it renders OUTSIDE the
 * [locale] layout, it must provide its own <html>/<body>. It simply points the
 * visitor to the default-language home page.
 */
export default function RootNotFound() {
  return (
    <html lang={defaultLocale}>
      <body
        style={{
          fontFamily: 'system-ui, sans-serif',
          display: 'flex',
          minHeight: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
          margin: 0,
          background: '#fff',
          color: '#0f172a',
        }}
      >
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <p style={{ fontSize: '3rem', fontWeight: 800, color: '#2563eb', margin: 0 }}>404</p>
          <h1 style={{ fontSize: '1.5rem', marginTop: '0.5rem' }}>Page not found</h1>
          <p style={{ color: '#64748b', marginTop: '0.5rem' }}>
            The page you’re looking for doesn’t exist.
          </p>
          <p style={{ marginTop: '1.5rem' }}>
            <Link href={`/${defaultLocale}`} style={{ color: '#2563eb', fontWeight: 600 }}>
              Go to homepage →
            </Link>
          </p>
        </div>
      </body>
    </html>
  );
}
