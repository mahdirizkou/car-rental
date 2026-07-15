import type { BlogPost } from '@/types';

/**
 * =============================================================================
 * BLOG POSTS (content marketing)
 * =============================================================================
 * A lightweight blog to help you rank for informational searches like
 * "best places to visit near Casablanca by car". Add a post by copying a
 * block below. `content` is an array of paragraphs (kept as plain text so
 * non-developers can edit it easily). Each post generates Article schema.
 * =============================================================================
 */

export const blogPosts: BlogPost[] = [
  {
    slug: 'best-road-trips-from-casablanca',
    title: '5 Unforgettable Road Trips to Take From Casablanca',
    excerpt:
      'From the blue city of Chefchaouen to the surf town of Taghazout, here are the best road trips to enjoy with a rental car from Casablanca.',
    date: '2026-06-25',
    author: 'Atlas Car Rental Team',
    readingTime: 6,
    coverImage: {
      src: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
      alt: 'Scenic coastal road trip route from Casablanca, Morocco',
    },
    content: [
      'Morocco is a country made for the open road. With a comfortable rental car and a full tank of fuel, some of the most beautiful destinations in North Africa are just a few hours from Casablanca.',
      '1. Marrakech (3 hours): The Red City is an easy motorway drive south. Wander the souks, relax in the Jardin Majorelle, and use Marrakech as a gateway to the Atlas Mountains.',
      '2. Chefchaouen (4.5 hours): The famous blue-painted mountain town is worth every kilometre. A capable SUV like the Dacia Duster makes the winding roads a pleasure.',
      '3. Essaouira (3 hours): A breezy Atlantic port town with ramparts, seafood, and windsurfing. Perfect for a weekend escape.',
      '4. Fes (3 hours): Dive into the world’s largest car-free medina and centuries of history. Park outside the old city and explore on foot.',
      '5. Rabat (1 hour): Morocco’s elegant capital is the easiest trip of all — ideal for a relaxed day out with the family.',
      'Every one of these journeys is more comfortable, more flexible, and often cheaper than organised tours when you have your own car. Message us on WhatsApp and we’ll help you pick the perfect vehicle for your route.',
    ],
  },
  {
    slug: 'tips-for-renting-a-car-in-morocco',
    title: 'Renting a Car in Morocco: 8 Tips for a Smooth Trip',
    excerpt:
      'Everything first-time visitors should know before renting a car in Morocco — from documents and insurance to driving etiquette.',
    date: '2026-06-10',
    author: 'Atlas Car Rental Team',
    readingTime: 5,
    coverImage: {
      src: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80',
      alt: 'Rental car parked on a Moroccan road at sunset',
    },
    content: [
      'Renting a car is the best way to experience Morocco at your own pace. Here are eight tips to make sure your trip goes smoothly.',
      '1. Bring the right documents: a valid driving licence (held for at least a year), your passport, and a payment card for the deposit.',
      '2. Choose the right car for your route. City trips are easy in an economy car, but mountain and desert roads are more comfortable in an SUV.',
      '3. Always check that insurance is included. With us, full insurance comes as standard — no hidden extras.',
      '4. Understand the fuel policy. We use a simple full-to-full system: collect the car full, return it full.',
      '5. Keep some cash for tolls on the main motorways (autoroutes), which are fast and well maintained.',
      '6. Drive defensively in cities. Traffic in Casablanca can be busy — take it steady and use your mirrors.',
      '7. Save our WhatsApp number. If you ever need help on the road, we offer 24/7 support.',
      '8. Book early in peak season. The best cars go quickly during summer and holidays — reserve ahead on WhatsApp.',
    ],
  },
  {
    slug: 'economy-vs-suv-which-rental-car',
    title: 'Economy or SUV? How to Choose the Right Rental Car',
    excerpt:
      'Not sure whether to rent a compact economy car or a spacious SUV? This quick guide helps you decide based on your trip.',
    date: '2026-05-28',
    author: 'Atlas Car Rental Team',
    readingTime: 4,
    coverImage: {
      src: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
      alt: 'An economy hatchback next to an SUV rental car',
    },
    content: [
      'One of the first decisions when booking a rental car is which category to choose. Here is how to pick between an economy car and an SUV.',
      'Choose an economy car if: you are mostly driving in the city, travelling light, want the lowest daily price, and value easy parking. The Renault Clio and Peugeot 208 are excellent, fuel-sipping choices.',
      'Choose an SUV if: you are travelling with family or luggage, plan to visit the mountains or countryside, or simply want a higher, more commanding driving position. The Dacia Duster and Hyundai Tucson are our most popular picks.',
      'Still not sure? Tell us your plans on WhatsApp and we will recommend the ideal car for your budget and your itinerary.',
    ],
  },
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

export function getAllPosts(): BlogPost[] {
  return [...blogPosts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}
