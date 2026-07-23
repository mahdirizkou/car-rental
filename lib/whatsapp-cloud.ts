import 'server-only';
import crypto from 'crypto';

/**
 * -----------------------------------------------------------------------------
 * WHATSAPP CLOUD API (Meta Graph API) — per-tenant (v3)
 * -----------------------------------------------------------------------------
 * v2 read one global WhatsApp number from env. In v3 each Agency connects its
 * own number: the config (phone number id, access token, app secret, verify
 * token) lives on the Agency, with the tokens encrypted at rest. These helpers
 * therefore take the resolved config as arguments instead of reading globals.
 *
 * The single webhook routes inbound events to the right agency by the
 * `phone_number_id` in the payload, then verifies the signature with THAT
 * agency's app secret. See app/api/whatsapp/webhook/route.ts.
 * -----------------------------------------------------------------------------
 */

const GRAPH_VERSION = 'v21.0';

/**
 * Verify Meta's `X-Hub-Signature-256` HMAC over the RAW request body, using the
 * resolved agency's app secret. Returns false (never throws) on any mismatch.
 */
export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  appSecret: string | null | undefined,
): boolean {
  if (!appSecret || !signatureHeader) return false;

  const expected =
    'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody, 'utf8').digest('hex');

  const a = Buffer.from(signatureHeader);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Extract the destination `phone_number_id` from a webhook body (all messages in
 * one change share it). Used to resolve the owning agency BEFORE the signature is
 * verified. Returns the first one found, or null.
 */
export function extractPhoneNumberId(body: unknown): string | null {
  const entries = (body as { entry?: unknown[] })?.entry;
  if (!Array.isArray(entries)) return null;
  for (const entry of entries) {
    const changes = (entry as { changes?: unknown[] })?.changes;
    if (!Array.isArray(changes)) continue;
    for (const change of changes) {
      const meta = (change as { value?: { metadata?: { phone_number_id?: string } } })
        ?.value?.metadata;
      if (meta?.phone_number_id) return String(meta.phone_number_id);
    }
  }
  return null;
}

/** A parsed inbound text message from the webhook payload. */
export interface InboundMessage {
  from: string; // sender phone (wa id), digits only
  text: string;
  profileName?: string;
  phoneNumberId: string; // the business number that received it (routing key)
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
      const phoneNumberId = String(
        (value?.metadata as { phone_number_id?: string })?.phone_number_id ?? '',
      );
      const contacts = value?.contacts as
        | Array<{ profile?: { name?: string }; wa_id?: string }>
        | undefined;
      if (!Array.isArray(messages) || !phoneNumberId) continue;

      for (const msg of messages as Array<Record<string, unknown>>) {
        if (msg.type !== 'text') continue;
        const from = String(msg.from ?? '');
        const text = String((msg.text as { body?: string })?.body ?? '').trim();
        if (!from || !text) continue;
        const profileName = contacts?.find((c) => c.wa_id === from)?.profile?.name;
        out.push({ from, text, profileName, phoneNumberId });
      }
    }
  }
  return out;
}

/** Config needed to send a WhatsApp message on an agency's behalf. */
export interface WhatsAppSendConfig {
  accessToken: string;
  phoneNumberId: string;
}

/** Send a plain text WhatsApp message via the Graph API. Never throws. */
export async function sendWhatsAppText(
  to: string,
  body: string,
  config: WhatsAppSendConfig,
): Promise<void> {
  if (!config.accessToken || !config.phoneNumberId) {
    console.error('[whatsapp] missing agency config — cannot send message');
    return;
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${config.phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.accessToken}`,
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
