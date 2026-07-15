'use client';

import { buildWhatsAppLink } from '@/lib/whatsapp';
import { trackWhatsAppClick } from '@/lib/analytics';
import { WhatsAppIcon } from '@/components/ui/icons';

/**
 * A reusable "open WhatsApp" link button. Given a pre-composed `message`, it
 * builds the wa.me link, fires the GA4 conversion event on click, and opens
 * the chat in a new tab (works on mobile app + WhatsApp Web).
 */
interface WhatsAppButtonProps {
  message: string;
  /** Text label inside the button. */
  label?: string;
  /** For analytics: the car name (or a generic label). */
  trackingName: string;
  /** For analytics: where on the site the button lives. */
  trackingLocation: string;
  className?: string;
  /** Hide the WhatsApp icon (e.g. for text-only nav links). */
  hideIcon?: boolean;
}

export function WhatsAppButton({
  message,
  label = 'Book on WhatsApp',
  trackingName,
  trackingLocation,
  className = 'btn-whatsapp',
  hideIcon = false,
}: WhatsAppButtonProps) {
  const href = buildWhatsAppLink(message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label={`${label} (opens WhatsApp in a new tab)`}
      onClick={() => trackWhatsAppClick(trackingName, trackingLocation)}
    >
      {!hideIcon && <WhatsAppIcon className="h-5 w-5" />}
      {label}
    </a>
  );
}
