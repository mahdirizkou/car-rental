import type { Service } from '@/types';

/**
 * =============================================================================
 * SERVICES
 * =============================================================================
 * Shown on the /services page. Each `icon` is an emoji used as a lightweight,
 * dependency-free icon. Add or edit services by copying a block.
 * =============================================================================
 */

export const services: Service[] = [
  {
    id: 'svc-airport',
    title: 'Airport Pickup & Drop-off',
    slug: 'airport-pickup',
    icon: '✈️',
    shortDescription:
      'Free meet-and-greet car delivery at Mohammed V Airport (CMN).',
    description:
      'Skip the queues. We meet you at arrivals with your car keys ready, so you can drive off the moment you land. Free of charge at Mohammed V Airport, day or night.',
    features: [
      'Free delivery & collection at CMN airport',
      'Meet-and-greet at arrivals',
      'Available 24/7, including late-night flights',
      'Flight tracking so we are there even if you are delayed',
    ],
  },
  {
    id: 'svc-longterm',
    title: 'Long-Term Rental',
    slug: 'long-term-rental',
    icon: '📆',
    shortDescription:
      'Discounted monthly rates for rentals of one week or longer.',
    description:
      'Need a car for a few weeks or months? Our long-term rentals come with significantly reduced daily rates, priority support, and flexible terms — perfect for business travellers and extended stays.',
    features: [
      'Up to 20% cheaper per day',
      'Flexible monthly contracts',
      'Free servicing and maintenance included',
      'Swap vehicles as your needs change',
    ],
  },
  {
    id: 'svc-chauffeur',
    title: 'Chauffeur Service',
    slug: 'chauffeur-service',
    icon: '🧑‍✈️',
    shortDescription:
      'Sit back and relax with a professional, licensed driver.',
    description:
      'Let us take the wheel. Our experienced, English- and French-speaking chauffeurs know Casablanca and beyond. Ideal for business meetings, weddings, city tours, and stress-free travel.',
    features: [
      'Professional, licensed drivers',
      'English, French & Arabic speaking',
      'Perfect for events and business travel',
      'Hourly, daily, or multi-day options',
    ],
  },
  {
    id: 'svc-delivery',
    title: 'Hotel & City Delivery',
    slug: 'hotel-delivery',
    icon: '🏨',
    shortDescription: 'We bring the car to your hotel, home, or office.',
    description:
      'Wherever you are in Casablanca, we will deliver your rental car to your door and collect it when you are done. Convenient, contactless, and included at no extra cost within the city.',
    features: [
      'Free delivery across Casablanca',
      'Contactless key handover',
      'Delivery to hotels, homes & offices',
      'Collection from anywhere in the city',
    ],
  },
];

export function getServiceBySlug(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}
