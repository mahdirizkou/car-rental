'use client';

import Link from 'next/link';
import { useFormState } from 'react-dom';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { SubmitButton } from '@/components/auth/SubmitButton';
import { forgotPasswordAction, type AuthFormState } from '@/app/(auth)/actions';

export function ForgotPasswordForm() {
  const [state, formAction] = useFormState<AuthFormState, FormData>(
    forgotPasswordAction,
    {},
  );

  return (
    <>
      <AuthHeader subtitle="Reset your password" />

      {state.message ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-slate-700">{state.message}</p>
          <Link href="/login" className="mt-4 inline-block text-sm font-semibold text-primary-600 hover:underline">
            Back to sign in
          </Link>
        </div>
      ) : (
        <form
          action={formAction}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm text-slate-500">
            Enter your email and we&apos;ll send you a link to reset your password.
          </p>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
              Email
            </label>
            <input id="email" name="email" type="email" autoComplete="username" required className="input" placeholder="you@agency.com" />
            {state.errors?.email && <p className="mt-1 text-xs text-red-600">{state.errors.email}</p>}
          </div>

          <SubmitButton label="Send reset link" pendingLabel="Sending…" />

          <p className="text-center text-sm text-slate-500">
            <Link href="/login" className="font-semibold text-primary-600 hover:underline">
              Back to sign in
            </Link>
          </p>
        </form>
      )}
    </>
  );
}
