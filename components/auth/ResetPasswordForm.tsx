'use client';

import Link from 'next/link';
import { useFormState } from 'react-dom';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { SubmitButton } from '@/components/auth/SubmitButton';
import { resetPasswordAction, type AuthFormState } from '@/app/(auth)/actions';

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction] = useFormState<AuthFormState, FormData>(
    resetPasswordAction,
    {},
  );

  return (
    <>
      <AuthHeader subtitle="Choose a new password" />

      <form
        action={formAction}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <input type="hidden" name="token" value={token} />
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
            New password
          </label>
          <input id="password" name="password" type="password" autoComplete="new-password" required className="input" />
          {state.errors?.password && <p className="mt-1 text-xs text-red-600">{state.errors.password}</p>}
        </div>

        {state.errors?._form && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {state.errors._form}
          </p>
        )}

        <SubmitButton label="Update password" pendingLabel="Updating…" />

        <p className="text-center text-sm text-slate-500">
          <Link href="/login" className="font-semibold text-primary-600 hover:underline">
            Back to sign in
          </Link>
        </p>
      </form>
    </>
  );
}
