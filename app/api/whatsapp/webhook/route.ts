import { NextResponse, type NextRequest } from 'next/server';
import {
  verifyWebhookSignature,
  parseInboundMessages,
  sendWhatsAppText,
} from '@/lib/whatsapp-cloud';
import { runReceptionist, isRateLimited } from '@/lib/agent';
import { getDefaultAgencyId } from '@/lib/tenant';

/**
 * WhatsApp Cloud API webhook.
 *
 *   GET  — Meta verification handshake (hub.mode / hub.verify_token / hub.challenge)
 *   POST — inbound events. We verify the HMAC signature, then handle text
 *          messages with the AI receptionist. Everything is wrapped in
 *          try/catch and we ALWAYS return 200 fast so Meta never retries or
 *          times out. Non-text events (status receipts, etc.) are ignored.
 */

export const dynamic = 'force-dynamic';
// Node runtime: the agent uses Prisma + the Anthropic SDK + node:crypto.
export const runtime = 'nodejs';

/** GET: verification handshake. */
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const mode = params.get('hub.mode');
  const token = params.get('hub.verify_token');
  const challenge = params.get('hub.challenge');

  if (
    mode === 'subscribe' &&
    token &&
    token === process.env.WHATSAPP_VERIFY_TOKEN &&
    challenge
  ) {
    // Meta expects the raw challenge string echoed back.
    return new NextResponse(challenge, { status: 200 });
  }
  return new NextResponse('Forbidden', { status: 403 });
}

/** POST: inbound messages/events. */
export async function POST(request: NextRequest) {
  // Read the RAW body first — the signature is computed over these exact bytes.
  const rawBody = await request.text();
  const signature = request.headers.get('x-hub-signature-256');

  if (!verifyWebhookSignature(rawBody, signature)) {
    return new NextResponse('Invalid signature', { status: 401 });
  }

  try {
    const body = JSON.parse(rawBody);
    const messages = parseInboundMessages(body);

    // Phase 1: all inbound WhatsApp traffic belongs to the single default agency.
    // Phase 5 replaces this with per-agency routing by the payload's
    // phone_number_id (and verifies the signature with that agency's secret).
    const agencyId = messages.length ? await getDefaultAgencyId() : '';

    // Handle sequentially and keep it lean; typically one message per event.
    for (const msg of messages) {
      try {
        if (await isRateLimited(agencyId, msg.from)) {
          continue; // silently drop floods
        }
        const reply = await runReceptionist(agencyId, msg.from, msg.text, msg.profileName);
        await sendWhatsAppText(msg.from, reply);
      } catch (e) {
        console.error('[whatsapp webhook] message handling error', e);
        // Don't fail the whole webhook for one bad message.
      }
    }
  } catch (e) {
    console.error('[whatsapp webhook] parse error', e);
  }

  // Always acknowledge so Meta doesn't retry.
  return NextResponse.json({ received: true });
}
