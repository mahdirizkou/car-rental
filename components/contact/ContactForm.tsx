'use client';

import { useState } from 'react';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { buildWhatsAppLink } from '@/lib/whatsapp';
import { trackWhatsAppClick } from '@/lib/analytics';
import { WhatsAppIcon } from '@/components/ui/icons';

/**
 * Contact form that submits via WhatsApp (no backend needed). It composes the
 * fields into a message in the current language and opens the chat.
 */
export function ContactForm({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.contact;
  const wa = dict.wa;

  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const isValid = name.trim() !== '' && message.trim() !== '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    const text = [
      wa.contactIntro,
      `👤 ${wa.name}: ${name}`,
      subject.trim() ? `📌 ${wa.contactSubject}: ${subject}` : '',
      `💬 ${wa.contactMessage}: ${message}`,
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
          {t.yourName}
        </label>
        <input id="cf-name" type="text" value={name} onChange={(e) => setName(e.target.value)} className="input" autoComplete="name" required />
      </div>
      <div>
        <label htmlFor="cf-subject" className="mb-1 block text-sm font-medium text-slate-700">
          {t.subject}
        </label>
        <input id="cf-subject" type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className="input" placeholder={t.subjectPlaceholder} />
      </div>
      <div>
        <label htmlFor="cf-message" className="mb-1 block text-sm font-medium text-slate-700">
          {t.message}
        </label>
        <textarea id="cf-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="input resize-none" placeholder={t.messagePlaceholder} required />
      </div>
      <button type="submit" disabled={!isValid} className="btn-whatsapp w-full">
        <WhatsAppIcon className="h-5 w-5" />
        {t.sendViaWhatsApp}
      </button>
      <p className="text-center text-xs text-slate-400">{t.formNote}</p>
    </form>
  );
}
