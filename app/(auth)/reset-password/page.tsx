import Link from 'next/link';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';
import { AuthHeader } from '@/components/auth/AuthHeader';

export const metadata = { title: 'Reset password' };

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  const token = searchParams.token;

  if (!token) {
    return (
      <>
        <AuthHeader subtitle="Reset your password" />
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-slate-700">
            This reset link is missing its token. Request a new one.
          </p>
          <Link
            href="/forgot-password"
            className="mt-4 inline-block text-sm font-semibold text-primary-600 hover:underline"
          >
            Request a new link
          </Link>
        </div>
      </>
    );
  }

  return <ResetPasswordForm token={token} />;
}
