# CaterPro — Catering Service Management Platform (Frontend)

- **Live Client:** https://cater-r3k7isnd8-mugiwara14.vercel.app
- **Live Server:** https://cater-pro-server-lkh1odu65-mugiwara14.vercel.app

## Purpose

**CaterPro** is a full-stack Next.js catering service management platform where customers discover fixed-price catering packages, submit booking requests with zero upfront payment, pay securely via Stripe after event completion, save favorites to a wishlist, and get personalized recommendations from the **CaterPro Assistant** AI chatbot. Catering managers manage packages, bookings, payments, and an event calendar, while admins oversee users, categories, packages, transactions, and analytics.

---

## Key Features

- **Role-Based Dashboards:** Dedicated portals for **Customer**, **Catering Manager**, and **Admin** accounts.
- **Authentication & Security:** Powered by BetterAuth (email/password + Google OAuth) with MongoDB adapter, JWT/JWKS token sync, and `JWT_SECRET` fallback integration.
- **Catering Catalog & Details:** Search, category filtering, sorting, live ratings, and guest-capacity pricing calculators.
- **Booking & Stripe Payment Workflow:** `pending` → `confirmed` / `rejected` → `in_progress` → `completed`. Secure Stripe Checkout unlocks only after an event is marked `completed`; verified reviews unlock after payment.
- **CaterPro Assistant (AI Chatbot):** Floating chat bubble across the site powered by Gemini via the backend (`/ai/chat`), recommending actual platform packages, calculating guest totals, answering booking/payment FAQs, and linking directly to package pages.
- **Additional Features:** Customer wishlist, manager event calendar, admin analytics & charts, notification bell, and server-proxied ImgBB image uploads.
- **Responsive Theme:** Light & dark mode support using Tailwind CSS v4 and subtle Framer Motion transitions.

---

## Folder Structure

```text
CaterPro/
├── package.json
└── src/
    ├── app/
    │   ├── page.tsx                       # Home
    │   ├── about/                         # About Us
    │   ├── contact/                       # Contact
    │   ├── services/ & services/[id]/     # Catering catalog & package details
    │   ├── packages/ & packages/[id]/     # Package listing & details
    │   ├── sign-in/ & sign-up/            # Auth pages
    │   ├── success/ & cancel/             # Stripe Checkout return pages
    │   ├── unauthorized/                  # Role-guard fallback
    │   ├── api/                           # Next.js API routes (BetterAuth, Stripe, Upload, AI, Wishlist, Analytics)
    │   └── dashboard/
    │       ├── customer/                  # Overview, bookings, packages, wishlist, profile
    │       ├── manager/                   # Overview, bookings, events, calendar, packages, payments, profile
    │       └── admin/                     # Overview, bookings, categories, customers, managers, packages, transactions
    ├── components/
    │   ├── CaterProAssistant.tsx          # Floating AI chat bubble
    │   ├── Navbar.tsx / Footer.tsx / Logo.tsx
    │   ├── ServicesCatalog.tsx / PackageBookingForm.tsx
    │   ├── GoogleSignInButton.tsx / ImageUpload.tsx
    │   ├── dashboard/                     # Role views, AnalyticsCharts, BookingDetailsClient, NotificationBell, StatusBadge
    │   └── ui/                            # Reusable UI primitives
    ├── lib/
    │   ├── api.ts                         # API client with Bearer token & 401 refresh retry
    │   ├── auth.ts / auth-client.ts       # BetterAuth server & client config
    │   ├── getTokenFromClient.ts          # BetterAuth JWT + /jwt fallback sync
    │   ├── getTokenFromServer.ts          # Server-side JWT helper
    │   ├── db.ts                          # MongoDB client (caterpro)
    │   ├── stripe.ts / imgbb.ts           # Payment & upload helpers
    │   ├── email.ts / notifications.ts    # Notification helpers
    │   └── utils.ts                       # Shared utilities
    └── types/                             # Shared TypeScript interfaces
```

---

## Environment Variables

Configure the following variables in `.env`:

| Variable | Description |
| :--- | :--- |
| `MONGODB_URI` | MongoDB connection string (`caterpro` database) |
| `BETTER_AUTH_SECRET` | Secret key used by BetterAuth |
| `BETTER_AUTH_URL` | Base URL for BetterAuth server (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Public BetterAuth base URL |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `STRIPE_SECRET_KEY` | Stripe secret key (used by Next.js checkout/verify API routes) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `IMGBB_API_KEY` | ImgBB API key (server-side only via `/api/upload`) |
| `NEXT_PUBLIC_API_URI` | Express backend URL (`http://localhost:8000` locally) |

---

## Running Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Production build & start
npm run build
npm start

# Lint check
npm run lint
```

Open `http://localhost:3000` in your browser while the modular backend (`CaterPro-Server`) runs on `http://localhost:8000`.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS v4, `@base-ui/react`, `lucide-react`, `framer-motion`, `react-hot-toast`
- **Auth & Database:** `better-auth`, `@better-auth/mongo-adapter`, `mongodb`
- **Payments:** `stripe`, `@stripe/stripe-js`
- **AI Integration:** CaterPro Assistant connected to Gemini via `CaterPro-Server` (`POST /ai/chat`)
