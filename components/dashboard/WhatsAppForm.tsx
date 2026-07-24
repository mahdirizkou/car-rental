'use client';

import { useFormState } from 'react-dom';
import { SubmitButton } from '@/components/auth/SubmitButton';
import {
  saveWhatsAppConfigAction,
  type WhatsAppFormState,
} from '@/app/dashboard/whatsapp/actions';

export function WhatsAppForm({
  phoneNumberId,
  verifyToken,
  hasAccessToken,
  hasAppSecret,
  enabled,
}: {
  phoneNumberId: string;
  verifyToken: string;
  hasAccessToken: boolean;
  hasAppSecret: boolean;
  enabled: boolean;
}) {
  const [state, formAction] = useFormState<WhatsAppFormState, FormData>(
    saveWhatsAppConfigAction,
    {},
  );

  return (
    <form action={formAction} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div>
        <label htmlFor="phoneNumberId" className="mb-1 block text-sm font-medium text-slate-700">
          Phone number ID
        </label>
        <input id="phoneNumberId" name="phoneNumberId" type="text" defaultValue={phoneNumberId} className="input" placeholder="From Meta → WhatsApp → API Setup" />
        {state.errors?.phoneNumberId && <p className="mt-1 text-xs text-red-600">{state.errors.phoneNumberId}</p>}
      </div>

      <div>
        <label htmlFor="verifyToken" className="mb-1 block text-sm font-medium text-slate-700">
          Verify token
        </label>
        <input id="verifyToken" name="verifyToken" type="text" defaultValue={verifyToken} className="input" placeholder="Any string you choose (auto-generated if blank)" />
        <p className="mt-1 text-xs text-slate-400">Enter this exact value as the &quot;Verify token&quot; in Meta&apos;s webhook setup.</p>
      </div>

      <div>
        <label htmlFor="accessToken" className="mb-1 block text-sm font-medium text-slate-700">
          Access token {hasAccessToken && <span className="text-xs font-normal text-emerald-600">• stored</span>}
        </label>
        <input id="accessToken" name="accessToken" type="password" autoComplete="off" className="input" placeholder={hasAccessToken ? '•••••••• (leave blank to keep)' : 'Graph API access token'} />
      </div>

      <div>
        <label htmlFor="appSecret" className="mb-1 block text-sm font-medium text-slate-700">
          App secret {hasAppSecret && <span className="text-xs font-normal text-emerald-600">• stored</span>}
        </label>
        <input id="appSecret" name="appSecret" type="password" autoComplete="off" className="input" placeholder={hasAppSecret ? '•••••••• (leave blank to keep)' : 'App Settings → Basic → App Secret'} />
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
        <input type="checkbox" name="enabled" defaultChecked={enabled} className="h-4 w-4 rounded border-slate-300" />
        Enable the WhatsApp receptionist
      </label>

      {state.errors?._form && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {state.errors._form}
        </p>
      )}
      {state.message && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{state.message}</p>
      )}

      <SubmitButton label="Save settings" pendingLabel="Saving…" />
    </form>
  );
}
