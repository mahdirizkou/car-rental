import Link from 'next/link';
import { requireOwner } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getEntitlements } from '@/lib/entitlements';
import { canEncryptSecrets } from '@/lib/crypto';
import { appUrl } from '@/lib/accounts';
import { WhatsAppForm } from '@/components/dashboard/WhatsAppForm';

export const metadata = { title: 'WhatsApp' };
export const dynamic = 'force-dynamic';

/** Owner-only WhatsApp / AI receptionist settings. */
export default async function WhatsAppSettingsPage() {
  const { agencyId } = await requireOwner();
  const agency = await prisma.agency.findUniqueOrThrow({ where: { id: agencyId } });
  const ent = getEntitlements(agency);
  const webhookUrl = `${appUrl()}/api/whatsapp/webhook`;

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">WhatsApp receptionist</h1>
        <p className="mt-1 text-sm text-slate-500">
          Connect your own WhatsApp Business number so the AI receptionist answers
          your customers, checks live availability, and books cars — all scoped to
          your fleet.
        </p>
      </header>

      {!ent.limits.receptionist && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Your <strong>{ent.plan.name}</strong> plan doesn&apos;t include the AI
          receptionist. You can still save your config, but it won&apos;t answer
          messages until you{' '}
          <Link href="/dashboard/billing" className="font-semibold underline">
            upgrade
          </Link>
          .
        </p>
      )}
      {ent.limits.receptionist && !ent.receptionistEnabled && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Your subscription is inactive, so the receptionist is paused. Update{' '}
          <Link href="/dashboard/billing" className="font-semibold underline">billing</Link> to resume.
        </p>
      )}
      {!canEncryptSecrets() && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          This environment can&apos;t store secrets yet (missing{' '}
          <code className="rounded bg-red-100 px-1">TENANT_SECRET</code>). Set it
          before saving tokens.
        </p>
      )}

      {/* Webhook registration details */}
      <section className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <h2 className="text-sm font-bold text-slate-900">Register this webhook in Meta</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="text-slate-500">Callback URL</dt>
            <dd className="mt-0.5 break-all font-mono text-xs text-slate-800">
              <code className="rounded bg-white px-2 py-1">{webhookUrl}</code>
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Verify token</dt>
            <dd className="mt-0.5 font-mono text-xs text-slate-800">
              <code className="rounded bg-white px-2 py-1">
                {agency.whatsappVerifyToken ?? '(save the form to generate one)'}
              </code>
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Status</dt>
            <dd className="mt-0.5">
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  agency.whatsappEnabled
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {agency.whatsappEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </dd>
          </div>
        </dl>
      </section>

      <WhatsAppForm
        phoneNumberId={agency.whatsappPhoneNumberId ?? ''}
        verifyToken={agency.whatsappVerifyToken ?? ''}
        hasAccessToken={Boolean(agency.whatsappAccessToken)}
        hasAppSecret={Boolean(agency.whatsappAppSecret)}
        enabled={agency.whatsappEnabled}
      />
    </div>
  );
}
