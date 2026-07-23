'use client';

import Link from 'next/link';
import { useFormState } from 'react-dom';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { SubmitButton } from '@/components/auth/SubmitButton';
import { loginAction, type AuthFormState } from '@/app/(auth)/actions';

export function LoginForm({ justReset = false }: { justReset?: boolean }) {
  const [state, formAction] = useFormState<AuthFormState, FormData>(loginAction, {});

  return (
    <>
      <AuthHeader subtitle="Sign in to your agency dashboard" />

      <form
        action={formAction}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {justReset && (
          <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
            Password updated — sign in with your new password.
          </p>
        )}

        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            className="input"
            placeholder="you@agency.com"
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <Link href="/forgot-password" className="text-xs text-primary-600 hover:underline">
              Forgot?
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="input"
          />
        </div>

        {state.errors?._form && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {state.errors._form}
          </p>
        )}

        <SubmitButton label="Sign in" pendingLabel="Signing in…" />
      </form>

      <p className="mt-4 text-center text-sm text-slate-500">
        New here?{' '}
        <Link href="/signup" className="font-semibold text-primary-600 hover:underline">
          Create an agency account
        </Link>
      </p>
    </>
  );
}
