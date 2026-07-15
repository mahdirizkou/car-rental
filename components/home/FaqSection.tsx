import Link from 'next/link';
import { faqs } from '@/data/faq';
import { Accordion } from '@/components/ui/Accordion';

/**
 * Homepage FAQ preview — shows the first few questions and links to the full
 * /faq page (which carries the FAQPage schema).
 */
export function FaqSection() {
  const preview = faqs.slice(0, 6);

  return (
    <section className="section bg-slate-50">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="heading-2">Frequently asked questions</h2>
          <p className="mt-3 text-slate-500">
            Everything you need to know before you book.
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-3xl">
          <Accordion items={preview} />
          <p className="mt-6 text-center text-sm text-slate-500">
            Still have questions?{' '}
            <Link href="/faq" className="font-semibold text-primary-600 hover:underline">
              See all FAQs
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
