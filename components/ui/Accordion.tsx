'use client';

import { useState, useId } from 'react';
import type { FaqItem } from '@/types';
import type { Locale } from '@/i18n/config';
import { pick } from '@/i18n';
import { ChevronDownIcon } from '@/components/ui/icons';

/**
 * Accessible expandable FAQ accordion. Uses a button with aria-expanded and a
 * region for each answer so it's fully keyboard- and screen-reader-friendly.
 * Text is resolved for the current locale.
 */
export function Accordion({ items, locale }: { items: FaqItem[]; locale: Locale }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {items.map((item, i) => (
        <AccordionRow
          key={i}
          question={pick(item.question, locale)}
          answer={pick(item.answer, locale)}
          isOpen={openIndex === i}
          onToggle={() => setOpenIndex(openIndex === i ? null : i)}
        />
      ))}
    </div>
  );
}

function AccordionRow({
  question,
  answer,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const panelId = useId();
  const buttonId = useId();

  return (
    <div>
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-base font-semibold text-slate-900 hover:bg-slate-50"
        >
          <span>{question}</span>
          <ChevronDownIcon
            className={`h-5 w-5 flex-shrink-0 text-primary-600 transition-transform duration-200 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        hidden={!isOpen}
        className="px-5 pb-5 text-sm leading-relaxed text-slate-600"
      >
        {answer}
      </div>
    </div>
  );
}
