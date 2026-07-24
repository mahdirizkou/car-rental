import 'server-only';
import { Prisma } from '@prisma/client';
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

/** Public agency fields the storefront needs (resolved from the URL slug). */
export interface PublicAgency {
  id: string;
  slug: string;
  name: string;
  city: string | null;
  country: string | null;
  phone: string | null;
  email: string | null;
  defaultCurrency: string;
}

/**
 * Resolve an agency by its public URL slug. Returns null if it doesn't exist or
 * is suspended (suspended agencies' storefronts go dark). Used by the public
 * per-agency booking site at /{locale}/{slug}/…
 */
export async function getAgencyBySlug(slug: string): Promise<PublicAgency | null> {
  const agency = await prisma.agency.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      name: true,
      city: true,
      country: true,
      phone: true,
      email: true,
      defaultCurrency: true,
      suspended: true,
    },
  });
  if (!agency || agency.suspended) return null;
  const { suspended: _suspended, ...pub } = agency;
  return pub;
}

/**
 * =============================================================================
 * tenantDb(agencyId) — the enforced scoped-query helper
 * =============================================================================
 * The sanctioned way to read/update/delete tenant data. Every method injects
 * `where: { agencyId }`, so a call site physically cannot forget the scope. Pass
 * a transaction client as the 2nd arg to run inside a `$transaction`.
 *
 * CONVENTION (see V3_PLAN.md §4 / §8):
 *   - Filtered reads + bulk writes (findMany/findFirst/count/aggregate/
 *     updateMany/deleteMany) MUST go through tenantDb — never call
 *     `prisma.<car|booking|conversation|lead>.<same method>` directly.
 *   - `create` is already compile-time safe: `agencyId` is a REQUIRED column, so
 *     TypeScript rejects any create/upsert that omits it. Those stay explicit.
 *   - Compound-unique lookups (`agencyId_slug`, `agencyId_phone`) already embed
 *     agencyId in the key, so they may stay direct.
 *   - `Message` has no agencyId; it is reached only through an agency-scoped
 *     `Conversation`, so its queries are transitively scoped.
 *   - Superadmin + Stripe/WhatsApp webhooks resolve the agency explicitly and are
 *     the only sanctioned cross-tenant paths.
 * =============================================================================
 */

type TenantClient = typeof prisma | Prisma.TransactionClient;

export function tenantDb(agencyId: string, client: TenantClient = prisma) {
  const db = client;
  const scope = <W>(where: W | undefined) =>
    ({ ...(where ?? {}), agencyId } as W & { agencyId: string });

  return {
    car: {
      findMany: <T extends Prisma.CarFindManyArgs>(
        args?: Prisma.SelectSubset<T, Prisma.CarFindManyArgs>,
      ) => {
        const a = (args ?? {}) as Prisma.CarFindManyArgs;
        return db.car.findMany({ ...a, where: scope(a.where) }) as Prisma.PrismaPromise<
          Array<Prisma.CarGetPayload<T>>
        >;
      },
      findFirst: <T extends Prisma.CarFindFirstArgs>(
        args?: Prisma.SelectSubset<T, Prisma.CarFindFirstArgs>,
      ) => {
        const a = (args ?? {}) as Prisma.CarFindFirstArgs;
        return db.car.findFirst({ ...a, where: scope(a.where) }) as Prisma.PrismaPromise<Prisma.CarGetPayload<T> | null>;
      },
      count: (args?: Omit<Prisma.CarCountArgs, 'where'> & { where?: Prisma.CarWhereInput }) =>
        db.car.count({ ...args, where: scope(args?.where) }),
      updateMany: (args: Omit<Prisma.CarUpdateManyArgs, 'where'> & { where?: Prisma.CarWhereInput }) =>
        db.car.updateMany({ ...args, where: scope(args.where) }),
      deleteMany: (args?: Omit<Prisma.CarDeleteManyArgs, 'where'> & { where?: Prisma.CarWhereInput }) =>
        db.car.deleteMany({ ...args, where: scope(args?.where) }),
    },
    booking: {
      findMany: <T extends Prisma.BookingFindManyArgs>(
        args?: Prisma.SelectSubset<T, Prisma.BookingFindManyArgs>,
      ) => {
        const a = (args ?? {}) as Prisma.BookingFindManyArgs;
        return db.booking.findMany({ ...a, where: scope(a.where) }) as Prisma.PrismaPromise<
          Array<Prisma.BookingGetPayload<T>>
        >;
      },
      findFirst: <T extends Prisma.BookingFindFirstArgs>(
        args?: Prisma.SelectSubset<T, Prisma.BookingFindFirstArgs>,
      ) => {
        const a = (args ?? {}) as Prisma.BookingFindFirstArgs;
        return db.booking.findFirst({ ...a, where: scope(a.where) }) as Prisma.PrismaPromise<Prisma.BookingGetPayload<T> | null>;
      },
      count: (args?: Omit<Prisma.BookingCountArgs, 'where'> & { where?: Prisma.BookingWhereInput }) =>
        db.booking.count({ ...args, where: scope(args?.where) }),
      updateMany: (args: Omit<Prisma.BookingUpdateManyArgs, 'where'> & { where?: Prisma.BookingWhereInput }) =>
        db.booking.updateMany({ ...args, where: scope(args.where) }),
      deleteMany: (args?: Omit<Prisma.BookingDeleteManyArgs, 'where'> & { where?: Prisma.BookingWhereInput }) =>
        db.booking.deleteMany({ ...args, where: scope(args?.where) }),
    },
    conversation: {
      findFirst: <T extends Prisma.ConversationFindFirstArgs>(
        args?: Prisma.SelectSubset<T, Prisma.ConversationFindFirstArgs>,
      ) => {
        const a = (args ?? {}) as Prisma.ConversationFindFirstArgs;
        return db.conversation.findFirst({ ...a, where: scope(a.where) }) as Prisma.PrismaPromise<Prisma.ConversationGetPayload<T> | null>;
      },
      count: (args?: Omit<Prisma.ConversationCountArgs, 'where'> & { where?: Prisma.ConversationWhereInput }) =>
        db.conversation.count({ ...args, where: scope(args?.where) }),
    },
    lead: {
      findMany: <T extends Prisma.LeadFindManyArgs>(
        args?: Prisma.SelectSubset<T, Prisma.LeadFindManyArgs>,
      ) => {
        const a = (args ?? {}) as Prisma.LeadFindManyArgs;
        return db.lead.findMany({ ...a, where: scope(a.where) }) as Prisma.PrismaPromise<
          Array<Prisma.LeadGetPayload<T>>
        >;
      },
      count: (args?: Omit<Prisma.LeadCountArgs, 'where'> & { where?: Prisma.LeadWhereInput }) =>
        db.lead.count({ ...args, where: scope(args?.where) }),
    },
  };
}
