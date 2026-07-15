import type { Car } from '@/types';

/**
 * =============================================================================
 * CAR FLEET — EDIT THIS FILE TO ADD / REMOVE / UPDATE CARS
 * =============================================================================
 *
 * HOW TO ADD A NEW CAR (no coding experience needed):
 * ----------------------------------------------------
 * 1. Copy one whole block below — everything from `{` to `},` for one car.
 * 2. Paste it at the end of the list (before the closing `];`).
 * 3. Change the values. Rules:
 *      - `id`     : any unique text, e.g. "car-09".
 *      - `slug`   : lowercase words separated by dashes. This becomes the URL,
 *                   so make it keyword-rich, e.g. "rent-kia-picanto-casablanca".
 *                   It MUST be unique across all cars.
 *      - `category`: one of  "economy" | "suv" | "luxury" | "van"
 *      - `transmission`: "manual" | "automatic"
 *      - `fuel`   : "petrol" | "diesel" | "hybrid" | "electric"
 *      - `images` : add as many as you like. First image = the thumbnail.
 *                   Give every image DESCRIPTIVE alt text (good for Google).
 *      - `tieredPricing`: cheaper per-day price for longer rentals.
 *      - `pricePerDay`: keep this EQUAL to tieredPricing.days1to3.
 *      - `featured`: true = shown on the homepage. `available`: false = hidden
 *                    booking button.
 * 4. Save the file. That's it — the new car appears automatically.
 *
 * Prices are in the currency set in data/config.ts (default: MAD).
 * =============================================================================
 */

export const cars: Car[] = [
  {
    id: 'car-01',
    slug: 'rent-dacia-duster-casablanca',
    name: 'Dacia Duster 2024',
    brand: 'Dacia',
    category: 'suv',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80',
        alt: 'White Dacia Duster SUV parked on a street in Casablanca',
      },
      {
        src: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
        alt: 'Side view of a Dacia Duster compact SUV',
      },
      {
        src: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80',
        alt: 'Interior dashboard of the Dacia Duster',
      },
    ],
    pricePerDay: 350,
    tieredPricing: { days1to3: 350, days4to7: 320, days8plus: 290 },
    transmission: 'manual',
    fuel: 'diesel',
    seats: 5,
    doors: 5,
    luggage: 3,
    ac: true,
    year: 2024,
    featured: true,
    available: true,
    description:
      'The Dacia Duster is the perfect all-rounder for exploring Morocco — from Casablanca city streets to the Atlas Mountains. Rugged, economical on fuel, and comfortable for five.',
    highlights: [
      'Great ground clearance for mountain roads',
      'Very low fuel consumption (diesel)',
      'Spacious boot for family luggage',
    ],
  },
  {
    id: 'car-02',
    slug: 'rent-renault-clio-casablanca',
    name: 'Renault Clio 2023',
    brand: 'Renault',
    category: 'economy',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80',
        alt: 'Compact Renault Clio economy hatchback in red',
      },
      {
        src: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
        alt: 'Renault Clio parked near the Casablanca coastline',
      },
    ],
    pricePerDay: 220,
    tieredPricing: { days1to3: 220, days4to7: 200, days8plus: 180 },
    transmission: 'manual',
    fuel: 'petrol',
    seats: 5,
    doors: 5,
    luggage: 2,
    ac: true,
    year: 2023,
    featured: true,
    available: true,
    description:
      'Nimble, fuel-efficient and easy to park — the Renault Clio is our most popular economy car for getting around Casablanca on a budget.',
    highlights: [
      'Cheapest daily rate in the fleet',
      'Easy to park in the medina',
      'Bluetooth & USB connectivity',
    ],
  },
  {
    id: 'car-03',
    slug: 'rent-mercedes-c-class-casablanca',
    name: 'Mercedes-Benz C-Class 2024',
    brand: 'Mercedes-Benz',
    category: 'luxury',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=1200&q=80',
        alt: 'Silver Mercedes-Benz C-Class luxury sedan',
      },
      {
        src: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=1200&q=80',
        alt: 'Front view of a Mercedes-Benz C-Class at dusk',
      },
      {
        src: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80',
        alt: 'Luxury leather interior of the Mercedes C-Class',
      },
    ],
    pricePerDay: 900,
    tieredPricing: { days1to3: 900, days4to7: 830, days8plus: 750 },
    transmission: 'automatic',
    fuel: 'diesel',
    seats: 5,
    doors: 4,
    luggage: 3,
    ac: true,
    year: 2024,
    featured: true,
    available: true,
    description:
      'Arrive in style. The Mercedes-Benz C-Class combines German engineering with elegant comfort — ideal for business trips, weddings, and special occasions in Casablanca.',
    highlights: [
      'Premium leather interior',
      'Smooth automatic transmission',
      'Advanced driver-assistance & safety',
    ],
  },
  {
    id: 'car-04',
    slug: 'rent-hyundai-tucson-casablanca',
    name: 'Hyundai Tucson 2023',
    brand: 'Hyundai',
    category: 'suv',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
        alt: 'Grey Hyundai Tucson SUV on a coastal road',
      },
      {
        src: 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80',
        alt: 'Hyundai Tucson parked in front of a modern building',
      },
    ],
    pricePerDay: 450,
    tieredPricing: { days1to3: 450, days4to7: 410, days8plus: 370 },
    transmission: 'automatic',
    fuel: 'hybrid',
    seats: 5,
    doors: 5,
    luggage: 4,
    ac: true,
    year: 2023,
    featured: false,
    available: true,
    description:
      'A modern hybrid SUV with generous space and low running costs. The Hyundai Tucson is a comfortable choice for families and longer road trips.',
    highlights: [
      'Hybrid engine = excellent fuel economy',
      'Roomy 5-seat cabin',
      'Large panoramic touchscreen',
    ],
  },
  {
    id: 'car-05',
    slug: 'rent-peugeot-208-casablanca',
    name: 'Peugeot 208 2023',
    brand: 'Peugeot',
    category: 'economy',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80',
        alt: 'Blue Peugeot 208 economy car in the city',
      },
      {
        src: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
        alt: 'Rear view of a Peugeot 208 hatchback',
      },
    ],
    pricePerDay: 240,
    tieredPricing: { days1to3: 240, days4to7: 215, days8plus: 195 },
    transmission: 'manual',
    fuel: 'petrol',
    seats: 5,
    doors: 5,
    luggage: 2,
    ac: true,
    year: 2023,
    featured: false,
    available: true,
    description:
      'Stylish French design meets everyday practicality. The Peugeot 208 is a refined economy hatchback that feels a class above its price.',
    highlights: [
      'Distinctive i-Cockpit dashboard',
      'Comfortable and quiet ride',
      'Low fuel consumption',
    ],
  },
  {
    id: 'car-06',
    slug: 'rent-range-rover-evoque-casablanca',
    name: 'Range Rover Evoque 2024',
    brand: 'Land Rover',
    category: 'luxury',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
        alt: 'Black Range Rover Evoque luxury SUV',
      },
      {
        src: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
        alt: 'Range Rover Evoque parked by the ocean',
      },
    ],
    pricePerDay: 1200,
    tieredPricing: { days1to3: 1200, days4to7: 1100, days8plus: 990 },
    transmission: 'automatic',
    fuel: 'diesel',
    seats: 5,
    doors: 5,
    luggage: 3,
    ac: true,
    year: 2024,
    featured: true,
    available: true,
    description:
      'The Range Rover Evoque is a statement of premium comfort and capability. Perfect for those who want a commanding drive with unmistakable style.',
    highlights: [
      'Premium British luxury SUV',
      'All-terrain capability',
      'Panoramic roof & premium sound',
    ],
  },
  {
    id: 'car-07',
    slug: 'rent-dacia-lodgy-7-seater-casablanca',
    name: 'Dacia Lodgy 7-Seater 2023',
    brand: 'Dacia',
    category: 'van',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80',
        alt: 'Dacia Lodgy 7-seater family van interior',
      },
      {
        src: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80',
        alt: 'Dacia Lodgy people carrier parked outside',
      },
    ],
    pricePerDay: 480,
    tieredPricing: { days1to3: 480, days4to7: 440, days8plus: 400 },
    transmission: 'manual',
    fuel: 'diesel',
    seats: 7,
    doors: 5,
    luggage: 5,
    ac: true,
    year: 2023,
    featured: false,
    available: true,
    description:
      'Travelling as a group? The Dacia Lodgy seats seven with plenty of luggage space — the smart, economical choice for families and small tour groups.',
    highlights: [
      'True 7-seater with 3 rows',
      'Huge luggage capacity',
      'Economical diesel engine',
    ],
  },
  {
    id: 'car-08',
    slug: 'rent-mercedes-vito-van-casablanca',
    name: 'Mercedes-Benz Vito 2024',
    brand: 'Mercedes-Benz',
    category: 'van',
    images: [
      {
        src: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
        alt: 'Mercedes-Benz Vito passenger van in white',
      },
      {
        src: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80',
        alt: 'Spacious interior of the Mercedes Vito minibus',
      },
    ],
    pricePerDay: 750,
    tieredPricing: { days1to3: 750, days4to7: 690, days8plus: 620 },
    transmission: 'automatic',
    fuel: 'diesel',
    seats: 8,
    doors: 5,
    luggage: 6,
    ac: true,
    year: 2024,
    featured: false,
    available: true,
    description:
      'The Mercedes-Benz Vito is our premium 8-seater — ideal for airport group transfers, corporate travel, and comfortable long-distance journeys with the whole team.',
    highlights: [
      'Comfortable 8-passenger seating',
      'Automatic transmission',
      'Ample luggage space for airport runs',
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  Helper functions — you usually do not need to edit anything below here.    */
/* -------------------------------------------------------------------------- */

/** Return every car (optionally only the available ones). */
export function getAllCars(onlyAvailable = false): Car[] {
  return onlyAvailable ? cars.filter((c) => c.available) : cars;
}

/** Find a single car by its URL slug. Returns undefined if not found. */
export function getCarBySlug(slug: string): Car | undefined {
  return cars.find((c) => c.slug === slug);
}

/** Cars flagged as featured (for the homepage). */
export function getFeaturedCars(): Car[] {
  return cars.filter((c) => c.featured && c.available);
}

/** Cars in the same category, excluding the given slug (for "related cars"). */
export function getRelatedCars(slug: string, limit = 3): Car[] {
  const current = getCarBySlug(slug);
  if (!current) return [];
  return cars
    .filter((c) => c.slug !== slug && c.category === current.category && c.available)
    .slice(0, limit);
}

/** All distinct categories present in the fleet. */
export function getCategories(): Car['category'][] {
  return Array.from(new Set(cars.map((c) => c.category)));
}
