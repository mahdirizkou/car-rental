'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { checkCredentials, createSession } from '@/lib/auth';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
});

export interface LoginState {
  error?: string;
}

/** Server action: validate credentials from env vars and open a session. */
export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid input' };
  }

  const { email, password } = parsed.data;
  if (!checkCredentials(email, password)) {
    return { error: 'Invalid email or password.' };
  }

  await createSession(email);
  redirect('/admin');
}
