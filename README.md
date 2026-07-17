# 🚗 Car Rental Website (Next.js + WhatsApp Booking)

A complete, production-ready car rental website. Visitors browse the fleet and
book in under three clicks — every booking is completed through **WhatsApp**, so
there's **no payment gateway** to manage.

Built with **Next.js 14 (App Router)**, **TypeScript**, and **Tailwind CSS**.
Fully server-rendered for SEO, mobile-first, and ready to deploy on **Vercel**.
Includes a password-protected **Admin Dashboard** (see below) backed by a
Prisma database (SQLite in dev, Postgres-ready for production).

---

## ✨ Features

- **WhatsApp booking system** — booking modal with live price estimate, date
  validation, and pre-filled `wa.me` deep links. Floating pulse button on every
  page, plus header/footer quick links.
- **Admin Dashboard** (`/admin`) — password-protected panel to manage the fleet
  (full CRUD with image upload), log WhatsApp bookings, track click leads, and
  view statistics charts. Cars are stored in a database; changes appear on the
  public site automatically via revalidation.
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

# 3. Open .env.local and set at least NEXT_PUBLIC_WHATSAPP_NUMBER
#    (for the admin dashboard also set ADMIN_EMAIL / ADMIN_PASSWORD / AUTH_SECRET)

# 4. Create the database and seed it with the example cars
npm run db:migrate      # creates prisma/dev.db from the schema
npm run db:seed         # imports the 8 cars from data/cars.ts

# 5. Start the dev server
npm run dev
```

Then open **http://localhost:3000** (public site) and
**http://localhost:3000/admin** (dashboard).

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

## 🔐 Admin Dashboard

A password-protected admin panel at **`/admin`** for managing everything without
touching code.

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

Cars now live in a **database** (via Prisma). `data/cars.ts` is kept only as the
**seed source**. The public site reads cars through `lib/cars.ts`, which returns
the exact same `Car` shape as before — so SEO, JSON-LD, the sitemap, and the
WhatsApp flow are unchanged. Public car pages use **ISR** (`revalidate = 300`),
and every admin mutation calls `revalidatePath` so changes appear on the live
site immediately.

- **Dev:** SQLite (`prisma/dev.db`) — zero setup.
- **Production:** swap to Postgres by changing `provider` in
  `prisma/schema.prisma` to `postgresql` and pointing `DATABASE_URL` at your
  Neon/Vercel database, then run `npx prisma migrate deploy`.

> ⚠️ **Image uploads** write to `public/cars/uploads/`, which works locally and
> on any persistent server. On **Vercel** the filesystem is read-only, so use
> the **image URL** field there (or wire the upload route to Vercel Blob / S3).

### Environment variables

Add these to `.env` (or `.env.local`) — they are **server-side only**:

```env
DATABASE_URL="file:./dev.db"        # SQLite locally; Postgres URL in production
ADMIN_EMAIL=admin@example.com       # login email
ADMIN_PASSWORD=change-me-please     # login password  ← CHANGE THIS
AUTH_SECRET=long-random-string      # signs the session cookie (openssl rand -base64 32)
```

**Default credentials** are whatever you set in `ADMIN_EMAIL` / `ADMIN_PASSWORD`
(the example file ships with `admin@example.com` / `change-me-please` — change
them before deploying). Sessions are a signed httpOnly cookie valid for 7 days;
rotating `AUTH_SECRET` logs everyone out.

### Setup / migrations / seed

```bash
npm run db:migrate     # create/update the database from prisma/schema.prisma
npm run db:seed        # import the cars from data/cars.ts
npm run db:studio      # (optional) browse the data visually
```

Then sign in at **`/admin/login`**. All `/admin/*` routes are guarded by the
middleware (no locale prefix), and every server action / API route re-checks the
session with `requireAdmin()`.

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
