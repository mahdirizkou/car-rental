import { NextResponse, type NextRequest } from 'next/server';
import { isCarAvailable, getNextAvailableDate } from '@/lib/availability';
import { availabilityQuerySchema } from '@/lib/validation';
import { getDefaultAgencyId } from '@/lib/tenant';

/**
 * GET /api/availability?carId=…&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 *
 * Public endpoint used by the booking modal to check a car's real availability
 * for the chosen dates before the visitor is sent to WhatsApp. Returns:
 *   { available: boolean, nextAvailableDate: string | null }
 * `nextAvailableDate` (ISO yyyy-mm-dd) is set when the dates are taken, so the
 * UI can suggest when the car frees up.
 */
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const parsed = availabilityQuerySchema.safeParse({
    carId: params.get('carId'),
    startDate: params.get('startDate'),
    endDate: params.get('endDate'),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
  }

  const { carId, startDate, endDate } = parsed.data;

  try {
    // Phase 1: default agency. Phase 6 resolves the agency from the public URL slug.
    const agencyId = await getDefaultAgencyId();
    const available = await isCarAvailable(agencyId, carId, startDate, endDate);
    const nextDate = available
      ? null
      : await getNextAvailableDate(agencyId, carId, startDate, endDate);

    return NextResponse.json({
      available,
      nextAvailableDate: nextDate ? nextDate.toISOString().slice(0, 10) : null,
    });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
