import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import { betaTool } from '@anthropic-ai/sdk/helpers/beta/json-schema';
import { prisma } from '@/lib/db';
import { tenantDb } from '@/lib/tenant';
import { calculateDays, rateForDays, formatPrice } from '@/lib/pricing';
import {
  isCarAvailable,
  getNextAvailableDate,
  findAvailableCars,
} from '@/lib/availability';
import { revalidateCarPages, revalidateAdmin } from '@/lib/revalidate';

/**
 * =============================================================================
 * AI RECEPTIONIST (WhatsApp)
 * =============================================================================
 * Answers customers on WhatsApp, checks REAL availability by dates, quotes
 * prices with the exact site pricing logic, and creates PENDING bookings. It
 * never invents prices or availability — every fact comes from a tool backed by
 * Prisma + lib/availability + lib/pricing.
 * =============================================================================
 */

const MODEL = 'claude-sonnet-4-6';
const HISTORY_LIMIT = 20;
const MAX_TOOL_ITERATIONS = 8;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isValidDate = (s: unknown): s is string =>
  typeof s === 'string' && DATE_RE.test(s) && !Number.isNaN(new Date(s).getTime());

/** Resolve a car by slug OR id, scoped to the agency (the agent may pass either). */
async function resolveCar(agencyId: string, slugOrId: string) {
  return tenantDb(agencyId).car.findFirst({
    where: { OR: [{ id: slugOrId }, { slug: slugOrId }] },
  });
}

function tierTable(car: {
  priceDays1to3: number;
  priceDays4to7: number;
  priceDays8plus: number;
}) {
  return {
    days1to3: car.priceDays1to3,
    days4to7: car.priceDays4to7,
    days8plus: car.priceDays8plus,
  };
}

/**
 * Build the tool set for one conversation. The agencyId and the customer's phone
 * are captured in the closure (never trusted from tool input): every tool query
 * is scoped to this agency, and bookings use this phone.
 */
function buildTools(agencyId: string, phone: string, currency: string) {
  const listAvailableCars = betaTool({
    name: 'list_available_cars',
    description:
      'List cars that are free to rent for the given date range. Optionally filter by category. Returns name, category, seats, transmission and price per day. Use this when the customer asks what is available.',
    inputSchema: {
      type: 'object',
      properties: {
        startDate: { type: 'string', description: 'Pickup date, format YYYY-MM-DD' },
        endDate: { type: 'string', description: 'Return date, format YYYY-MM-DD' },
        category: {
          type: 'string',
          enum: ['economy', 'suv', 'luxury', 'van'],
          description: 'Optional category filter',
        },
      },
      required: ['startDate', 'endDate'],
      additionalProperties: false,
    },
    run: async (input: {
      startDate: string;
      endDate: string;
      category?: string;
    }) => {
      if (!isValidDate(input.startDate) || !isValidDate(input.endDate))
        return 'Invalid dates. Ask the customer for pickup and return dates as YYYY-MM-DD.';
      if (input.endDate < input.startDate)
        return 'Return date must be on or after the pickup date.';
      const cars = await findAvailableCars(
        agencyId,
        input.startDate,
        input.endDate,
        input.category,
      );
      if (cars.length === 0)
        return 'No cars are available for those dates' +
          (input.category ? ` in the ${input.category} category.` : '.');
      const days = calculateDays(input.startDate, input.endDate);
      return JSON.stringify(
        cars.map((c) => ({
          name: c.name,
          slug: c.slug,
          category: c.category,
          seats: c.seats,
          transmission: c.transmission,
          pricePerDay: `${rateForDays(tierTable(c), days)} ${currency}`,
        })),
      );
    },
  });

  const checkAvailability = betaTool({
    name: 'check_availability',
    description:
      'Check whether one specific car is free for a date range. Returns available true/false and, if taken, the next date it frees up.',
    inputSchema: {
      type: 'object',
      properties: {
        car: { type: 'string', description: 'Car slug or id' },
        startDate: { type: 'string', description: 'Pickup date, YYYY-MM-DD' },
        endDate: { type: 'string', description: 'Return date, YYYY-MM-DD' },
      },
      required: ['car', 'startDate', 'endDate'],
      additionalProperties: false,
    },
    run: async (input: { car: string; startDate: string; endDate: string }) => {
      if (!isValidDate(input.startDate) || !isValidDate(input.endDate))
        return 'Invalid dates (use YYYY-MM-DD).';
      const car = await resolveCar(agencyId, input.car);
      if (!car) return 'Car not found.';
      if (!car.available) return `The ${car.name} is currently out of service.`;
      const free = await isCarAvailable(agencyId, car.id, input.startDate, input.endDate);
      if (free) return JSON.stringify({ car: car.name, available: true });
      const next = await getNextAvailableDate(agencyId, car.id, input.startDate, input.endDate);
      return JSON.stringify({
        car: car.name,
        available: false,
        nextAvailableDate: next ? next.toISOString().slice(0, 10) : null,
      });
    },
  });

  const getPriceQuote = betaTool({
    name: 'get_price_quote',
    description:
      'Get the exact price quote for renting a car over a date range: number of days, the daily rate tier, and the total. Always use this for prices — never estimate.',
    inputSchema: {
      type: 'object',
      properties: {
        car: { type: 'string', description: 'Car slug or id' },
        startDate: { type: 'string', description: 'Pickup date, YYYY-MM-DD' },
        endDate: { type: 'string', description: 'Return date, YYYY-MM-DD' },
      },
      required: ['car', 'startDate', 'endDate'],
      additionalProperties: false,
    },
    run: async (input: { car: string; startDate: string; endDate: string }) => {
      if (!isValidDate(input.startDate) || !isValidDate(input.endDate))
        return 'Invalid dates (use YYYY-MM-DD).';
      if (input.endDate < input.startDate)
        return 'Return date must be on or after the pickup date.';
      const car = await resolveCar(agencyId, input.car);
      if (!car) return 'Car not found.';
      const days = calculateDays(input.startDate, input.endDate);
      const rate = rateForDays(tierTable(car), days);
      const total = days * rate;
      return JSON.stringify({
        car: car.name,
        days,
        dailyRate: `${rate} ${currency}`,
        total: `${formatPrice(total, currency)}`,
      });
    },
  });

  const createBooking = betaTool({
    name: 'create_booking',
    description:
      "Create a booking for the customer. Only call this after you have the customer's name and confirmed pickup/return dates, and after confirming the summary with them. The booking is created as PENDING for a human to confirm. The phone number is taken automatically from the WhatsApp chat.",
    inputSchema: {
      type: 'object',
      properties: {
        car: { type: 'string', description: 'Car slug or id' },
        customerName: { type: 'string', description: "The customer's full name" },
        startDate: { type: 'string', description: 'Pickup date, YYYY-MM-DD' },
        endDate: { type: 'string', description: 'Return date, YYYY-MM-DD' },
        notes: { type: 'string', description: 'Optional notes (e.g. child seat)' },
      },
      required: ['car', 'customerName', 'startDate', 'endDate'],
      additionalProperties: false,
    },
    run: async (input: {
      car: string;
      customerName: string;
      startDate: string;
      endDate: string;
      notes?: string;
    }) => {
      if (!isValidDate(input.startDate) || !isValidDate(input.endDate))
        return 'Invalid dates (use YYYY-MM-DD).';
      if (input.endDate < input.startDate)
        return 'Return date must be on or after the pickup date.';
      const car = await resolveCar(agencyId, input.car);
      if (!car) return 'Car not found.';
      if (!car.available) return `The ${car.name} is currently out of service.`;

      const days = calculateDays(input.startDate, input.endDate);
      const rate = rateForDays(tierTable(car), days);

      try {
        await prisma.$transaction(async (tx) => {
          // Re-check availability inside the transaction (race-safe).
          const free = await isCarAvailable(agencyId, car.id, input.startDate, input.endDate, {
            client: tx,
          });
          if (!free) throw new Error('CONFLICT');
          await tx.booking.create({
            data: {
              agencyId,
              carId: car.id,
              customerName: input.customerName,
              phone,
              startDate: new Date(input.startDate),
              endDate: new Date(input.endDate),
              totalPrice: days * rate,
              status: 'pending',
              source: 'whatsapp_ai',
              notes: input.notes?.trim() || null,
            },
          });
        });
      } catch (e) {
        if (e instanceof Error && e.message === 'CONFLICT') {
          const next = await getNextAvailableDate(agencyId, car.id, input.startDate, input.endDate);
          return JSON.stringify({
            booked: false,
            reason: 'just_taken',
            nextAvailableDate: next ? next.toISOString().slice(0, 10) : null,
          });
        }
        throw e;
      }

      // Reflect the new booking on the public site + admin immediately.
      revalidateCarPages(car.slug);
      revalidateAdmin();

      return JSON.stringify({
        booked: true,
        status: 'pending',
        car: car.name,
        customerName: input.customerName,
        days,
        total: `${formatPrice(days * rate, currency)}`,
      });
    },
  });

  return [listAvailableCars, checkAvailability, getPriceQuote, createBooking];
}

/** Minimal agency context the receptionist needs (resolved per webhook call). */
export interface AgencyContext {
  id: string;
  name: string;
  city: string | null;
  country: string | null;
  currency: string;
}

/** The receptionist system prompt, grounded in the agency's real config. */
function systemPrompt(agency: AgencyContext): string {
  const location = [agency.city, agency.country].filter(Boolean).join(', ');
  const today = new Date().toISOString().slice(0, 10);
  return `You are the friendly WhatsApp receptionist for ${agency.name}${location ? `, a car rental agency in ${location}` : ', a car rental agency'}. Today's date is ${today}. Prices are in ${agency.currency}.

Ask the customer for their preferred pickup / drop-off location when relevant.

LANGUAGE: Reply in the SAME language the customer uses — French, Arabic, Moroccan Darija (often written in Latin letters, e.g. "wach kayn chi tomobil dispo?"), or English. Match their language and tone naturally.

RULES:
- NEVER invent prices, availability, or car details. Always use your tools to get real data. If a tool says a car is unavailable, tell the customer honestly and offer alternatives (use list_available_cars).
- To make a booking you must first collect: the customer's name, the pickup date, and the return date. Ask for whatever is missing.
- Before creating a booking, show the customer a short summary (car, dates, total price from get_price_quote) and get their agreement.
- Every booking you create is PENDING. After creating it, tell the customer their request is received and a team member will confirm shortly.
- Keep replies short and clear — this is WhatsApp. Use dates in a friendly format when talking to the customer, but pass YYYY-MM-DD to tools.
- Stay on topic (car rental bookings and questions). For anything unusual — payment disputes, accidents, damage, refunds, special discounts, complaints — do NOT improvise; tell the customer a human colleague will follow up, and stop.
- Be honest: if you are unsure or a tool fails, say a colleague will follow up rather than guessing.`;
}

/**
 * Run the receptionist for one inbound message. Loads recent history, runs the
 * tool loop, persists both sides of the exchange, and returns the reply text.
 * Callers send the returned text back over WhatsApp.
 */
export async function runReceptionist(
  agency: AgencyContext,
  phone: string,
  userText: string,
  profileName?: string,
): Promise<string> {
  const agencyId = agency.id;
  // Load or create the conversation + recent history. Do this BEFORE anything
  // else so the inbound message is always logged, even if the assistant is down.
  const conversation = await prisma.conversation.upsert({
    where: { agencyId_phone: { agencyId, phone } },
    create: { agencyId, phone, customerName: profileName ?? null },
    update: profileName ? { customerName: profileName } : {},
  });

  const history = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: 'desc' },
    take: HISTORY_LIMIT,
    select: { role: true, content: true },
  });
  history.reverse();

  const messages: Anthropic.Beta.BetaMessageParam[] = history.map((m) => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: m.content,
  }));
  messages.push({ role: 'user', content: userText });

  // Persist the inbound message right away.
  await prisma.message.create({
    data: { conversationId: conversation.id, role: 'user', content: userText },
  });

  // Compose the reply. If the assistant isn't configured, fall back gracefully
  // (still logged below) so the customer always gets an acknowledgement.
  const apiKey = process.env.ANTHROPIC_API_KEY;
  let replyText = '';

  if (!apiKey) {
    console.error('[agent] ANTHROPIC_API_KEY not set');
  } else {
    const client = new Anthropic({ apiKey });
    try {
    const final = await client.beta.messages.toolRunner({
      model: MODEL,
      max_tokens: 1024,
      system: systemPrompt(agency),
      tools: buildTools(agencyId, phone, agency.currency),
      messages,
      max_iterations: MAX_TOOL_ITERATIONS,
    });

    replyText = final.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim();
    } catch (e) {
      console.error('[agent] model error', e);
      replyText = '';
    }
  }

  if (!replyText) {
    replyText =
      'Thanks for your message! A team member will get back to you very shortly.';
  }

  await prisma.message.create({
    data: { conversationId: conversation.id, role: 'assistant', content: replyText },
  });

  return replyText;
}

/**
 * Simple per-phone rate limit: max `limit` inbound messages in the last
 * `windowSec` seconds (counted from the DB). Returns true if the limit is
 * exceeded and the message should be dropped.
 */
export async function isRateLimited(
  agencyId: string,
  phone: string,
  limit = 12,
  windowSec = 60,
): Promise<boolean> {
  const conversation = await prisma.conversation.findUnique({
    where: { agencyId_phone: { agencyId, phone } },
  });
  if (!conversation) return false;
  const since = new Date(Date.now() - windowSec * 1000);
  const count = await prisma.message.count({
    where: { conversationId: conversation.id, role: 'user', createdAt: { gte: since } },
  });
  return count >= limit;
}

/**
 * Count the AI receptionist replies (assistant messages) this agency has sent
 * since the start of the current calendar month — used to enforce the plan's
 * monthly AI message cap. Messages are scoped through their agency's
 * conversations (Message has no direct agencyId).
 */
export async function countAiMessagesThisPeriod(agencyId: string): Promise<number> {
  const now = new Date();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  return prisma.message.count({
    where: {
      role: 'assistant',
      createdAt: { gte: monthStart },
      conversation: { agencyId },
    },
  });
}
