# 🚗 Car Rental Website (Next.js + WhatsApp Booking)

A complete, production-ready car rental website. Visitors browse the fleet and
book in under three clicks — every booking is completed through **WhatsApp**, so
there's **no payment gateway** to manage.

Built with **Next.js 14 (App Router)**, **TypeScript**, and **Tailwind CSS**.
Fully server-rendered for SEO, mobile-first, and ready to deploy on **Vercel**.
Includes a per-agency **Dashboard** (see below) backed by a Prisma + PostgreSQL
database (Supabase/Neon). **v3 turns this into a multi-tenant SaaS** — see the
V3 section below.

---

## 🏢 V3: Multi-tenant SaaS (in progress — `v3` branch)

The `v3` branch turns this single-agency app into a multi-tenant SaaS: each
rental agency gets its own account, fleet, bookings, AI WhatsApp receptionist,
dashboard, and Stripe subscription. See **[V3_PLAN.md](V3_PLAN.md)** for the full
architecture and phased plan.

**Phase 1 (data model) — done.** Adds `Agency` / `User` / `Invite` models and an
`agencyId` on every tenant-owned row (`Car`, `Booking`, `Conversation`, `Lead`).
The previously-global uniques are now tenant-scoped (`@@unique([agencyId, slug])`,
`@@unique([agencyId, phone])`). All data access is scoped by `agencyId`; until
auth (Phase 2) and public slug resolution (Phase 6) land, call sites resolve a
single **default** agency via `getDefaultAgencyId()` (`lib/tenant.ts`), preserving
v2 behaviour.

**Upgrading an existing v2 database with data** (fresh/empty databases can skip
the backfill — just `prisma migrate deploy` + `npm run db:seed`):

```bash
# 1. Apply the additive migration (adds nullable agencyId columns + new tables)
npx prisma migrate deploy   # up to and including add_agency_user_tenancy
# 2. Backfill existing rows onto a "default" agency
npx tsx prisma/backfill-v3.ts
# 3. Apply the tightening migration (agencyId NOT NULL + tenant-scoped uniques)
npx prisma migrate deploy   # tenant_scope_constraints
```

No new environment variables are required for Phase 1.

**Phase 2 (auth & accounts) — done.** Replaces the single env-var admin with real
accounts:

- `User` model (bcrypt-hashed passwords) + a session cookie carrying
  `{ userId, agencyId, role }` (`jose`, as before).
- **Sign up** at `/signup` (creates the agency + OWNER user + 14-day trial),
  **log in** at `/login`, **log out**, **forgot/reset password**, and an
  **invite-teammate** flow (`/dashboard/team` → emailed `/invite/<token>` link).
  Password-reset and invite emails are logged to the server console in dev (swap
  `lib/mailer.ts` for a real provider later).
- Guards `requireUser()` / `requireOwner()` / `requireSuperadmin()`; the
  middleware protects `/dashboard/**` and redirects to `/login`.
- The dashboard moved from `/admin` to `/dashboard` (old links 301 to the new
  path) and every query is scoped to the signed-in user's agency.
- New env var: `NEXT_PUBLIC_APP_URL` (base URL for email links). `AUTH_SECRET`
  still signs the session. `ADMIN_EMAIL` / `ADMIN_PASSWORD` are **no longer a
  login** — they only seed the default agency's owner during the v3 backfill.

Migrating an existing v2 install? After the backfill, set `ADMIN_EMAIL` /
`ADMIN_PASSWORD` and re-run `npx tsx prisma/backfill-v3.ts` once to turn the old
admin into the default agency's OWNER; then log in at `/login`. Fresh installs
just use `/signup`.

**Phase 3 (tenant scoping) — done.** Every filtered read / bulk write on tenant
data goes through the enforced `tenantDb(agencyId)` helper ([lib/tenant.ts](lib/tenant.ts)),
which injects `where: { agencyId }` so a call site can't forget the scope
(`create` is already compile-enforced because `agencyId` is a required column).
An automated cross-tenant isolation test proves Agency A can never read or write
Agency B's data:

```bash
npm run test:isolation
```

**Phase 4 (Stripe billing) — done.** Subscriptions with server-enforced
entitlements:

- Plans + limits in one file ([lib/plans.ts](lib/plans.ts)): Trial (14d, full
  Pro features) → Starter ($29, 5 cars, no receptionist, 1 seat) → Pro ($79, 25
  cars, receptionist, 3 seats, 1k AI msgs) → Business ($199, unlimited cars,
  receptionist, 10 seats, 5k AI msgs). Prices are placeholders.
- `getEntitlements(agency)` ([lib/entitlements.ts](lib/entitlements.ts)) derives
  access from the agency's billing fields alone (no Stripe call), with a 3-day
  grace on `past_due`. It gates writes (add car / log booking / invite) and the
  receptionist server-side; car and seat limits are enforced too.
- Stripe **Checkout** (subscribe/upgrade) and **Customer Portal** (manage/cancel)
  via owner-only actions, and a raw-body, signature-verified **webhook**
  ([/api/stripe/webhook](app/api/stripe/webhook/route.ts)) that syncs
  `stripeCustomerId` / `stripeSubscriptionId` / `plan` / `subscriptionStatus` /
  `currentPeriodEnd` onto the Agency.
- A **Billing page** ([/dashboard/billing](app/dashboard/billing/page.tsx)) shows
  the current plan, usage vs limits, plan switcher, and portal link.
- New env: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and
  `STRIPE_PRICE_STARTER|PRO|BUSINESS`. Without them, agencies stay on the free
  trial and the plans render read-only.

Local webhook testing:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

**Phase 5 (per-tenant WhatsApp) — done.** Each agency connects its own WhatsApp
Business number instead of one global env config:

- WhatsApp config lives on the Agency (`whatsappPhoneNumberId`, verify token,
  access token, app secret, `whatsappEnabled`). The access token and app secret
  are **encrypted at rest** (AES-256-GCM, [lib/crypto.ts](lib/crypto.ts), keyed by
  `TENANT_SECRET`).
- The single webhook ([/api/whatsapp/webhook](app/api/whatsapp/webhook/route.ts))
  routes inbound events by the payload's `phone_number_id` → owning agency,
  verifies the `X-Hub-Signature-256` HMAC with **that agency's** app secret, then
  runs the receptionist scoped to that agency's fleet. The GET verify handshake
  resolves the agency by its verify token.
- `runReceptionist` / `sendWhatsAppText` take the resolved agency config (no
  globals). The plan's monthly AI cap and the receptionist entitlement are
  enforced; over cap / plan excludes it → a canned fallback reply.
- Owners connect their number at **[/dashboard/whatsapp](app/dashboard/whatsapp/page.tsx)**
  (paste Meta creds, see the exact webhook URL + verify token, toggle on/off).
- New env: `TENANT_SECRET` (secret encryption). The global `WHATSAPP_*` env vars
  are **gone**; `ANTHROPIC_API_KEY` stays a single platform-level key.

**Phase 6 (onboarding + public storefronts) — done.**

- **Onboarding checklist** on the dashboard home guides a new owner through the
  three setup steps (add first car, connect WhatsApp, choose a plan); each step
  self-completes from real state and the card disappears when done.
- Each agency gets a **public storefront** at **`/{locale}/{slug}`** (e.g.
  `/en/atlas`) with a car detail page at `/{locale}/{slug}/cars/{carSlug}`. The
  agency is resolved from the slug; the fleet, car pages, and the "Book on
  WhatsApp" number/leads are all scoped to that agency. Storefronts render their
  own minimal chrome (the agency's name), not the platform header.
- The platform marketing site is unchanged: its pages moved into a `(marketing)`
  route group that keeps the sitewide header/footer, while storefronts sit beside
  it under the dynamic `[slug]` segment (static marketing routes win, and those
  names — plus `dashboard`, `login`, etc. — are reserved slugs).

**Phase 7 (superadmin + polish) — done.**

- A `SUPERADMIN`-only console at **[/platform](app/platform/page.tsx)** lists every
  agency with its plan, subscription status, usage, join date, and an estimated
  MRR, and can **suspend / un-suspend** an agency. Suspending flips the agency
  inactive everywhere: writes blocked, receptionist off, and its public storefront
  returns 404.
- Create a superadmin (no agency; logs in at `/login` like anyone else, then lands
  on `/platform`):

```bash
SUPERADMIN_EMAIL=you@platform.com SUPERADMIN_PASSWORD=... npx tsx prisma/create-superadmin.ts
```

### Definition of done ✅

A new owner can **sign up** → land on an empty **dashboard** on a 14-day trial →
follow the **onboarding checklist** to add cars, connect their **own WhatsApp
number**, and choose a plan → take a **WhatsApp booking** handled by the AI
receptionist scoped to their fleet → **subscribe via Stripe Checkout**. A second
agency shares **zero** data (proven by `npm run test:isolation`). Cancelling in
the Stripe Customer Portal flips the agency's status via the webhook and gates
writes after the grace period. `npm run build`, `npm run type-check`, and
`npm run lint` all pass.

---

## ✨ Features

- **WhatsApp booking system** — booking modal with live price estimate, date
  validation, and pre-filled `wa.me` deep links. Floating pulse button on every
  page, plus header/footer quick links.
- **Agency Dashboard** (`/dashboard`) — per-agency panel to manage the fleet
  (full CRUD with image upload), log WhatsApp bookings, track click leads, view
  statistics charts, and invite teammates. Cars are stored in a database; changes
  appear on the public site automatically via revalidation.
- **Complete SEO** — SSR/SSG, per-page meta titles & descriptions, canonical
  URLs, Open Graph/Twitter cards, auto `sitemap.xml` + `robots.txt`, JSON-LD
  structured data (AutoRental, Product/Offer, FAQPage, BreadcrumbList, Review,
  Article), keyword-rich slugs, and breadcrumbs.
- **Core Web Vitals optimized** — `next/image` (AVIF/WebP, lazy loading), font
  optimization, no layout shift.
- **Pages** — Home, Fleet (`/cars`), Car detail (`/cars/[slug]`), Services,
  About, Contact (with map + WhatsApp form), FAQ, Blog (`/blog` + articles),
  Terms, Privacy, and a custom 404.
- **Accessible & responsive** — keyboard navigable, ARIA labels, focus rings,
  reduced-motion support, mobile-first layouts.
- **Google Analytics 4** — fires a `whatsapp_booking_click` conversion event
  (with the car name) on every WhatsApp click.
- **i18n-ready** — English by default; the `lang`/`dir` attributes and RTL CSS
  hooks are in place for adding French and Arabic later.

---

## 🚀 Run locally

**Prerequisites:** [Node.js](https://nodejs.org/) 18.17 or newer (this includes
`npm`).

```bash
# 1. Install dependencies
npm install

# 2. Create your local environment file
cp .env.local.example .env.local   # Windows PowerShell: copy .env.local.example .env.local

# 3. Open .env.local and set NEXT_PUBLIC_WHATSAPP_NUMBER, your Postgres
#    DATABASE_URL + DIRECT_URL, and AUTH_SECRET (accounts are created via /signup)

# 4. Create the database schema and seed it with the example cars
npm run db:migrate      # applies migrations to your Postgres database
npm run db:seed         # imports the 8 cars from data/cars.ts

# 5. Start the dev server
npm run dev
```

Then open **http://localhost:3000** (public site) and create an agency account
at **http://localhost:3000/signup** — it drops you into the dashboard at
**/dashboard**. (Migrating a v2 database? See the V3 section above.)

Other scripts:

```bash
npm run build       # production build
npm run start       # run the production build
npm run db:migrate  # apply database migrations (dev)
npm run db:seed     # import cars from data/cars.ts into the database
npm run db:studio   # open Prisma Studio (visual DB browser)
npm run lint        # lint
npm run type-check  # TypeScript check (no emit)
```

---

## 📱 How to change the WhatsApp number

The number is configured in **one place**. Set it in `.env.local`:

```env
# Full international format, DIGITS ONLY — no "+", no spaces, no dashes.
# Example for Morocco (+212 612345678):
NEXT_PUBLIC_WHATSAPP_NUMBER=212612345678
```

Restart the dev server after changing it. On Vercel, set the same variable in
**Project → Settings → Environment Variables**.

> Everything else about your business (name, phone, address, opening hours,
> currency, city, social links, pickup locations, rental conditions) lives in
> **`data/config.ts`** — edit that one file to rebrand the whole site.

---

## ➕ How to add or edit a car

Open **`data/cars.ts`**. To add a car:

1. Copy one whole car block — everything from `{` to `},`.
2. Paste it at the end of the list (before the closing `];`).
3. Change the values. Key rules:
   - `id` — any unique text (e.g. `"car-09"`).
   - `slug` — lowercase words separated by dashes; this becomes the URL, so make
     it keyword-rich, e.g. `"rent-kia-picanto-casablanca"`. Must be **unique**.
   - `category` — one of `economy` | `suv` | `luxury` | `van`.
   - `transmission` — `manual` | `automatic`.
   - `fuel` — `petrol` | `diesel` | `hybrid` | `electric`.
   - `images` — first image is the thumbnail; give every image descriptive
     `alt` text (good for Google).
   - `pricePerDay` — keep it equal to `tieredPricing.days1to3`.
   - `featured` — `true` shows it on the homepage. `available: false` hides the
     booking button.
4. Save. The car, its detail page, sitemap entry, and structured data all update
   automatically.

**Images:** the seed data uses Unsplash placeholder photos. For production, put
your own photos in the `public/` folder (e.g. `public/cars/duster-1.jpg`) and set
`src: '/cars/duster-1.jpg'`. If you host images on another domain, add that
domain to `images.remotePatterns` in `next.config.mjs`.

**Reviews:** edit `data/reviews.ts`. ⚠️ Only add **real** reviews — the site
generates Review/AggregateRating schema from them, and fake reviews violate
Google's guidelines. Empty the array and the ratings/schema hide themselves.

**FAQs / Services / Blog:** edit `data/faq.ts`, `data/services.ts`,
`data/blog.ts` the same way (copy a block, edit the text).

---

## ☁️ Deploy on Vercel

1. Push this project to a GitHub/GitLab/Bitbucket repository.
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and
   import the repository. Vercel auto-detects Next.js — no config needed.
3. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_WHATSAPP_NUMBER` — your number (digits only).
   - `NEXT_PUBLIC_SITE_URL` — your final URL, e.g. `https://www.yoursite.com`
     (no trailing slash). Important for correct canonical URLs & sitemap.
   - `NEXT_PUBLIC_GA_MEASUREMENT_ID` — your GA4 ID (optional, e.g. `G-XXXX`).
4. Click **Deploy**. Add your custom domain under **Settings → Domains**.

After deploying, set `NEXT_PUBLIC_SITE_URL` to the custom domain and redeploy so
all SEO URLs point to the right place.

---

## ✅ Google Search Console checklist

After your site is live:

- [ ] Go to [Google Search Console](https://search.google.com/search-console)
      and add your property (use the **Domain** option and verify via DNS, or
      the **URL prefix** option).
- [ ] Confirm `NEXT_PUBLIC_SITE_URL` matches your live domain, then redeploy.
- [ ] Open `https://yourdomain.com/robots.txt` and `https://yourdomain.com/sitemap.xml`
      in a browser to confirm they load.
- [ ] In Search Console → **Sitemaps**, submit `sitemap.xml`.
- [ ] Use **URL Inspection** on your homepage and a car page → **Request
      indexing**.
- [ ] Validate your structured data with the
      [Rich Results Test](https://search.google.com/test/rich-results)
      (test the homepage, a car page, and the FAQ page).
- [ ] Create/claim your **Google Business Profile** and make sure the business
      name, address, and phone (NAP) exactly match `data/config.ts`.
- [ ] (Recommended) Connect GA4 and Search Console, and check Core Web Vitals in
      [PageSpeed Insights](https://pagespeed.web.dev/).

---

## 🔐 Agency Dashboard

A per-agency dashboard at **`/dashboard`** (v2's `/admin`) for managing everything
without touching code. Each agency signs in with its own account (see the V3
section above); every page is scoped to that agency.

### What it does

- **Dashboard** — status cards (total / available / unavailable / featured cars)
  and a colour-coded fleet status list.
- **Cars** — full CRUD: table with thumbnails, add/edit form (all trilingual
  fields, tiered pricing, image upload or URL), delete with confirmation, and
  one-click availability / featured toggles. Everything is validated with **zod**.
- **Bookings** — log bookings agreed on WhatsApp (car, customer, phone, dates,
  status). The total price is auto-calculated with the same `lib/pricing` tier
  logic used on the public site. WhatsApp **click leads** are captured
  automatically so you can see interest vs. confirmed rentals.
- **Statistics** — recharts graphs (bookings & revenue over time, most-booked
  cars, bookings by category, leads over time) with a 7-day / 30-day / 12-month
  filter and a clicks→bookings conversion rate.
- **Settings** — read-only overview of the active business config and database.

### How the data layer works

Cars now live in a **PostgreSQL database** (via Prisma). `data/cars.ts` is kept
only as the **seed source**. The public site reads cars through `lib/cars.ts`,
which returns the exact same `Car` shape as before — so SEO, JSON-LD, the
sitemap, and the WhatsApp flow are unchanged. Public car pages use **ISR**
(`revalidate = 300`), and every booking/car mutation calls `revalidateCarPages`
so changes appear on the live site immediately.

**Database: Postgres (Supabase or Neon).** The datasource in
`prisma/schema.prisma` uses two URLs:

- `DATABASE_URL` — a **pooled** connection (Supabase transaction pooler, port
  6543, `?pgbouncer=true`) used by the app at runtime. Good for serverless.
- `DIRECT_URL` — a **direct/session** connection (port 5432) used only by
  `prisma migrate` (migrations can't run through a pgBouncer transaction pooler).

Same setup works locally and on Vercel — just point the two URLs at your
Postgres. On a fresh/empty database run `npm run db:migrate` then `npm run db:seed`.

> ⚠️ **Image uploads** write to `public/cars/uploads/`, which works locally and
> on any persistent server. On **Vercel** the filesystem is read-only, so use
> the **image URL** field there (or wire the upload route to Vercel Blob / S3).

### Environment variables

Add these to `.env` (or `.env.local`) — they are **server-side only**:

```env
# Postgres (Supabase/Neon) — see .env.local.example for how to get both URLs
DATABASE_URL="postgresql://USER:PASSWORD@HOST:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:5432/postgres"
AUTH_SECRET=long-random-string      # signs the session cookie (openssl rand -base64 32)
# ADMIN_EMAIL / ADMIN_PASSWORD are NOT a login in v3 — they only seed the default
# agency's owner during the v3 backfill (see the V3 section above). Leave blank
# on fresh installs and create the first account via /signup.
```

Accounts are real `User` rows (bcrypt-hashed). Sessions are a signed httpOnly
cookie carrying `{ userId, agencyId, role }`, valid for 7 days; rotating
`AUTH_SECRET` logs everyone out.

### Setup / migrations / seed

```bash
npm run db:migrate     # create/update the database from prisma/schema.prisma
npm run db:seed        # seed the default agency + cars from data/cars.ts
npm run db:studio      # (optional) browse the data visually
```

Then create an account at **`/signup`** and sign in at **`/login`**. All
`/dashboard/*` routes are guarded by the middleware (no locale prefix), and every
server action / API route re-checks the session with `requireUser()` /
`requireOwner()` and scopes queries by the session's `agencyId`.

---

## 📆 Conflict-free availability

Bookings can never double-book a car. A car's `available` flag is only a manual
"in service / out of service" switch — real day-to-day availability is derived
from **bookings**:

- A car is unavailable for a date range if any **pending** or **confirmed**
  booking overlaps it (`lib/availability.ts`). Same-day turnover is allowed
  (one rental ends the morning another begins).
- The admin booking form and the AI receptionist both create bookings inside a
  `prisma.$transaction` that **re-checks availability at insert time**, so two
  requests for the same slot can't both succeed.
- The public car page lists upcoming booked date ranges, and the booking modal
  checks the chosen dates live via `GET /api/availability` before sending the
  customer to WhatsApp.
- Any booking change (admin or AI) calls `revalidateCarPages()`, so the public
  site reflects new availability immediately.

## 🤖 AI receptionist (WhatsApp)

An optional AI receptionist answers customers on WhatsApp, checks real
availability, quotes exact prices, and creates **pending** bookings — which then
appear in the dashboard (flagged 🤖 AI) for one-click confirmation. It's built on
the WhatsApp Cloud API + the Anthropic API (`lib/agent.ts`, model
`claude-sonnet-4-6`). Leave the env vars blank to keep it disabled; the public
`wa.me` click-to-chat booking keeps working either way.

**How it works:** `POST /api/whatsapp/webhook` verifies Meta's HMAC signature,
extracts text messages, and hands each to the agent. The agent has four tools —
`list_available_cars`, `check_availability`, `get_price_quote`, and
`create_booking` — each backed by the same `lib/availability` + `lib/pricing`
logic as the rest of the site, so it never invents prices or availability. It
replies in the customer's language (English, French, Arabic, or Moroccan Darija).

**Environment variables** (server-side; see `.env.local.example`):

```env
WHATSAPP_VERIFY_TOKEN=...      # any string you choose (also entered in Meta)
WHATSAPP_APP_SECRET=...        # Meta app secret (verifies webhook signatures)
WHATSAPP_ACCESS_TOKEN=...      # Graph API token (to send replies)
WHATSAPP_PHONE_NUMBER_ID=...   # your WhatsApp business phone number id
ANTHROPIC_API_KEY=...          # console.anthropic.com
```

**Meta webhook setup:**

1. In [developers.facebook.com](https://developers.facebook.com), create/open a
   Meta app with the **WhatsApp** product.
2. Under **WhatsApp → Configuration → Webhook**, set the **Callback URL** to
   `https://YOUR_DOMAIN/api/whatsapp/webhook` and the **Verify token** to the
   same value as `WHATSAPP_VERIFY_TOKEN`. Click **Verify and save** (this hits
   the `GET` handshake).
3. **Subscribe** the webhook to the **messages** field.
4. Copy the **App Secret** (App Settings → Basic), an **Access token**, and the
   **Phone number ID** (WhatsApp → API Setup) into your env vars, then redeploy.
5. Message your WhatsApp business number to test. New bookings show up under
   **Admin → Bookings** with a 🤖 AI badge and on the dashboard's
   "Pending WhatsApp bookings" card.

> For local testing, expose your dev server with a tunnel (e.g. `ngrok http 3000`)
> and use the tunnel URL as the callback. The webhook always returns `200` quickly
> and never throws back to Meta, so a delivery is never retried into a loop.

---

## 🌍 Languages (English, French & Arabic)

The site is **fully trilingual** out of the box:

- **Locale-prefixed URLs:** every page exists at `/en/…`, `/fr/…`, and `/ar/…`
  (great for SEO — each language is its own indexable URL with `hreflang`
  alternates in the `<head>` and the sitemap).
- **Automatic detection:** visiting `/` redirects to the visitor's preferred
  language (from a saved cookie or their browser's `Accept-Language`), handled
  by `middleware.ts`.
- **Language switcher** in the header lets users change language on any page; the
  choice is remembered via a cookie.
- **Arabic is right-to-left (RTL):** `app/[locale]/layout.tsx` sets
  `<html lang dir>` per language, and the UI uses logical CSS (`start`/`end`,
  `rtl:` variants) so it mirrors correctly.

**Where the translations live**

- **Interface text** (nav, buttons, forms, section headings): `i18n/dictionaries/`
  — `en.ts`, `fr.ts`, `ar.ts`. `en.ts` defines the shape; the others must match
  (TypeScript enforces it).
- **Content** (car descriptions, FAQ, services, blog, reviews, tagline): the
  `data/*.ts` files. Every translatable field is an object with one entry per
  language, e.g. `{ en: 'Economy', fr: 'Économique', ar: 'اقتصادية' }`.

**To edit a translation:** find the string in the matching dictionary or data
file and change the `fr` / `ar` value. **To add a 4th language:** add its code to
`i18n/config.ts`, create a dictionary in `i18n/dictionaries/`, and add the extra
key to each localized field in the data files.

> Tip: while translating, you can temporarily copy the English text into the
> `fr`/`ar` slots — the site keeps working and you fill them in over time.

---

## 📁 Project structure

```
app/
  [locale]/              # All pages, per language (/en, /fr, /ar) — SSG
    cars/[slug]/         # Dynamic car detail pages
    blog/[slug]/         # Dynamic blog articles
    layout.tsx           # Sets <html lang/dir>, header, footer
  layout.tsx             # Pass-through root layout
  sitemap.ts robots.ts manifest.ts opengraph-image.tsx   # metadata routes
middleware.ts            # Locale detection & redirects
i18n/                    # ⭐ Locale config + dictionaries (en/fr/ar)
components/
  booking/               # WhatsApp buttons, booking modal, sticky bar
  cars/                  # Car card, gallery, filterable fleet browser, skeletons
  contact/               # WhatsApp contact form
  home/                  # Hero, quick-book, featured, testimonials, FAQ, CTA
  i18n/                  # Language switcher
  layout/                # Header, Footer
  seo/                   # JSON-LD injector
  ui/                    # Icons, breadcrumbs, trust badges, accordion
data/                    # ⭐ EDIT THESE: config, cars, reviews, faq, services, blog
lib/                     # pricing, whatsapp, seo, jsonld, analytics helpers
types/                   # Shared TypeScript types
```

---

## 🛠️ Tech stack

- **Next.js 14** (App Router, Server Components, SSG)
- **TypeScript**
- **Tailwind CSS**
- No database, no backend — WhatsApp handles bookings.

---

Made with ❤️ for fast, no-friction car rental bookings.
