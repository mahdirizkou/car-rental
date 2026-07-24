import { siteConfig } from '@/data/config';

/** Logo + title + subtitle header shared by the auth pages. */
export function AuthHeader({ subtitle }: { subtitle: string }) {
  return (
    <div className="mb-6 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-2xl text-white">
        🚗
      </div>
      <h1 className="mt-3 text-xl font-bold text-slate-900">{siteConfig.brand}</h1>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
  );
}
