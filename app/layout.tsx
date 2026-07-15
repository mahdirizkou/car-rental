/**
 * Pass-through root layout.
 *
 * The real <html>/<body> (with the correct `lang` and `dir` per language) live
 * in app/[locale]/layout.tsx, because those attributes depend on the locale in
 * the URL. Next.js requires an app/layout.tsx to exist, so this simply forwards
 * its children. The only page that renders outside the [locale] layout is the
 * root not-found fallback, which supplies its own <html>/<body>.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
