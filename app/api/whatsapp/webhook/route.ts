import { NextResponse, type NextRequest } from 'next/server';
import {
  verifyWebhookSignature,
  parseInboundMessages,
  extractPhoneNumberId,
  sendWhatsAppText,
} from '@/lib/whatsapp-cloud';
import {
  runReceptionist,
  isRateLimited,
  countAiMessagesThisPeriod,
  type AgencyContext,
} from '@/lib/agent';
import { prisma } from '@/lib/db';
import { tryDecryptSecret } from '@/lib/crypto';
import { getEntitlements } from '@/lib/entitlements';

/**
 * Per-tenant WhatsApp Cloud API webhook (v3).
 *
 *   GET  — Meta verification handshake. Each agency registers this same URL with
 *          its OWN verify token, so we resolve the agency by `hub.verify_token`.
 *   POST — inbound events. We route by the payload's `phone_number_id` to the
 *          owning agency, verify the HMAC with THAT agency's app secret, then run
 *          the receptionist scoped to that agency (respecting its plan). We
 *          ALWAYS return 200 fast (except on a bad signature) so Meta never
 *          retries or times out.
 */

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const CANNED_FALLBACK =
  'Thanks for your message! A team member will get back to you very shortly.';

/** GET: verification handshake — resolve the agency by its verify token. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const mode = params.get('hub.mode');
  const token = params.get('hub.verify_token');
  const challenge = params.get('hub.challenge');

  if (mode === 'subscribe' && token && challenge) {
    const agency = await prisma.agency.findFirst({
      where: { whatsappVerifyToken: token, whatsappEnabled: true },
      select: { id: true },
    });
    if (agency) {
      return new NextResponse(challenge, { status: 200 });
    }
  }
  return new NextResponse('Forbidden', { status: 403 });
}

/** POST: inbound messages/events, routed per agency. */
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-hub-signature-256');

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ received: true }); // ack malformed payloads
  }

  // Route by the destination business number id (present before we trust anything).
  const phoneNumberId = extractPhoneNumberId(body);
  if (!phoneNumberId) return NextResponse.json({ received: true });

  const agency = await prisma.agency.findUnique({
    where: { whatsappPhoneNumberId: phoneNumberId },
  });
  if (!agency || !agency.whatsappEnabled) {
    // Unknown or disabled number — acknowledge and ignore.
    return NextResponse.json({ received: true });
  }

  // Verify the signature with THIS agency's app secret before acting.
  const appSecret = tryDecryptSecret(agency.whatsappAppSecret);
  if (!verifyWebhookSignature(rawBody, signature, appSecret)) {
    return new NextResponse('Invalid signature', { status: 401 });
  }

  const accessToken = tryDecryptSecret(agency.whatsappAccessToken) ?? '';
  const sendConfig = { accessToken, phoneNumberId };
  const ent = getEntitlements(agency);
  const agencyCtx: AgencyContext = {
    id: agency.id,
    name: agency.name,
    city: agency.city,
    country: agency.country,
    currency: agency.defaultCurrency,
  };

  try {
    const messages = parseInboundMessages(body);
    for (const msg of messages) {
      try {
        if (await isRateLimited(agency.id, msg.from)) continue; // drop floods

        // Plan gate: receptionist must be included + subscription active.
        if (!ent.receptionistEnabled) {
          await sendWhatsAppText(msg.from, CANNED_FALLBACK, sendConfig);
          continue;
        }
        // Monthly AI message cap.
        const cap = ent.limits.aiMessagesPerMonth;
        if (cap > 0 && (await countAiMessagesThisPeriod(agency.id)) >= cap) {
          await sendWhatsAppText(msg.from, CANNED_FALLBACK, sendConfig);
          continue;
        }

        const reply = await runReceptionist(agencyCtx, msg.from, msg.text, msg.profileName);
        await sendWhatsAppText(msg.from, reply, sendConfig);
      } catch (e) {
        console.error('[whatsapp webhook] message handling error', e);
      }
    }
  } catch (e) {
    console.error('[whatsapp webhook] processing error', e);
  }

  return NextResponse.json({ received: true });
}
