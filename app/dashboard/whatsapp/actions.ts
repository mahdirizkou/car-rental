'use server';

import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { requireOwner } from '@/lib/auth';
import { encryptSecret, canEncryptSecrets } from '@/lib/crypto';
import { randomToken } from '@/lib/accounts';
import { whatsappConfigSchema, zodErrors } from '@/lib/validation';

export interface WhatsAppFormState {
  errors?: Record<string, string>;
  message?: string;
}

/**
 * Save the agency's WhatsApp receptionist config. Secret fields (access token,
 * app secret) are encrypted at rest; a blank secret field means "keep the stored
 * value". Enabling requires all fields to be present.
 */
export async function saveWhatsAppConfigAction(
  _prev: WhatsAppFormState,
  formData: FormData,
): Promise<WhatsAppFormState> {
  const { agencyId } = await requireOwner();

  const parsed = whatsappConfigSchema.safeParse({
    phoneNumberId: formData.get('phoneNumberId') ?? '',
    verifyToken: formData.get('verifyToken') ?? '',
    accessToken: formData.get('accessToken') ?? '',
    appSecret: formData.get('appSecret') ?? '',
    enabled: formData.get('enabled') === 'on',
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error) };
  const input = parsed.data;

  const agency = await prisma.agency.findUniqueOrThrow({ where: { id: agencyId } });

  // Storing a secret requires TENANT_SECRET to be configured.
  const wantsToStoreSecret = Boolean(input.accessToken || input.appSecret);
  if (wantsToStoreSecret && !canEncryptSecrets()) {
    return {
      errors: {
        _form: 'Server not configured to store secrets (missing TENANT_SECRET).',
      },
    };
  }

  const phoneNumberId = input.phoneNumberId || null;
  // Auto-generate a verify token the first time if the owner didn't set one.
  const verifyToken = input.verifyToken || agency.whatsappVerifyToken || randomToken(12);
  const accessToken = input.accessToken
    ? encryptSecret(input.accessToken)
    : agency.whatsappAccessToken;
  const appSecret = input.appSecret
    ? encryptSecret(input.appSecret)
    : agency.whatsappAppSecret;

  // Enabling requires the full set.
  const hasAll = Boolean(phoneNumberId && verifyToken && accessToken && appSecret);
  if (input.enabled && !hasAll) {
    return {
      errors: {
        _form:
          'To enable the receptionist, fill in the phone number id, access token, app secret, and verify token.',
      },
    };
  }

  try {
    await prisma.agency.update({
      where: { id: agencyId },
      data: {
        whatsappPhoneNumberId: phoneNumberId,
        whatsappVerifyToken: verifyToken,
        whatsappAccessToken: accessToken,
        whatsappAppSecret: appSecret,
        whatsappEnabled: input.enabled && hasAll,
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return {
        errors: {
          phoneNumberId: 'That phone number id is already connected to another account.',
        },
      };
    }
    throw e;
  }

  revalidatePath('/dashboard/whatsapp');
  return { message: 'WhatsApp settings saved.' };
}
