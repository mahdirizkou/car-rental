'use client';

import { useFormState } from 'react-dom';
import { SubmitButton } from '@/components/auth/SubmitButton';
import { inviteTeammateAction, type InviteFormState } from '@/app/dashboard/team/actions';

export function InviteForm() {
  const [state, formAction] = useFormState<InviteFormState, FormData>(
    inviteTeammateAction,
    {},
  );

  return (
    <form action={formAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label htmlFor="invite-email" className="mb-1 block text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          id="invite-email"
          name="email"
          type="email"
          required
          className="input"
          placeholder="teammate@agency.com"
        />
        {state.errors?.email && <p className="mt-1 text-xs text-red-600">{state.errors.email}</p>}
      </div>
      <div>
        <label htmlFor="invite-role" className="mb-1 block text-sm font-medium text-slate-700">
          Role
        </label>
        <select id="invite-role" name="role" className="input" defaultValue="STAFF">
          <option value="STAFF">Staff</option>
          <option value="OWNER">Owner</option>
        </select>
      </div>
      <div className="sm:w-40">
        <SubmitButton label="Send invite" pendingLabel="Sending…" />
      </div>

      {state.message && (
        <p className="w-full rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 sm:w-auto">
          {state.message}
        </p>
      )}
    </form>
  );
}
