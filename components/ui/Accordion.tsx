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
    <div className="border-t border-slate-200">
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
    <div className="border-b border-slate-200">
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="group flex w-full items-center justify-between gap-6 py-5 text-start font-display text-base font-semibold tracking-tight text-slate-900 transition-colors duration-300 hover:text-primary-600 sm:text-lg"
        >
          <span>{question}</span>
          <ChevronDownIcon
            className={`h-5 w-5 flex-shrink-0 text-slate-400 transition-transform duration-500 ease-cinematic group-hover:text-primary-600 ${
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
        className="max-w-2xl pb-6 text-sm leading-relaxed text-slate-500"
      >
        {answer}
      </div>
    </div>
  );
}
