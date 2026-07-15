/**
 * =============================================================================
 * SITE CONFIGURATION — EDIT THIS FILE TO CUSTOMIZE YOUR BUSINESS DETAILS
 * =============================================================================
 * This is the single source of truth for your company name, contact info,
 * WhatsApp number, address, opening hours, and social links. Change values
 * here and they update everywhere on the site (header, footer, SEO, schema).
 *
 * The WhatsApp number and site URL come from environment variables so they can
 * differ between local development and production. See `.env.local.example`.
 * =============================================================================
 */

export const siteConfig = {
  /** Your brand / company name. Appears in the logo, titles, and schema. */
  brand: 'Atlas Car Rental',

  /** One-line tagline used in the hero and meta descriptions. */
  tagline: 'Affordable car rental in Casablanca — book in seconds on WhatsApp',

  /** The city you primarily operate in (used throughout copy + local SEO). */
  city: 'Casablanca',
  country: 'Morocco',

  /** Currency shown next to prices. Change to "€", "$", "AED", etc. */
  currency: 'MAD',

  /**
   * WhatsApp number in FULL international format, digits only (no +, no spaces).
   * Set NEXT_PUBLIC_WHATSAPP_NUMBER in your .env.local. The value below is a
   * fallback used only if the env var is missing.
   */
  whatsappNumber:
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, '') || '212600000000',

  /** Human-friendly phone number for tel: links and display. */
  phone: '+212 600 000 000',

  /** Contact email. */
  email: 'bookings@atlascarrental.com',

  /** Physical address — keep this consistent everywhere (NAP for local SEO). */
  address: {
    street: '123 Boulevard Mohammed V',
    city: 'Casablanca',
    postalCode: '20250',
    country: 'Morocco',
    /** Latitude / longitude for LocalBusiness schema + map. */
    latitude: 33.5731,
    longitude: -7.5898,
  },

  /**
   * Google Maps embed URL for the contact page. To get yours:
   * Google Maps → find your business → Share → Embed a map → copy the src.
   * The default below centers on Casablanca.
   */
  googleMapsEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d13277.35!2d-7.5898!3d33.5731!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzPCsDM0JzIzLjIiTiA3wrAzNScyMy4zIlc!5e0!3m2!1sen!2sma!4v1700000000000',

  /** Opening hours — used for display and LocalBusiness schema. */
  openingHours: [
    { day: 'Monday', open: '08:00', close: '20:00' },
    { day: 'Tuesday', open: '08:00', close: '20:00' },
    { day: 'Wednesday', open: '08:00', close: '20:00' },
    { day: 'Thursday', open: '08:00', close: '20:00' },
    { day: 'Friday', open: '08:00', close: '20:00' },
    { day: 'Saturday', open: '09:00', close: '18:00' },
    { day: 'Sunday', open: '09:00', close: '14:00' },
  ],

  /** Social media links. Leave a value empty ('') to hide that icon. */
  social: {
    facebook: 'https://facebook.com/',
    instagram: 'https://instagram.com/',
    twitter: '',
    tiktok: '',
  },

  /**
   * Public site URL (no trailing slash). Set NEXT_PUBLIC_SITE_URL in .env.local.
   * Used for canonical URLs, sitemap.xml, and Open Graph tags.
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
    'https://www.atlascarrental.com',

  /** Default social share image (place a 1200x630 image in /public). */
  ogImage: '/og-image.jpg',

  /** Pickup / drop-off locations offered in the booking form dropdown. */
  locations: [
    'Office (Downtown Casablanca)',
    'Mohammed V Airport (CMN)',
    'Hotel Delivery',
    'Casablanca Train Station',
  ] as const,

  /** Rental conditions shown on every car detail page. */
  rentalConditions: {
    minAge: 21,
    minLicenseYears: 1,
    deposit: 3000, // in `currency`
    mileagePolicy: 'Unlimited mileage on all rentals',
    fuelPolicy: 'Full-to-full: return with a full tank',
  },
} as const;

export type SiteConfig = typeof siteConfig;
