'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireSuperadmin, destroySession } from '@/lib/auth';

/** Superadmin: suspend or un-suspend an agency (suspended = storefront dark + writes blocked). */
export async function setAgencySuspendedAction(
  agencyId: string,
  suspended: boolean,
): Promise<void> {
  await requireSuperadmin();
  await prisma.agency.update({
    where: { id: agencyId },
    data: { suspended },
  });
  revalidatePath('/platform');
}

/** Sign out of the platform console. */
export async function logoutAction(): Promise<void> {
  destroySession();
  redirect('/login');
}
