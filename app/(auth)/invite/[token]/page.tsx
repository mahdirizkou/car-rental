import Link from 'next/link';
import { prisma } from '@/lib/db';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { AcceptInviteForm } from '@/components/auth/AcceptInviteForm';

export const metadata = { title: 'Accept invite' };
export const dynamic = 'force-dynamic';

export default async function AcceptInvitePage({
  params,
}: {
  params: { token: string };
}) {
  const invite = await prisma.invite.findUnique({
    where: { token: params.token },
    include: { agency: { select: { name: true } } },
  });

  const invalid =
    !invite || invite.acceptedAt || invite.expiresAt.getTime() < Date.now();

  if (invalid) {
    return (
      <>
        <AuthHeader subtitle="Team invite" />
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <p className="text-sm text-slate-700">
            This invite is invalid or has expired. Ask the agency owner to send a
            new one.
          </p>
          <Link
            href="/login"
            className="mt-4 inline-block text-sm font-semibold text-primary-600 hover:underline"
          >
            Back to sign in
          </Link>
        </div>
      </>
    );
  }

  return (
    <AcceptInviteForm
      token={invite.token}
      email={invite.email}
      agencyName={invite.agency.name}
    />
  );
}
