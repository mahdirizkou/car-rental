import 'server-only';
import Groq from 'groq-sdk';
import { prisma } from '@/lib/db';
import { siteConfig } from '@/data/config';
import { calculateDays, rateForDays, formatPrice } from '@/lib/pricing';
import {
  isCarAvailable,
  getNextAvailableDate,
  findAvailableCars,
} from '@/lib/availability';
import { pick } from '@/i18n';
import { revalidateCarPages, revalidateAdmin } from '@/lib/revalidate';

/**
 * =============================================================================
 * AI RECEPTIONIST (WhatsApp) — Groq edition
 * =============================================================================
 * Same logic as the Anthropic version, but uses the Groq API (OpenAI-compatible
 * tool-calling) with a free-tier model. Swap MODEL below as needed.
 * =============================================================================
 */

const MODEL = 'llama-3.3-70b-versatile'; // free on Groq
const HISTORY_LIMIT = 20;
const MAX_TOOL_ITERATIONS = 8;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isValidDate = (s: unknown): s is string =>
  typeof s === 'string' && DATE_RE.test(s) && !Number.isNaN(new Date(s).getTime());

async function resolveCar(slugOrId: string) {
  return prisma.car.findFirst({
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

/* ------------------------------------------------------------------ */
/*  Tool definitions (OpenAI function-calling format used by Groq)     */
/* ------------------------------------------------------------------ */

const toolDefinitions: Groq.Chat.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'list_available_cars',
      description:
        'List cars that are free to rent for the given date range. Optionally filter by category.',
      parameters: {
        type: 'object',
        properties: {
          startDate: { type: 'string', description: 'Pickup date, YYYY-MM-DD' },
          endDate: { type: 'string', description: 'Return date, YYYY-MM-DD' },
          category: {
            type: 'string',
            enum: ['economy', 'suv', 'luxury', 'van'],
            description: 'Optional category filter',
          },
        },
        required: ['startDate', 'endDate'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'check_availability',
      description:
        'Check whether one specific car is free for a date range. Returns available true/false and next free date if taken.',
      parameters: {
        type: 'object',
        properties: {
          car: { type: 'string', description: 'Car slug or id' },
          startDate: { type: 'string', description: 'Pickup date, YYYY-MM-DD' },
          endDate: { type: 'string', description: 'Return date, YYYY-MM-DD' },
        },
        required: ['car', 'startDate', 'endDate'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_price_quote',
      description:
        'Get the exact price quote for renting a car over a date range. Always use this — never estimate prices.',
      parameters: {
        type: 'object',
        properties: {
          car: { type: 'string', description: 'Car slug or id' },
          startDate: { type: 'string', description: 'Pickup date, YYYY-MM-DD' },
          endDate: { type: 'string', description: 'Return date, YYYY-MM-DD' },
        },
        required: ['car', 'startDate', 'endDate'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_booking',
      description:
        "Create a PENDING booking. Only call after collecting customer name, dates, and confirming summary. Phone is taken from the chat automatically.",
      parameters: {
        type: 'object',
        properties: {
          car: { type: 'string', description: 'Car slug or id' },
          customerName: { type: 'string', description: "Customer's full name" },
          startDate: { type: 'string', description: 'Pickup date, YYYY-MM-DD' },
          endDate: { type: 'string', description: 'Return date, YYYY-MM-DD' },
          notes: { type: 'string', description: 'Optional notes (e.g. child seat)' },
        },
        required: ['car', 'customerName', 'startDate', 'endDate'],
      },
    },
  },
];

/* ------------------------------------------------------------------ */
/*  Tool runners                                                       */
/* ------------------------------------------------------------------ */

async function runTool(
  name: string,
  args: Record<string, unknown>,
  phone: string,
): Promise<string> {
  const currency = siteConfig.currency;

  switch (name) {
    case 'list_available_cars': {
      const { startDate, endDate, category } = args as {
        startDate: string;
        endDate: string;
        category?: string;
      };
      if (!isValidDate(startDate) || !isValidDate(endDate))
        return 'Invalid dates. Ask the customer for pickup and return dates as YYYY-MM-DD.';
      if (endDate < startDate)
        return 'Return date must be on or after the pickup date.';
      const cars = await findAvailableCars(startDate, endDate, category);
      if (cars.length === 0)
        return (
          'No cars are available for those dates' +
          (category ? ` in the ${category} category.` : '.')
        );
      const days = calculateDays(startDate, endDate);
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
    }

    case 'check_availability': {
      const { car: carRef, startDate, endDate } = args as {
        car: string;
        startDate: string;
        endDate: string;
      };
      if (!isValidDate(startDate) || !isValidDate(endDate))
        return 'Invalid dates (use YYYY-MM-DD).';
      const car = await resolveCar(carRef);
      if (!car) return 'Car not found.';
      if (!car.available) return `The ${car.name} is currently out of service.`;
      const free = await isCarAvailable(car.id, startDate, endDate);
      if (free) return JSON.stringify({ car: car.name, available: true });
      const next = await getNextAvailableDate(car.id, startDate, endDate);
      return JSON.stringify({
        car: car.name,
        available: false,
        nextAvailableDate: next ? next.toISOString().slice(0, 10) : null,
      });
    }

    case 'get_price_quote': {
      const { car: carRef, startDate, endDate } = args as {
        car: string;
        startDate: string;
        endDate: string;
      };
      if (!isValidDate(startDate) || !isValidDate(endDate))
        return 'Invalid dates (use YYYY-MM-DD).';
      if (endDate < startDate)
        return 'Return date must be on or after the pickup date.';
      const car = await resolveCar(carRef);
      if (!car) return 'Car not found.';
      const days = calculateDays(startDate, endDate);
      const rate = rateForDays(tierTable(car), days);
      const total = days * rate;
      return JSON.stringify({
        car: car.name,
        days,
        dailyRate: `${rate} ${currency}`,
        total: `${formatPrice(total, currency)}`,
      });
    }

    case 'create_booking': {
      const { car: carRef, customerName, startDate, endDate, notes } = args as {
        car: string;
        customerName: string;
        startDate: string;
        endDate: string;
        notes?: string;
      };
      if (!isValidDate(startDate) || !isValidDate(endDate))
        return 'Invalid dates (use YYYY-MM-DD).';
      if (endDate < startDate)
        return 'Return date must be on or after the pickup date.';
      const car = await resolveCar(carRef);
      if (!car) return 'Car not found.';
      if (!car.available) return `The ${car.name} is currently out of service.`;

      const days = calculateDays(startDate, endDate);
      const rate = rateForDays(tierTable(car), days);

      try {
        await prisma.$transaction(async (tx) => {
          const free = await isCarAvailable(car.id, startDate, endDate, {
            client: tx,
          });
          if (!free) throw new Error('CONFLICT');
          await tx.booking.create({
            data: {
              carId: car.id,
              customerName,
              phone,
              startDate: new Date(startDate),
              endDate: new Date(endDate),
              totalPrice: days * rate,
              status: 'pending',
              source: 'whatsapp_ai',
              notes: notes?.trim() || null,
            },
          });
        });
      } catch (e) {
        if (e instanceof Error && e.message === 'CONFLICT') {
          const next = await getNextAvailableDate(car.id, startDate, endDate);
          return JSON.stringify({
            booked: false,
            reason: 'just_taken',
            nextAvailableDate: next ? next.toISOString().slice(0, 10) : null,
          });
        }
        throw e;
      }

      revalidateCarPages(car.slug);
      revalidateAdmin();

      return JSON.stringify({
        booked: true,
        status: 'pending',
        car: car.name,
        customerName,
        days,
        total: `${formatPrice(days * rate, currency)}`,
      });
    }

    default:
      return `Unknown tool: ${name}`;
  }
}

/* ------------------------------------------------------------------ */
/*  System prompt                                                      */
/* ------------------------------------------------------------------ */

function systemPrompt(): string {
  const locations = siteConfig.locations.map((l) => pick(l, 'en')).join(', ');
  const today = new Date().toISOString().slice(0, 10);
  return `You are the friendly WhatsApp receptionist for ${siteConfig.brand}, a car rental agency in ${siteConfig.city}, ${siteConfig.country}. Today's date is ${today}. Prices are in ${siteConfig.currency}.

Pickup / drop-off locations: ${locations}.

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

/* ------------------------------------------------------------------ */
/*  Main entry: run the receptionist with a tool loop                  */
/* ------------------------------------------------------------------ */

export async function runReceptionist(
  phone: string,
  userText: string,
  profileName?: string,
): Promise<string> {
  const conversation = await prisma.conversation.upsert({
    where: { phone },
    create: { phone, customerName: profileName ?? null },
    update: profileName ? { customerName: profileName } : {},
  });

  const history = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: 'desc' },
    take: HISTORY_LIMIT,
    select: { role: true, content: true },
  });
  history.reverse();

  const messages: Groq.Chat.ChatCompletionMessageParam[] = history.map((m) => ({
    role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
    content: m.content,
  }));
  messages.push({ role: 'user', content: userText });

  // Persist inbound message right away.
  await prisma.message.create({
    data: { conversationId: conversation.id, role: 'user', content: userText },
  });

  const apiKey = process.env.GROQ_API_KEY;
  let replyText = '';

  if (!apiKey) {
    console.error('[agent] GROQ_API_KEY not set');
  } else {
    const client = new Groq({ apiKey });

    try {
      // Tool loop: keep calling the model until it stops requesting tools.
      let iterations = 0;

      while (iterations < MAX_TOOL_ITERATIONS) {
        iterations++;

        const response = await client.chat.completions.create({
          model: MODEL,
          max_tokens: 1024,
          messages: [{ role: 'system', content: systemPrompt() }, ...messages],
          tools: toolDefinitions,
          tool_choice: 'auto',
        });

        const choice = response.choices[0];
        if (!choice?.message) break;

        const assistantMsg = choice.message;

        // Add assistant message to conversation for next iteration.
        messages.push(assistantMsg);

        // If no tool calls, we're done.
        if (!assistantMsg.tool_calls || assistantMsg.tool_calls.length === 0) {
          replyText = assistantMsg.content?.trim() || '';
          break;
        }

        // Execute each tool call and add results.
        for (const toolCall of assistantMsg.tool_calls) {
          const fnName = toolCall.function.name;
          let fnArgs: Record<string, unknown> = {};
          try {
            fnArgs = JSON.parse(toolCall.function.arguments || '{}');
          } catch {
            fnArgs = {};
          }

          const result = await runTool(fnName, fnArgs, phone);

          messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: result,
          });
        }
      }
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

export async function isRateLimited(
  phone: string,
  limit = 12,
  windowSec = 60,
): Promise<boolean> {
  const conversation = await prisma.conversation.findUnique({ where: { phone } });
  if (!conversation) return false;
  const since = new Date(Date.now() - windowSec * 1000);
  const count = await prisma.message.count({
    where: { conversationId: conversation.id, role: 'user', createdAt: { gte: since } },
  });
  return count >= limit;
}
