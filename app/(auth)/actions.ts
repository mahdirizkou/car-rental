'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { createSession } from '@/lib/auth';
import { hashPassword, verifyPassword } from '@/lib/password';
import { randomToken, uniqueAgencySlug, appUrl } from '@/lib/accounts';
import { sendEmail } from '@/lib/mailer';
import {
  loginSchema,
  signupSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  acceptInviteSchema,
  zodErrors,
} from '@/lib/validation';

export interface AuthFormState {
  errors?: Record<string, string>;
  message?: string;
}

const TRIAL_DAYS = 14;
const RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

/* --------------------------------- LOGIN --------------------------------- */

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error) };

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  // Verify against the hash (or a dummy) to keep timing roughly constant.
  const ok = user
    ? await verifyPassword(parsed.data.password, user.hashedPassword)
    : await verifyPassword(parsed.data.password, '$2a$12$'.padEnd(60, '.'));

  if (!user || !ok) {
    return { errors: { _form: 'Invalid email or password.' } };
  }

  await createSession({
    userId: user.id,
    agencyId: user.agencyId,
    role: user.role as 'OWNER' | 'STAFF' | 'SUPERADMIN',
  });

  redirect(user.role === 'SUPERADMIN' ? '/platform' : '/dashboard');
}

/* --------------------------------- SIGNUP -------------------------------- */

export async function signupAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = signupSchema.safeParse({
    agencyName: formData.get('agencyName'),
    name: formData.get('name') || undefined,
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error) };
  const { agencyName, name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { errors: { email: 'An account with this email already exists.' } };
  }

  const slug = await uniqueAgencySlug(agencyName);
  const hashedPassword = await hashPassword(password);
  const trialEndsAt = new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000);

  const { user } = await prisma.$transaction(async (tx) => {
    const agency = await tx.agency.create({
      data: {
        slug,
        name: agencyName,
        email,
        plan: 'trial',
        subscriptionStatus: 'trialing',
        trialEndsAt,
      },
    });
    const user = await tx.user.create({
      data: {
        email,
        hashedPassword,
        name: name ?? null,
        role: 'OWNER',
        agencyId: agency.id,
      },
    });
    await tx.agency.update({
      where: { id: agency.id },
      data: { ownerUserId: user.id },
    });
    return { user, agency };
  });

  await createSession({ userId: user.id, agencyId: user.agencyId, role: 'OWNER' });
  redirect('/dashboard');
}

/* ----------------------------- FORGOT PASSWORD --------------------------- */

export async function forgotPasswordAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get('email') });
  if (!parsed.success) return { errors: zodErrors(parsed.error) };

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });

  // Only act if the user exists, but ALWAYS return the same message so the
  // response never reveals whether an email is registered.
  if (user) {
    const token = randomToken();
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken: token,
        resetTokenExpires: new Date(Date.now() + RESET_TTL_MS),
      },
    });
    const link = `${appUrl()}/reset-password?token=${token}`;
    await sendEmail({
      to: user.email,
      subject: 'Reset your password',
      body: `Reset your password with this link (valid 1 hour): ${link}`,
    });
  }

  return {
    message:
      'If an account exists for that email, a password reset link has been sent.',
  };
}

/* ------------------------------ RESET PASSWORD --------------------------- */

export async function resetPasswordAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get('token'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error) };

  const user = await prisma.user.findUnique({
    where: { resetToken: parsed.data.token },
  });
  if (
    !user ||
    !user.resetTokenExpires ||
    user.resetTokenExpires.getTime() < Date.now()
  ) {
    return {
      errors: { _form: 'This reset link is invalid or has expired.' },
    };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      hashedPassword: await hashPassword(parsed.data.password),
      resetToken: null,
      resetTokenExpires: null,
    },
  });

  redirect('/login?reset=1');
}

/* ------------------------------ ACCEPT INVITE ---------------------------- */

export async function acceptInviteAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = acceptInviteSchema.safeParse({
    token: formData.get('token'),
    name: formData.get('name') || undefined,
    password: formData.get('password'),
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error) };

  const invite = await prisma.invite.findUnique({
    where: { token: parsed.data.token },
  });
  if (!invite || invite.acceptedAt || invite.expiresAt.getTime() < Date.now()) {
    return { errors: { _form: 'This invite is invalid or has expired.' } };
  }

  const existing = await prisma.user.findUnique({
    where: { email: invite.email },
  });
  if (existing) {
    return {
      errors: {
        _form: 'An account already exists for this email. Please log in instead.',
      },
    };
  }

  const hashedPassword = await hashPassword(parsed.data.password);
  const role = invite.role === 'OWNER' ? 'OWNER' : 'STAFF';

  const user = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: invite.email,
        hashedPassword,
        name: parsed.data.name ?? null,
        role,
        agencyId: invite.agencyId,
      },
    });
    await tx.invite.update({
      where: { id: invite.id },
      data: { acceptedAt: new Date() },
    });
    return user;
  });

  await createSession({
    userId: user.id,
    agencyId: user.agencyId,
    role,
  });
  redirect('/dashboard');
}
