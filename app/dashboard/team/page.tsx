import { requireOwner } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { InviteForm } from '@/components/dashboard/InviteForm';
import { revokeInviteAction, removeMemberAction } from './actions';

export const metadata = { title: 'Team' };
export const dynamic = 'force-dynamic';

/** Owner-only team management: members + pending invites. */
export default async function TeamPage() {
  const { agencyId, userId } = await requireOwner();

  const [members, invites] = await Promise.all([
    prisma.user.findMany({
      where: { agencyId },
      orderBy: { createdAt: 'asc' },
      select: { id: true, email: true, name: true, role: true },
    }),
    prisma.invite.findMany({
      where: { agencyId, acceptedAt: null },
      orderBy: { createdAt: 'desc' },
      select: { id: true, email: true, role: true, expiresAt: true },
    }),
  ]);

  const now = Date.now();

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Team</h1>
        <p className="mt-1 text-sm text-slate-500">
          Invite teammates to help run your agency. Staff can manage cars and
          bookings; owners can also manage the team, billing, and settings.
        </p>
      </header>

      <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-slate-900">Invite a teammate</h2>
        <InviteForm />
      </section>

      <section className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-100 px-5 py-3 text-sm font-bold text-slate-900">
          Members ({members.length})
        </h2>
        <ul className="divide-y divide-slate-100">
          {members.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {m.name ? `${m.name} · ` : ''}
                  {m.email}
                  {m.id === userId && <span className="ms-2 text-xs text-slate-400">(you)</span>}
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-600">
                {m.role.toLowerCase()}
              </span>
              {m.role === 'STAFF' && (
                <form action={removeMemberAction.bind(null, m.id)}>
                  <button
                    type="submit"
                    className="rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-100 px-5 py-3 text-sm font-bold text-slate-900">
          Pending invites ({invites.length})
        </h2>
        <ul className="divide-y divide-slate-100">
          {invites.map((inv) => {
            const expired = inv.expiresAt.getTime() < now;
            return (
              <li key={inv.id} className="flex items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-700">{inv.email}</p>
                  <p className="text-xs text-slate-400">
                    {inv.role.toLowerCase()} ·{' '}
                    {expired ? 'expired' : `expires ${inv.expiresAt.toLocaleDateString('en-GB')}`}
                  </p>
                </div>
                <form action={revokeInviteAction.bind(null, inv.id)}>
                  <button
                    type="submit"
                    className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Revoke
                  </button>
                </form>
              </li>
            );
          })}
          {invites.length === 0 && (
            <li className="px-5 py-8 text-center text-sm text-slate-500">
              No pending invites.
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
