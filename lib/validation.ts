import { z } from 'zod';

/**
 * -----------------------------------------------------------------------------
 * ZOD SCHEMAS (admin forms & API payloads)
 * -----------------------------------------------------------------------------
 * SQLite stores category/transmission/fuel/status as plain strings; these
 * schemas are the single source of truth for which values are allowed.
 * -----------------------------------------------------------------------------
 */

export const carCategories = ['economy', 'suv', 'luxury', 'van'] as const;
export const transmissions = ['manual', 'automatic'] as const;
export const fuelTypes = ['petrol', 'diesel', 'hybrid', 'electric'] as const;
export const bookingStatuses = ['pending', 'confirmed', 'completed', 'cancelled'] as const;
export type BookingStatus = (typeof bookingStatuses)[number];

const imageSchema = z.object({
  src: z.string().min(1, 'Image URL is required'),
  altEn: z.string().min(1, 'English alt text is required'),
  altFr: z.string().min(1, 'French alt text is required'),
  altAr: z.string().min(1, 'Arabic alt text is required'),
});

export const carSchema = z.object({
  name: z.string().min(2, 'Name is required (min 2 characters)'),
  brand: z.string().min(1, 'Brand is required'),
  slug: z
    .string()
    .min(3, 'Slug is required (min 3 characters)')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase words separated by dashes'),
  category: z.enum(carCategories),
  transmission: z.enum(transmissions),
  fuel: z.enum(fuelTypes),
  seats: z.coerce.number().int().min(1).max(20),
  doors: z.coerce.number().int().min(2).max(6),
  luggage: z.coerce.number().int().min(0).max(20),
  year: z.coerce.number().int().min(1990).max(2100),
  ac: z.coerce.boolean(),
  pricePerDay: z.coerce.number().int().min(1, 'Price/day is required'),
  priceDays1to3: z.coerce.number().int().min(1, 'Tier price (1–3 days) is required'),
  priceDays4to7: z.coerce.number().int().min(1, 'Tier price (4–7 days) is required'),
  priceDays8plus: z.coerce.number().int().min(1, 'Tier price (8+ days) is required'),
  featured: z.coerce.boolean(),
  available: z.coerce.boolean(),
  descriptionEn: z.string().min(10, 'English description is required (min 10 chars)'),
  descriptionFr: z.string().min(10, 'French description is required (min 10 chars)'),
  descriptionAr: z.string().min(10, 'Arabic description is required (min 10 chars)'),
  // Highlights arrive as one-per-line textareas; empty lines are stripped.
  highlightsEn: z.array(z.string()).default([]),
  highlightsFr: z.array(z.string()).default([]),
  highlightsAr: z.array(z.string()).default([]),
  images: z.array(imageSchema).min(1, 'Add at least one image'),
});

export type CarInput = z.infer<typeof carSchema>;

export const bookingSchema = z
  .object({
    carId: z.string().min(1, 'Choose a car'),
    customerName: z.string().min(2, 'Customer name is required'),
    phone: z.string().min(5, 'Phone number is required'),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date is required'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'End date is required'),
    status: z.enum(bookingStatuses),
    notes: z.string().optional(),
  })
  .refine((b) => b.endDate >= b.startDate, {
    message: 'End date must be after the start date',
    path: ['endDate'],
  });

export type BookingInput = z.infer<typeof bookingSchema>;

export const leadSchema = z.object({
  carName: z.string().min(1).max(120),
  location: z.string().min(1).max(60),
  // Optional public agency slug — scopes the lead to that agency's storefront.
  slug: z.string().trim().max(64).optional(),
});

/** Query params for the public availability check (GET /api/availability). */
export const availabilityQuerySchema = z
  .object({
    carId: z.string().min(1),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid start date'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid end date'),
  })
  .refine((q) => q.endDate >= q.startDate, {
    message: 'End date must be after the start date',
    path: ['endDate'],
  });

/* -------------------------------------------------------------------------- */
/*                              AUTH & ACCOUNTS (v3)                           */
/* -------------------------------------------------------------------------- */

const emailField = z.string().trim().toLowerCase().email('Enter a valid email');
const passwordField = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(200, 'Password is too long');

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
});

export const signupSchema = z.object({
  agencyName: z.string().trim().min(2, 'Agency name is required'),
  name: z.string().trim().max(120).optional(),
  email: emailField,
  password: passwordField,
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Invalid reset link'),
  password: passwordField,
});

export const inviteSchema = z.object({
  email: emailField,
  role: z.enum(['STAFF', 'OWNER']).default('STAFF'),
});

export const acceptInviteSchema = z.object({
  token: z.string().min(10, 'Invalid invite link'),
  name: z.string().trim().max(120).optional(),
  password: passwordField,
});

/** Per-agency WhatsApp receptionist config (dashboard settings form). */
export const whatsappConfigSchema = z.object({
  phoneNumberId: z.string().trim().max(64).optional().default(''),
  verifyToken: z.string().trim().max(128).optional().default(''),
  // Secrets: blank means "leave the stored value unchanged".
  accessToken: z.string().trim().optional().default(''),
  appSecret: z.string().trim().optional().default(''),
  enabled: z.coerce.boolean().default(false),
});

/** Flatten zod issues into { fieldPath: message } for form display. */
export function zodErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_form';
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
