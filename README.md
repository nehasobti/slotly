# Slotly — Multi-Vendor Appointment & Booking Marketplace

> High-concurrency booking marketplace engine designed for salons, wellness spas, clinics, tutors, and local businesses. Built with Next.js 15 App Router, TypeScript, PostgreSQL (Neon) with GiST exclusion constraints, Better Auth (multi-tenant organizations), and Razorpay payments.

[![Live Demo](https://img.shields.io/badge/Demo-slotly--ashen.vercel.app-FF385C?style=for-the-badge&logo=vercel)](https://slotly-ashen.vercel.app)
[![Next.js 15](https://img.shields.io/badge/Next.js-15.5-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon_Serverless-4169E1?style=for-the-badge&logo=postgresql)](https://neon.tech)
[![Turborepo](https://img.shields.io/badge/Turborepo-pnpm-EF4444?style=for-the-badge&logo=turborepo)](https://turbo.build)
[![Better Auth](https://img.shields.io/badge/Better_Auth-Organization_Multi--Tenant-6366F1?style=for-the-badge)](https://better-auth.com)
[![Razorpay](https://img.shields.io/badge/Payments-Razorpay_Live_SDK-0C2340?style=for-the-badge&logo=razorpay)](https://razorpay.com)

---

## Architecture Overview

```
                                  ┌─────────────────────────────┐
                                  │      Client Browsers        │
                                  │   (Airbnb Consumer & Host)  │
                                  └──────────────┬──────────────┘
                                                 │
                                                 ▼
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│                                     Next.js 15 App Router                                 │
│                                                                                           │
│   ┌───────────────────────────┐  ┌───────────────────────────┐  ┌───────────────────────┐ │
│   │   Storefront / Catalog    │  │    Host Operations Ops    │  │  Digital Pass Engine  │ │
│   │   /v/[slug] + Slot Engine │  │   /dashboard/* & Ledger   │  │    /booking/[code]    │ │
│   └─────────────┬─────────────┘  └─────────────┬─────────────┘  └───────────┬───────────┘ │
│                 │                              │                            │             │
│                 ▼                              ▼                            ▼             │
│   ┌───────────────────────────────────────────────────────────────────────────────────┐   │
│   │             Edge Route Handlers & Server Actions (/api/bookings, /api/v1/*)       │   │
│   └────────────────────────────────────────────┬──────────────────────────────────────┘   │
└────────────────────────────────────────────────┼──────────────────────────────────────────┘
                                                 │
                                                 ▼
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│                                PostgreSQL Database (Neon)                                 │
│                                                                                           │
│   ┌────────────────────────┐  ┌────────────────────────┐  ┌───────────────────────────┐   │
│   │      Better Auth       │  │    Vendors & Staff     │  │         Bookings          │   │
│   │ (users, organizations) │  │  (services, shifts)    │  │  (GiST Exclusion Locks)   │   │
│   └────────────────────────┘  └────────────────────────┘  └─────────────┬─────────────┘   │
│                                                                         │                 │
│                 EXCLUDE USING gist (staff_id WITH =,                    │                 │
│                   tstzrange(starts_at, ends_at) WITH &&)                │                 │
│                 WHERE (status IN ('confirmed', 'pending_payment')) ◄────┘                 │
└────────────────────────────────────────────────┬──────────────────────────────────────────┘
                                                 │
                                                 ▼
┌───────────────────────────────────────────────────────────────────────────────────────────┐
│                               External Cloud Services                                     │
│   • Razorpay: Orders API, HMAC-SHA256 signature verification, idempotent webhooks        │
│   • Resend: Transactional booking entry passes & cancellation alerts                     │
│   • RFC 5545 iCalendar: .ics downloads for Google Calendar, Apple Calendar, and Outlook   │
└───────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Technical Decisions & Engineering Deep Dive

### 1. Database-Level Exclusion Constraint vs. Application-Level Locks
* **The Problem:** In high-concurrency booking engines (e.g. multiple clients clicking the same 10:00 AM slot simultaneously), traditional `SELECT ... WHERE free` followed by `INSERT` suffers from Time-of-Check to Time-of-Use (TOCTOU) race conditions. Redis distributed locks (`Redlock`) add network latency, failover complexity, and split-brain risks.
* **Our Solution:** We enforce zero double-booking at the PostgreSQL kernel level using the `btree_gist` extension and an exclusion constraint:
  ```sql
  ALTER TABLE bookings ADD CONSTRAINT no_overlapping_staff_bookings
  EXCLUDE USING gist (
    staff_id WITH =,
    tstzrange(starts_at, ends_at) WITH &&
  )
  WHERE (status IN ('pending_payment', 'confirmed'));
  ```
* **Why it Wins:** PostgreSQL physically serializes index page locks at the storage engine level. Even under 10,000 requests/sec, the second overlapping transaction is rejected by the database with SQLSTATE `23P01 (exclusion_violation)`, guaranteeing mathematically impossible double-bookings without external cache locks.

### 2. UTC Storage + IANA Timezone Engine
* **The Problem:** Vendors operate across distinct timezones (e.g. `Asia/Kolkata`, `Europe/London`, `America/New_York`) with Daylight Saving Time (DST) shifts.
* **Our Solution:** All timestamps in PostgreSQL are stored strictly as UTC `timestamptz`. Each vendor record stores an explicit IANA timezone string (e.g. `Asia/Kolkata`).
* **Why it Wins:** Calculations in `packages/core` calculate staff working shift offsets and customer availability using pure timezone transforms, avoiding UTC drift during DST spring-forward / fall-back transitions.

### 3. Pure Functions in `packages/core`
* **The Problem:** Coupling booking business rules (slot intervals, service durations, clean-up buffers, refund policies) to database queries makes unit testing slow, brittle, and impossible to reuse across web and mobile.
* **Our Solution:** All core algorithms in `packages/core` (`getAvailableSlots`, `canCancel`, `calculateRefundAmount`) are written as pure functions with zero I/O dependencies.
* **Why it Wins:** 100% testable in Vitest with sub-millisecond execution times, directly portable to React Native Expo mobile apps.

### 4. Idempotent Payment Webhooks & Signature Verification
* **The Problem:** Network retries cause payment gateways (Razorpay/Stripe) to deliver webhooks multiple times, and client-side checkout redirects can race against backend webhook delivery.
* **Our Solution:**
  1. Cryptographic HMAC-SHA256 signature verification on both client verification `/api/payments/razorpay/verify` and server webhook `/api/webhooks/razorpay`.
  2. Idempotent event logging in the `webhook_events` table with unique constraint on `(provider, event_id)`.
  3. Safe state transitions: If a booking is already `confirmed`, subsequent webhook captures exit gracefully without duplicate side-effects.

---

## Monorepo Structure

```
slotly/
├── apps/
│   └── web/                   # Next.js 15 App Router (Vercel)
│       ├── src/app/           # Storefront, Digital Pass, Host Dashboard, Admin
│       ├── src/app/api/       # Next.js Serverless Route Handlers
│       ├── src/app/api/v1/    # Mobile REST Endpoints for Expo React Native
│       ├── src/components/    # Airbnb-aesthetic UI component system
│       └── src/lib/           # Better Auth client, Razorpay SDK, email service
├── packages/
│   ├── db/                    # Drizzle ORM schema, migrations, Neon Pool driver
│   ├── core/                  # Pure TypeScript booking slot generation & refund math
│   └── validators/            # Shared Zod schemas (client + server + mobile)
└── turbo.json                 # Turborepo task pipeline with strict env validation
```

---

## Live Features & Capabilities

### Consumer Experience
- **Airbnb-Style Discovery:** Segmented category filters, instant keyword search, and venue cards.
- **Storefront Booking Flow (`/v/[slug]`):** Service treatments, specialist selection, and live slot grid.
- **Real Online Payments:** Razorpay checkout popup and interactive test sandbox drawer (Cards, UPI, NetBanking).
- **Digital Reservation Pass (`/booking/[code]`):** 4-stage live progression tracker, countdown badge, 1-click WhatsApp pass sharing (`wa.me`), and RFC 5545 `.ics` calendar download.
- **Self-Service Rescheduling:** 1-click date & time slot rescheduling that updates PostgreSQL reservation locks without cancellation fees.
- **Verified Customer Reviews:** 1–5 star ratings and reviews published to the public storefront after appointments.
- **Downloadable Tax Invoices:** Official print-ready GST tax invoice with HSN/SAC code breakdown (`/api/bookings/invoice?code=...`).

### Host / Vendor Operations (`/dashboard`)
- **Live Front-Desk Hub:** Real-time reservations list with walk-in appointment creation guarded by exclusion locks.
- **Workforce & Working Hours (`/dashboard/staff`):** Multi-day shifts per specialist, active status toggle, and vacation / leave blockout scheduler.
- **Visual Calendar Timeline (`/dashboard/calendar`):** Day-by-day slot view with live appointment cards and staff leave alerts.
- **Financial Ledger & CSV Export (`/dashboard/earnings`):** Gross GMV, 10% platform commission calculation, net host payouts, and 1-click CSV statement download.
- **Executive Analytics & Heatmap (`/dashboard/analytics`):** 7-day peak hour demand heatmap matrix, storefront conversion funnel, and specialist leaderboard.
- **Business Policies (`/dashboard/settings`):** Configurable booking horizons (7–90d), minimum notice (15m–4h), slot cadence (15–60m), and pay-at-venue toggles.

### Mobile REST API (`/api/v1/*`)
- `GET /api/v1/categories`: Public marketplace categories.
- `GET /api/v1/vendors`: Search and filter marketplace listings.
- `GET /api/v1/vendors/:slug`: Detailed vendor profile, services, and staff.
- `GET /api/v1/vendors/:slug/slots`: Dynamic available time slots for mobile date pickers.
- `POST /api/v1/bookings`: Create confirmed reservation with concurrency guards.
- `GET /api/v1/me/bookings`: Authenticated customer trip history.

---

## Quickstart & Verification

```powershell
# 1. Install dependencies
pnpm install

# 2. Run database migrations
pnpm db:push

# 3. Start local development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## License
MIT
