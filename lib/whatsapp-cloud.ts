import 'server-only';
import crypto from 'crypto';

/**
 * -----------------------------------------------------------------------------
 * WHATSAPP CLOUD API (Meta Graph API)
 * -----------------------------------------------------------------------------
 * Server-side helpers for the WhatsApp webhook + AI receptionist. Distinct from
 * lib/whatsapp.ts, which builds public click-to-chat wa.me links.
 *
 * Required env vars (see .env.local.example):
 *   WHATSAPP_VERIFY_TOKEN     - GET handshake token you choose in Meta console
 *   WHATSAPP_ACCESS_TOKEN     - Graph API access token (send messages)
 *   WHATSAPP_PHONE_NUMBER_ID  - the business phone number id
 *   WHATSAPP_APP_SECRET       - app secret, used to verify X-Hub-Signature-256
 * -----------------------------------------------------------------------------
 */

const GRAPH_VERSION = 'v21.0';

/** True if the WhatsApp Cloud API integration is configured. */
export function isWhatsAppConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID,
  );
}

/**
 * Verify Meta's `X-Hub-Signature-256` HMAC over the RAW request body.
 * Returns false (never throws) if the secret is missing or the signature fails.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
): boolean {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret || !signatureHeader) return false;

  const expected =
    'sha256=' + crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');

  const a = Buffer.from(signatureHeader);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/** A parsed inbound text message from the webhook payload. */
export interface InboundMessage {
  from: string; // sender phone (wa id), digits only
  text: string;
  profileName?: string;
}

/**
 * Extract inbound TEXT messages from a webhook POST body. Ignores statuses
 * (delivered/read receipts) and non-text message types, returning [] for them.
 */
export function parseInboundMessages(body: unknown): InboundMessage[] {
  const out: InboundMessage[] = [];
  const entries = (body as { entry?: unknown[] })?.entry;
  if (!Array.isArray(entries)) return out;

  for (const entry of entries) {
    const changes = (entry as { changes?: unknown[] })?.changes;
    if (!Array.isArray(changes)) continue;
    for (const change of changes) {
      const value = (change as { value?: Record<string, unknown> })?.value;
      const messages = value?.messages;
      const contacts = value?.contacts as
        | Array<{ profile?: { name?: string }; wa_id?: string }>
        | undefined;
      if (!Array.isArray(messages)) continue; // statuses / other events → skip

      for (const msg of messages as Array<Record<string, unknown>>) {
        if (msg.type !== 'text') continue;
        const from = String(msg.from ?? '');
        const text = String((msg.text as { body?: string })?.body ?? '').trim();
        if (!from || !text) continue;
        const profileName = contacts?.find((c) => c.wa_id === from)?.profile?.name;
        out.push({ from, text, profileName });
      }
    }
  }
  return out;
}

/** Send a plain text WhatsApp message via the Graph API. Never throws. */
export async function sendWhatsAppText(to: string, body: string): Promise<void> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!token || !phoneNumberId) {
    console.error('[whatsapp] not configured — cannot send message');
    return;
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to,
          type: 'text',
          text: { body: body.slice(0, 4096) }, // WhatsApp text hard limit
        }),
      },
    );
    if (!res.ok) {
      console.error('[whatsapp] send failed', res.status, await res.text());
    }
  } catch (e) {
    console.error('[whatsapp] send error', e);
  }
}
