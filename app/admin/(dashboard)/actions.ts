'use server';

import { redirect } from 'next/navigation';
import { destroySession } from '@/lib/auth';

/** Server action: log the admin out and return to the login page. */
export async function logoutAction(): Promise<void> {
  destroySession();
  redirect('/admin/login');
}
