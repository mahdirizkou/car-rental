'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { requireOwner } from '@/lib/auth';
import { getEntitlements, seatLimitReached } from '@/lib/entitlements';
import { randomToken, appUrl } from '@/lib/accounts';
import { sendEmail } from '@/lib/mailer';
import { inviteSchema, zodErrors } from '@/lib/validation';

export interface InviteFormState {
  errors?: Record<string, string>;
  message?: string;
}

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/** Owner invites a teammate into their agency. */
export async function inviteTeammateAction(
  _prev: InviteFormState,
  formData: FormData,
): Promise<InviteFormState> {
  const { agencyId } = await requireOwner();

  const parsed = inviteSchema.safeParse({
    email: formData.get('email'),
    role: formData.get('role') || 'STAFF',
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error) };
  const { email, role } = parsed.data;

  // Entitlement gate: active subscription + within the plan's seat limit.
  const agency = await prisma.agency.findUniqueOrThrow({ where: { id: agencyId } });
  const ent = getEntitlements(agency);
  if (!ent.canWrite) {
    return { errors: { email: 'Your subscription is inactive. Update billing to invite teammates.' } };
  }
  const [userCount, inviteCount] = await Promise.all([
    prisma.user.count({ where: { agencyId } }),
    prisma.invite.count({ where: { agencyId, acceptedAt: null } }),
  ]);
  if (seatLimitReached(ent.limits, userCount + inviteCount)) {
    return {
      errors: {
        email: `Your ${ent.plan.name} plan allows ${ent.limits.staffSeats} seat(s). Upgrade for more.`,
      },
    };
  }

  // Can't invite someone who already has an account.
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return { errors: { email: 'That email already has an account.' } };
  }

  // Replace any prior pending invite for this email in this agency.
  await prisma.invite.deleteMany({
    where: { agencyId, email, acceptedAt: null },
  });

  const token = randomToken();
  await prisma.invite.create({
    data: {
      agencyId,
      email,
      role,
      token,
      expiresAt: new Date(Date.now() + INVITE_TTL_MS),
    },
  });

  const link = `${appUrl()}/invite/${token}`;
  await sendEmail({
    to: email,
    subject: 'You have been invited to a car-rental dashboard',
    body: `Accept your invite (valid 7 days): ${link}`,
  });

  revalidatePath('/dashboard/team');
  return { message: `Invite sent to ${email}.` };
}

/** Owner revokes a pending invite. */
export async function revokeInviteAction(inviteId: string): Promise<void> {
  const { agencyId } = await requireOwner();
  await prisma.invite.deleteMany({ where: { id: inviteId, agencyId } });
  revalidatePath('/dashboard/team');
}

/** Owner removes a teammate (STAFF) from the agency. Owners can't be removed here. */
export async function removeMemberAction(userId: string): Promise<void> {
  const { agencyId } = await requireOwner();
  await prisma.user.deleteMany({
    where: { id: userId, agencyId, role: 'STAFF' },
  });
  revalidatePath('/dashboard/team');
}
