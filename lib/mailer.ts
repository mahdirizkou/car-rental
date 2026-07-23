import 'server-only';

/**
 * -----------------------------------------------------------------------------
 * MAILER (dev console stub)
 * -----------------------------------------------------------------------------
 * Phase 2 ships a console-logging stub for transactional emails (password reset,
 * teammate invites). Swap `deliver()` for a real provider (Resend/SMTP) later —
 * the call sites stay the same. Never log secrets other than the one-time links
 * these flows exist to deliver.
 * -----------------------------------------------------------------------------
 */

export interface OutgoingEmail {
  to: string;
  subject: string;
  body: string;
}

export async function sendEmail(email: OutgoingEmail): Promise<void> {
  // Dev stub: print the message (including any action link) to the server log.
  console.log(
    `\n[mailer:stub] To: ${email.to}\n[mailer:stub] Subject: ${email.subject}\n[mailer:stub] ${email.body}\n`,
  );
}
