# V3 Migration Plan — Multi-Tenant Car-Rental SaaS

Turning the single-agency v2 app into a multi-tenant SaaS where each buyer (a
car-rental agency owner) gets their own account, fleet, bookings, AI WhatsApp
receptionist, dashboard, and Stripe subscription.

This plan **extends** v2's patterns (Next.js 14 App Router, TS strict, Tailwind,
Prisma/Postgres, `jose` sessions, zod, the Anthropic WhatsApp agent). It does
not rewrite anything. Read this before touching code.

---

## 1. What v2 looks like today (baseline)

**Data model** (`prisma/schema.prisma`): `Car` → `CarImage[]` / `Booking[]`;
`Conversation` (unique by `phone`) → `Message[]`; `Lead`. Everything is global —
there is exactly one agency. `Car.slug` and `Conversation.phone` are **globally
unique**.

**Auth** (`lib/auth.ts`, `lib/auth-edge.ts`): a single env-var admin
(`ADMIN_EMAIL` / `ADMIN_PASSWORD`). Session = signed `jose` JWT in the httpOnly
`admin_session` cookie carrying `{ email, role: 'admin' }`. `requireAdmin()`
guards every server action / API route; `middleware.ts` guards `/admin/**`.

**WhatsApp receptionist** (`lib/agent.ts`, `lib/whatsapp-cloud.ts`,
`app/api/whatsapp/webhook/route.ts`): all config is **global env**
(`WHATSAPP_*`, `ANTHROPIC_API_KEY`). One webhook. `runReceptionist(phone, text,
profileName)` loads history by phone, runs the Anthropic `toolRunner` loop with
tools backed by `lib/availability` + `lib/pricing`, creates PENDING bookings.

**Public site**: `/[locale]/…` (en/fr/ar) reads global cars via `lib/cars.ts`.
Global brand config in `data/config.ts` (`siteConfig`). Public APIs:
`POST /api/leads`, `GET /api/availability`. Click-to-chat via `wa.me`.

**Query surface that must become tenant-scoped** (grep `prisma.(car|booking|
conversation|message|lead)`): `lib/cars.ts`, `lib/availability.ts`,
`lib/agent.ts`, `app/api/leads`, `app/admin/(dashboard)/**`, `prisma/seed.ts`.

---

## 2. Target architecture (decisions)

- **Tenant URL model**: **path-based `/{slug}/…`** (default). Subdomains can come
  later without a schema change (the `slug` column serves both).
- **Auth**: email + password (bcrypt/argon2), `jose` cookie keeps its shape but
  the payload becomes `{ userId, agencyId, role }`.
- **Currency/locale**: per-agency columns (`defaultCurrency`, `defaultLocale`);
  `siteConfig` becomes per-agency data, with the current values as the seed
  agency's defaults.
- **Plans**: Trial (14d) → Starter → Pro → Business, limits in one config file
  (`lib/plans.ts`), placeholder Stripe price IDs from env.
- **Secrets**: per-tenant WhatsApp + Stripe tokens **encrypted at rest** (AES-256-GCM
  via a new `lib/crypto.ts` using a `TENANT_SECRET` env key).

---

## 3. New / changed Prisma models

```
model Agency {
  id                  String   @id @default(cuid())
  slug                String   @unique          // public URL + tenant key
  name                String
  ownerUserId         String?                    // convenience pointer to OWNER
  email               String?
  phone               String?
  city                String?
  country             String?
  defaultCurrency     String   @default("MAD")
  defaultLocale       String   @default("en")

  // WhatsApp (per-tenant; tokens encrypted at rest) — see §7
  whatsappPhoneNumberId String? @unique          // routing key from webhook payload
  whatsappAccessToken   String?                  // encrypted
  whatsappAppSecret     String?                  // encrypted
  whatsappVerifyToken   String?                  // GET-handshake lookup key
  whatsappEnabled       Boolean @default(false)

  // Stripe (synced by webhook) — see §6
  stripeCustomerId     String? @unique
  stripeSubscriptionId String? @unique
  plan                 String  @default("trial") // trial|starter|pro|business
  subscriptionStatus   String  @default("trialing")
  currentPeriodEnd     DateTime?
  trialEndsAt          DateTime?

  users         User[]
  cars          Car[]
  bookings      Booking[]
  conversations Conversation[]
  leads         Lead[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}

model User {
  id             String   @id @default(cuid())
  email          String   @unique
  hashedPassword String
  name           String?
  role           String   @default("OWNER")     // OWNER|STAFF|SUPERADMIN
  agencyId       String?                          // null only for SUPERADMIN
  agency         Agency?  @relation(fields: [agencyId], references: [id], onDelete: Cascade)
  resetToken        String?  @unique
  resetTokenExpires DateTime?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  @@index([agencyId])
}

model Invite {                                    // teammate invites (Phase 2)
  id        String   @id @default(cuid())
  email     String
  agencyId  String
  agency    Agency   @relation(...)              // add relation on Agency too
  role      String   @default("STAFF")
  token     String   @unique
  expiresAt DateTime
  acceptedAt DateTime?
  createdAt DateTime @default(now())
  @@index([agencyId])
}
```

**Add `agencyId` (FK, indexed, `onDelete: Cascade`) to**: `Car`, `Booking`,
`Conversation`, `Lead`. (`CarImage`/`Message` inherit the tenant through their
parent — no direct column needed, but their queries always go through a scoped
parent.)

**Tenant-scope the previously-global uniques**:
- `Car.slug` → `@@unique([agencyId, slug])` (drop global `@unique`).
- `Conversation.phone` → `@@unique([agencyId, phone])` (same customer can talk to
  two different agencies).

**Helpful composite indexes**: `Car @@index([agencyId, available])`,
`Booking @@index([agencyId, status])` (replaces `[carId,status]` usage),
`Booking @@index([agencyId, carId, status])`, `Lead @@index([agencyId, createdAt])`,
`Conversation @@index([agencyId])`.

**Migration + backfill**: one Prisma migration adds the tables/columns as
**nullable** first; a backfill script (`prisma/backfill-v3.ts`) creates a
`default` seed Agency (slug `default`, values from `siteConfig`), stamps every
existing `Car/Booking/Conversation/Lead` with its `id`, then a second migration
makes `agencyId` `NOT NULL` and swaps the unique constraints. Keeps the pooled
`DATABASE_URL` + `DIRECT_URL` setup untouched.

---

## 4. Tenant-scoping helper (the #1 guardrail)

New `lib/tenant.ts` exporting `tenantDb(agencyId)` — a thin wrapper that returns
scoped accessors so no call site can forget the filter:

- reads: inject `where: { agencyId }` (and for `Message`/`CarImage`, join through
  the scoped parent).
- writes: force `data.agencyId = agencyId`; on update/delete, resolve by id
  **and** assert the row's `agencyId` matches before mutating.

Every server action, API route, and data-access function takes an explicit
`agencyId` derived from the session (or resolved slug) — **never** from a form
field or query param. A review note goes in `CLAUDE.md`: "no `prisma.<tenantModel>`
call outside `lib/tenant.ts` without an `agencyId` scope; superadmin +
Stripe/WhatsApp webhooks resolve the agency explicitly."

---

## 5. Phased delivery

Each phase builds, passes `npm run type-check` + `npm run lint`, updates
`.env.local.example` + `README.md`, and is committed on its own.

### Phase 0 — Read v2, write this plan, create `v3` branch ✅ (this commit)

### Phase 1 — Data model
Add `Agency` + `User` (+ `Invite`), add `agencyId` everywhere, composite uniques
+ indexes, migration + backfill to the `default` agency. `lib/cars.ts`,
`lib/availability.ts`, `lib/agent.ts` signatures gain `agencyId`. Type-check green.

### Phase 2 — Auth & accounts
`User` model + bcrypt. Rework `lib/auth.ts` / `lib/auth-edge.ts` so the session
carries `{ userId, agencyId, role }`. Flows: sign-up (User + Agency + trial),
log-in, log-out, forgot/reset password, invite teammate. Helpers
`requireUser()` / `requireOwner()` / `requireSuperadmin()`. Move `/admin` →
`/dashboard` (behavior preserved, scoped to the session's agency). `middleware.ts`
protects `/dashboard/**`, redirects to `/login`. Remove `ADMIN_EMAIL/PASSWORD`
auth path.

### Phase 3 — Tenant scoping audit
Route every query/action through `tenantDb`. Add a test (`tests/tenant-isolation`)
proving Agency A cannot read/write Agency B's cars, bookings, conversations,
leads, settings.

### Phase 4 — Stripe billing
`lib/plans.ts` (limits: max cars, receptionist included y/n, staff seats, monthly
AI-message cap). Stripe Checkout (subscribe/upgrade), Customer Portal, webhook
`/api/stripe/webhook` (raw body, signature-verified) syncing status onto
`Agency`. `getEntitlements(agency)` gate read by UI + server actions; block writes
when `past_due`/`canceled` after grace. Billing page in the dashboard.

### Phase 5 — Per-tenant WhatsApp
Move config from env to `Agency`. Single webhook routes by `phone_number_id` →
Agency, verifies signature with **that agency's** app secret, runs the
receptionist scoped to that agency. `runReceptionist` / `sendWhatsAppText` take an
`agency` (or its decrypted config). Enforce plan AI cap; canned fallback when the
plan excludes the receptionist / over cap. Dashboard "WhatsApp / Receptionist"
settings page (paste Meta creds, show webhook URL + verify token, test/toggle).

### Phase 6 — Onboarding & public site
Sign-up → create agency (pick slug) → trial → guided checklist (add first car,
connect WhatsApp, choose plan). Public site resolves agency from `/{slug}` and
scopes all data + the "Book on WhatsApp" number/leads to it. Keep trilingual pages.

### Phase 7 — Superadmin & polish
`SUPERADMIN`-only `/platform`: list agencies, plan/status, MRR-ish totals, suspend
(read-only ok for v1). Docs pass: `README.md`, `.env.local.example`,
`npm run build` green.

---

## 6. Stripe risk notes
- Webhook must read the **raw** body (Next route: `export const runtime='nodejs'`,
  read `await request.text()` before parsing) and verify `stripe-signature` with
  `STRIPE_WEBHOOK_SECRET` — mirror the WhatsApp webhook's raw-body pattern.
- Resolve the agency by `stripeCustomerId` / `stripeSubscriptionId` (webhook is a
  legitimate cross-tenant resolver — documented exception to the scope rule).
- Idempotency: webhooks retry; upsert status by event, ignore stale events using
  `currentPeriodEnd` / event created time.
- Entitlement checks run **server-side** on every gated write, not just in the UI.

## 7. Per-tenant WhatsApp risk notes (trickiest part)
- **Inbound routing**: `phone_number_id` lives at
  `entry[].changes[].value.metadata.phone_number_id`. `parseInboundMessages` must
  also surface it so the webhook can `findUnique({ whatsappPhoneNumberId })` →
  Agency. Unknown id → 200 + ignore.
- **Signature**: verify `X-Hub-Signature-256` with **the resolved agency's**
  decrypted `whatsappAppSecret`, not a global one. So we must resolve the agency
  from the parsed payload *before* trusting it — parse enough to get the id, look
  up the agency, then verify the HMAC over the raw body with its secret, then act.
- **GET handshake**: Meta verifies each agency's app separately; the challenge GET
  carries no phone id. Look up the agency by `whatsappVerifyToken` (unique enough
  in practice; each owner sets their own) and echo the challenge if matched.
- **Tokens encrypted at rest** (`lib/crypto.ts`, AES-256-GCM, `TENANT_SECRET`).
  Never logged, never returned to the client in plaintext (mask in settings UI).
- **Scoping**: `Conversation`/`Message` and every agent tool
  (`list_available_cars`, `check_availability`, `get_price_quote`,
  `create_booking`) run against that agency's cars/bookings only —
  `lib/availability.ts` + `resolveCar` gain `agencyId`.
- **Plan cap**: count the agency's AI messages this period; skip AI + optional
  canned reply when over cap or plan excludes the receptionist.

## 8. Tenant-isolation risk checklist (test in Phase 3)
- No `prisma.<tenantModel>` read/write without `agencyId` (except superadmin +
  Stripe/WhatsApp webhooks which resolve it explicitly).
- `agencyId` always from session/resolved-slug, never client input.
- Composite uniques prevent slug/phone collisions across tenants but allow reuse.
- Cascade deletes: deleting an Agency removes its Cars/Bookings/Conversations/
  Leads/Users (and CarImages/Messages via parent cascade).

## 9. New env vars (added incrementally, documented per phase)
`TENANT_SECRET` (encryption), `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
`STRIPE_PRICE_STARTER|PRO|BUSINESS`, `NEXT_PUBLIC_APP_URL`, mail/reset transport
(Phase 2, can start as console-log dev transport). `WHATSAPP_*` and
`ADMIN_EMAIL/PASSWORD` env vars are **removed** as tenant mechanisms
(`ANTHROPIC_API_KEY` stays global — it's the platform's key).
