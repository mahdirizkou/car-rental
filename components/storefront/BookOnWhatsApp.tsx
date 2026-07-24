'use client';

/**
 * Per-agency "Book on WhatsApp" button for the public storefront. Logs a lead
 * (scoped to the agency slug) then opens wa.me for the agency's own number.
 * If the agency has no phone number, it renders a disabled hint instead.
 */
export function BookOnWhatsApp({
  slug,
  carName,
  waNumber,
  message,
  location = 'storefront',
  className = '',
}: {
  slug: string;
  carName: string;
  waNumber: string;
  message: string;
  location?: string;
  className?: string;
}) {
  if (!waNumber) {
    return (
      <span className="inline-block rounded-lg bg-slate-100 px-4 py-2 text-sm text-slate-500">
        Contact this agency to book
      </span>
    );
  }

  const onClick = () => {
    // Fire-and-forget lead log; don't block the redirect on it.
    void fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ carName, location, slug }),
      keepalive: true,
    }).catch(() => {});
    const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1eb857] ${className}`}
    >
      <span aria-hidden="true">💬</span>
      Book on WhatsApp
    </button>
  );
}
