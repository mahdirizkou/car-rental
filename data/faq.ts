import type { FaqItem } from '@/types';

/**
 * =============================================================================
 * FREQUENTLY ASKED QUESTIONS
 * =============================================================================
 * These power both the homepage FAQ section and the /faq page, and they
 * generate FAQPage structured data for Google (rich results). To add a
 * question, copy a { question, answer } block and edit the text.
 * =============================================================================
 */

export const faqs: FaqItem[] = [
  {
    question: 'How do I book a car?',
    answer:
      'Booking takes under a minute. Pick a car, tap "Book on WhatsApp", fill in your dates and pickup location, and send. We confirm your reservation directly in the WhatsApp chat — no online payment required.',
  },
  {
    question: 'What documents do I need to rent a car?',
    answer:
      'You need a valid driving licence held for at least 1 year, a passport or national ID card, and a credit or debit card for the security deposit. International visitors can drive on their home licence or an International Driving Permit.',
  },
  {
    question: 'What is the minimum age to rent?',
    answer:
      'The minimum age is 21 years old, with a driving licence held for at least one year. Some luxury vehicles may require the driver to be 25 or older.',
  },
  {
    question: 'Is insurance included in the price?',
    answer:
      'Yes. All rentals include full insurance with collision damage waiver and theft protection as standard. There are no hidden fees — the price you see is the price you pay.',
  },
  {
    question: 'Do you offer airport pickup and delivery?',
    answer:
      'Absolutely. We offer free delivery and collection at Mohammed V Airport (CMN), your hotel, or the train station. Just choose your preferred location in the booking form.',
  },
  {
    question: 'Can I cancel my booking?',
    answer:
      'Yes — we offer free cancellation. As long as you let us know in advance, you can cancel or change your reservation at no cost. Just message us on WhatsApp.',
  },
  {
    question: 'How does the security deposit work?',
    answer:
      'A refundable security deposit is held on your card at pickup and released in full when you return the car undamaged with a full tank of fuel. The deposit amount depends on the vehicle category.',
  },
  {
    question: 'Is there a mileage limit?',
    answer:
      'No. All of our rentals come with unlimited mileage, so you are free to explore Morocco without worrying about extra per-kilometre charges.',
  },
  {
    question: 'What is your fuel policy?',
    answer:
      'We operate a simple full-to-full policy: you receive the car with a full tank and return it full. No refuelling fees, no surprises.',
  },
  {
    question: 'Do you provide child seats or extra drivers?',
    answer:
      'Yes. Child seats, additional drivers, GPS, and other extras are available on request — just mention what you need in your WhatsApp booking message and we will arrange it.',
  },
];
