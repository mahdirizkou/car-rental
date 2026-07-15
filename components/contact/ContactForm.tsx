'use client';

import { useState } from 'react';
import { buildWhatsAppLink } from '@/lib/whatsapp';
import { trackWhatsAppClick } from '@/lib/analytics';
import { WhatsAppIcon } from '@/components/ui/icons';

/**
 * Contact form that submits via WhatsApp (no backend needed). It composes the
 * fields into a message and opens the chat — consistent with the site's
 * WhatsApp-first booking model.
 */
export function ContactForm() {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const isValid = name.trim() !== '' && message.trim() !== '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    const text = [
      'Hello! I have an enquiry:',
      `👤 Name: ${name}`,
      subject.trim() ? `📌 Subject: ${subject}` : '',
      `💬 Message: ${message}`,
    ]
      .filter(Boolean)
      .join('\n');
    trackWhatsAppClick('contact-form', 'contact-page');
    window.open(buildWhatsAppLink(text), '_blank', 'noopener,noreferrer');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="cf-name" className="mb-1 block text-sm font-medium text-slate-700">
          Your name
        </label>
        <input
          id="cf-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input"
          autoComplete="name"
          required
        />
      </div>
      <div>
        <label htmlFor="cf-subject" className="mb-1 block text-sm font-medium text-slate-700">
          Subject (optional)
        </label>
        <input
          id="cf-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="input"
          placeholder="e.g. Booking enquiry"
        />
      </div>
      <div>
        <label htmlFor="cf-message" className="mb-1 block text-sm font-medium text-slate-700">
          Message
        </label>
        <textarea
          id="cf-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          className="input resize-none"
          placeholder="How can we help?"
          required
        />
      </div>
      <button type="submit" disabled={!isValid} className="btn-whatsapp w-full">
        <WhatsAppIcon className="h-5 w-5" />
        Send via WhatsApp
      </button>
      <p className="text-center text-xs text-slate-400">
        Your message opens in WhatsApp — the fastest way to reach us.
      </p>
    </form>
  );
}
