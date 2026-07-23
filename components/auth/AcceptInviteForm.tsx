'use client';

import Link from 'next/link';
import { useFormState } from 'react-dom';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { SubmitButton } from '@/components/auth/SubmitButton';
import { acceptInviteAction, type AuthFormState } from '@/app/(auth)/actions';

export function AcceptInviteForm({
  token,
  email,
  agencyName,
}: {
  token: string;
  email: string;
  agencyName: string;
}) {
  const [state, formAction] = useFormState<AuthFormState, FormData>(
    acceptInviteAction,
    {},
  );

  return (
    <>
      <AuthHeader subtitle={`Join ${agencyName}`} />

      <form
        action={formAction}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <input type="hidden" name="token" value={token} />
        <p className="text-sm text-slate-500">
          You&apos;ve been invited as <strong>{email}</strong>. Set a password to
          finish creating your account.
        </p>
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
            Your name <span className="text-slate-400">(optional)</span>
          </label>
          <input id="name" name="name" type="text" autoComplete="name" className="input" />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
            Password
          </label>
          <input id="password" name="password" type="password" autoComplete="new-password" required className="input" />
          {state.errors?.password && <p className="mt-1 text-xs text-red-600">{state.errors.password}</p>}
        </div>

        {state.errors?._form && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {state.errors._form}{' '}
            <Link href="/login" className="font-semibold underline">
              Sign in
            </Link>
          </p>
        )}

        <SubmitButton label="Accept invite" pendingLabel="Joining…" />
      </form>
    </>
  );
}
