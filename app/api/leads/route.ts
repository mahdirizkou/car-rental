import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { leadSchema } from '@/lib/validation';
import { getDefaultAgencyId, getAgencyBySlug } from '@/lib/tenant';

/**
 * POST /api/leads — log a WhatsApp click lead.
 *
 * Called (fire-and-forget) by lib/analytics.trackWhatsAppClick just before a
 * visitor is sent to WhatsApp, so the admin dashboard can compare click leads
 * against confirmed bookings. Public endpoint: it only accepts two short,
 * validated strings and stores nothing personal.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  // Resolve the agency from the storefront slug when provided; else the default
  // agency (the marketing site). Unknown slug → ignore rather than mis-attribute.
  let agencyId: string;
  if (parsed.data.slug) {
    const agency = await getAgencyBySlug(parsed.data.slug);
    if (!agency) return NextResponse.json({ ok: true });
    agencyId = agency.id;
  } else {
    agencyId = await getDefaultAgencyId();
  }

  await prisma.lead.create({
    data: {
      agencyId,
      carName: parsed.data.carName,
      location: parsed.data.location,
    },
  });

  return NextResponse.json({ ok: true });
}
