import 'server-only';
import { prisma } from '@/lib/db';

/**
 * =============================================================================
 * TENANT SCOPING (v3)
 * =============================================================================
 * Tenant isolation is the #1 rule: every tenant-owned query is scoped by
 * `agencyId`, and `agencyId` is ALWAYS derived server-side — from the session
 * (dashboard) or the resolved slug (public site / webhooks) — never from client
 * input. See V3_PLAN.md §4/§8.
 *
 * INTERIM BRIDGE (Phases 1–5): auth (Phase 2) and slug resolution (Phase 6) are
 * not wired yet, so call sites that will eventually derive a real agencyId use
 * `getDefaultAgencyId()` for now. This preserves v2's single-agency behaviour
 * (everything lives under the backfilled "default" agency) while the data layer
 * is already structurally scoped. Grep for `getDefaultAgencyId(` to find the
 * spots each later phase must replace with a session-/slug-derived id.
 *
 * The enforced `tenantDb()` query wrapper + the cross-tenant isolation test land
 * in Phase 3.
 * =============================================================================
 */

export const DEFAULT_AGENCY_SLUG = 'default';

let cachedDefaultAgencyId: string | null = null;

/**
 * Resolve the id of the backfilled "default" agency (memoised per process).
 * Interim bridge — see the module header. Throws if the default agency is
 * missing (run `npx tsx prisma/backfill-v3.ts` or `npm run db:seed`).
 */
export async function getDefaultAgencyId(): Promise<string> {
  if (cachedDefaultAgencyId) return cachedDefaultAgencyId;
  const agency = await prisma.agency.findUnique({
    where: { slug: DEFAULT_AGENCY_SLUG },
    select: { id: true },
  });
  if (!agency) {
    throw new Error(
      'Default agency not found. Run the v3 backfill (npx tsx prisma/backfill-v3.ts) or npm run db:seed.',
    );
  }
  cachedDefaultAgencyId = agency.id;
  return agency.id;
}
