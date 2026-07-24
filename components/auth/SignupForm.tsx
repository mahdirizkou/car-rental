'use client';

import Link from 'next/link';
import { useFormState } from 'react-dom';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { SubmitButton } from '@/components/auth/SubmitButton';
import { signupAction, type AuthFormState } from '@/app/(auth)/actions';

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="mt-1 text-xs text-red-600">{msg}</p>;
}

export function SignupForm() {
  const [state, formAction] = useFormState<AuthFormState, FormData>(signupAction, {});
  const e = state.errors ?? {};

  return (
    <>
      <AuthHeader subtitle="Start your 14-day free trial" />

      <form
        action={formAction}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <label htmlFor="agencyName" className="mb-1 block text-sm font-medium text-slate-700">
            Agency name
          </label>
          <input id="agencyName" name="agencyName" type="text" required className="input" placeholder="Atlas Car Rental" />
          <FieldError msg={e.agencyName} />
        </div>
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700">
            Your name <span className="text-slate-400">(optional)</span>
          </label>
          <input id="name" name="name" type="text" className="input" autoComplete="name" />
          <FieldError msg={e.name} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input id="email" name="email" type="email" autoComplete="username" required className="input" placeholder="you@agency.com" />
          <FieldError msg={e.email} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
            Password
          </label>
          <input id="password" name="password" type="password" autoComplete="new-password" required className="input" />
          <FieldError msg={e.password} />
        </div>

        {e._form && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
            {e._form}
          </p>
        )}

        <SubmitButton label="Create account" pendingLabel="Creating…" />
      </form>

      <p className="mt-4 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-primary-600 hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
