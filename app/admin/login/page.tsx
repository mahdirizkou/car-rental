'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { siteConfig } from '@/data/config';
import { loginAction, type LoginState } from './actions';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full">
      {pending ? 'Signing in…' : 'Sign in'}
    </button>
  );
}

/** Admin login — credentials are configured via ADMIN_EMAIL / ADMIN_PASSWORD. */
export default function AdminLoginPage() {
  const [state, formAction] = useFormState<LoginState, FormData>(loginAction, {});

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-600 text-2xl text-white">
            🚗
          </div>
          <h1 className="mt-3 text-xl font-bold text-slate-900">
            {siteConfig.brand} — Admin
          </h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to manage your fleet</p>
        </div>

        <form
          action={formAction}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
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
              placeholder="admin@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="input"
            />
          </div>

          {state.error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {state.error}
            </p>
          )}

          <SubmitButton />
        </form>

        <p className="mt-4 text-center text-xs text-slate-400">
          Credentials are set in your .env file (ADMIN_EMAIL / ADMIN_PASSWORD).
        </p>
      </div>
    </main>
  );
}
