import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { leadSchema } from '@/lib/validation';
import { getDefaultAgencyId } from '@/lib/tenant';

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

  // Phase 1: default agency. Phase 6 resolves the agency from the public URL slug.
  const agencyId = await getDefaultAgencyId();
  await prisma.lead.create({
    data: {
      agencyId,
      carName: parsed.data.carName,
      location: parsed.data.location,
    },
  });

  return NextResponse.json({ ok: true });
}
