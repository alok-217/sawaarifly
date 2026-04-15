# SawaariFy

**"Apne shehar ki sawari, apni ungliyon pe"**

A hyperlocal vehicle rental marketplace built for India's tier-2 and tier-3 cities. Connect vehicle owners (Maalik) with renters (Kiraydaar) — region-scoped by GPS.

---

## Roles

| Role | Hindi | Description |
|------|-------|-------------|
| Owner | Maalik | Lists and manages their vehicles for rent |
| Renter | Kiraydaar | Discovers and books vehicles nearby |
| Admin | Admin | Manages the platform, users, regions, and disputes |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile App | Expo (React Native) |
| Admin Panel | Next.js 14 |
| Web (landing) | Next.js 14 |
| Backend API | NestJS |
| Database | PostgreSQL + Prisma |
| Payments | Razorpay |
| OTP / SMS | MSG91 |
| Media Storage | Cloudflare R2 |
| Maps | Google Maps Platform |
| Push Notifications | Firebase Cloud Messaging (FCM) |
| Cache / Queues | Redis |

---

## Folder Structure

```
sawaarifly/
├── apps/
│   ├── mobile/          # Expo React Native app (Maalik + Kiraydaar)
│   ├── admin/           # Next.js 14 admin panel
│   └── web/             # Next.js 14 landing/marketing site
├── backend/             # NestJS API
│   └── src/
│       └── modules/
│           ├── auth/
│           ├── users/
│           ├── vehicles/
│           ├── bookings/
│           ├── payments/
│           ├── reviews/
│           ├── notifications/
│           └── regions/
├── prisma/              # Prisma schema and migrations
└── shared/
    ├── i18n/            # en, hi, hng translation files
    ├── types/           # Shared TypeScript types
    └── constants/       # Shared constants
```

---

## How to Run

> Prerequisites: Node.js 20+, pnpm 9+, PostgreSQL, Redis

```bash
# Install dependencies
pnpm install

# Backend
cp backend/.env.example backend/.env
# Fill in backend/.env values
pnpm dev:backend

# Mobile
cp apps/mobile/.env.example apps/mobile/.env
# Fill in apps/mobile/.env values
pnpm dev:mobile

# Admin panel
pnpm dev:admin

# Web
pnpm dev:web
```

---

## Design Tokens

| Token | Value |
|-------|-------|
| Primary (Navy) | `#1B2D4F` |
| Accent (Amber) | `#E8913A` |
| Min Width | 360px (mobile-first) |

---

## Development Rules

- Always use i18n keys — never hardcode UI strings
- MVP scope only — no speculative features
- All prices must display a full breakdown
- Never hardcode city names — use regions from the database
