<div align="center">

# Mr. Booker — Home Services Operations Dashboard

**A production-grade operations console for dispatching home-service technicians, managing appointments and customers, tracking job lifecycles, and monitoring system health.**

Built with Next.js 16 (App Router + Turbopack), React 19, TypeScript, Tailwind CSS v4, TanStack Query & Table, React Hook Form + Zod, Docker, and automated CI/CD to Zoho Catalyst AppSail.

<p>
  <img src="https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16.5" />
  <img src="https://img.shields.io/badge/React-19.3-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19.3" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/TanStack-Query_%26_Table-FF4154?style=flat-square" alt="TanStack Query & Table" />
  <img src="https://img.shields.io/badge/Docker-Node_26_Alpine-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white" alt="GitHub Actions" />
</p>

[Features](#-key-features) •
[Architecture](#-architecture) •
[Engineering Highlights](#-engineering-highlights) •
[Project Structure](#-project-structure) •
[Getting Started](#-getting-started) •
[CI/CD & Deployment](#-cicd--deployment)

</div>

---

## Overview

**Mr. Booker Client** is the frontend operations workspace for a home-necessary services business covering plumbing, electrical, carpentry, appliance repair, and general maintenance. Inspired by the clean, information-dense design language of **Frappe ERP / Desk**, it prioritizes fast scanning, keyboard-friendly workflows, clear role boundaries, and resilient offline behavior.

The repository is **strictly frontend-only** — it communicates with a separate REST backend through configurable Next.js proxy rewrites, keeping authentication cookies same-origin and avoiding CORS friction in both development and production.

---

## Key Features

| Module | Route | Description |
| --- | --- | --- |
| **Overview Dashboard** | `/` | KPI summary cards, service category breakdown, team availability snapshot, recent bookings, and quick dispatch shortcuts. |
| **Appointments** | `/appointments` | Full booking table with sorting, filtering, pagination, creation modal, technician assignment, and slide-over detail drawer. |
| **Job Lifecycle Tracker** | `/tracker` | Step-by-step technician job status progression (`Assigned` → `Arrived` → `In Progress` → `Completed`) designed for quick dispatch visibility. |
| **Customers** | `/customers` | Customer directory derived from bookings with search, filtering, and appointment history drawer. |
| **Employees** | `/employees` | Switchable table and card-grid directory for field technicians with availability, onboarding dialog, and detail views. |
| **Service Health** | `/health-status` | Admin-only service status dashboard displaying live operational health checks. |
| **Activity Logs** | `/logs` | Admin-only searchable and filterable log viewer with structured detail inspection. |
| **Profile** | `/profile` | Current user account details, role permissions, and session sign-out controls (accessible from the sidebar, footer, and top bar). |
| **Authentication** | `/login` | Clean sign-in flow backed by HttpOnly cookie sessions, silent refresh, and role-based access control. |
| **Offline Fallback** | `/offline` | Dedicated offline experience served by the Service Worker when connectivity drops. |

---

## Architecture

```mermaid
flowchart LR
    Browser["Browser (React 19 + Next.js App)"]
    SW["Service Worker (mrbooker-v3)"]
    Query["TanStack Query Cache"]
    NextProxy["Next.js Standalone Server / Rewrites"]
    API["External REST Backend API"]

    Browser --> Query
    Query --> SW
    SW -->|"Static: Cache-First / API GET: Network-First"| NextProxy
    NextProxy -->|"/api/*, /health, /metrics"| API
```

### Auth & Session Flow
- **Same-origin cookie sessions** managed by the backend (never stored in `localStorage` or readable by JS).
- **Single-flight silent refresh**: concurrent `401` responses share one in-flight refresh request (`refreshInFlight`) to prevent token-refresh storms and race conditions.
- **Fine-grained RBAC**: enforces `admin` and `employee` roles across 9 permissions (`monitoring:read`, `employees:{read,create,edit,delete}`, `appointments:{read,create,edit,delete}`) via reusable `AuthGuard` and `PermissionGate` components.

### Caching & Offline Strategy
- **`public/sw.js` (`mrbooker-v3`)**:
  - **Cache-First** for versioned static assets (`/_next/static/*`, fonts, images, styles).
  - **Network-First** with cache fallback for safe `GET /api/*` requests — automatically **invalidates the API cache** on mutating (`POST`/`PUT`/`PATCH`/`DELETE`) calls.
  - **Network-First** with `/offline` fallback for document navigations.
  - **Explicitly bypasses cache** for `/api/auth/*`, `/health`, and `/metrics`.
- **Clean Dev DX**: automatically unregisters leftover Service Workers and purges `mrbooker-*` caches in development mode to prevent stale UI surprises.
- **Unified cache clearing**: `lib/cache-utils.ts` coordinates Service Worker and client cache resets during sign-out or session invalidation.

---

## Engineering Highlights

- **Feature-Sliced Modular Architecture** — each domain (`appointments`, `auth`, `customers`, `employees`, `monitoring`, `overview`, `profile`, `tracker`) encapsulates its own components, hooks, Zod schemas, and service layer, keeping UI decoupled from transport logic.
- **Type-Safe Forms & Validation** — every form uses `react-hook-form` with `@hookform/resolvers/zod` and shared accessible form primitives (`components/ui/form.tsx`).
- **Reusable Data Table System** — generic TanStack Table v8 wrapper (`components/shared/data-table.tsx`) supporting sorting, selection, pagination, empty states, and skeleton loading states across all listings.
- **Single Source of Truth for Auth & UI State** — auth state lives in TanStack Query (avoiding duplicated React state), while collapsible sidebar and mobile drawer state run through a lightweight `useReducer` store (`UIStoreProvider`).
- **Next.js 16 Ready** — configured with `output: "standalone"`, `cacheComponents: true`, `partialPrefetching: true`, and instant-navigation-safe route guarding (`AuthGuard` keeps route segments mounted behind the lock overlay).
- **Production Container & Zero-Config Port Binding** — 3-stage `node:26-alpine` Docker image running as non-root `nextjs:nodejs`, with a lightweight entrypoint (`scripts/appsail-entry.js`) that binds `0.0.0.0` on Zoho Catalyst's dynamic `X_ZOHO_CATALYST_LISTEN_PORT` (falling back to `PORT`, then `3000`).
- **Automated CI/CD Pipeline** — GitHub Actions workflow runs lint, typecheck, production build, and `linux/amd64` Docker Buildx verification on every PR/push, then builds an OCI Docker archive and deploys to **Zoho Catalyst AppSail** (with optional Docker Hub publishing).

---

## Tech Stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, Standalone Output), React `19.3.1`
- **Language:** TypeScript `5`
- **Styling & UI:** Tailwind CSS `v4`, Radix UI primitives (shadcn/ui pattern), `class-variance-authority`, `lucide-react`, `sonner`
- **State & Data:** TanStack Query `v5`, TanStack Table `v8`
- **Forms & Validation:** React Hook Form `v7`, Zod `v4`
- **Offline / PWA:** Custom Service Worker (`public/sw.js`) + Web App Manifest (`app/manifest.ts`)
- **DevOps:** Docker (multi-stage `node:26-alpine`), Docker Compose, GitHub Actions, Zoho Catalyst AppSail

---

## Project Structure

```text
mr-booker-client/
├── app/
│   ├── (auth)/login/              # Sign-in page
│   ├── (dashboard)/               # Protected ERP shell & routes
│   │   ├── page.tsx               # Overview dashboard
│   │   ├── appointments/          # Booking management
│   │   ├── tracker/               # Technician job lifecycle tracker
│   │   ├── customers/             # Customer directory
│   │   ├── employees/             # Technician directory (table + cards)
│   │   ├── health-status/         # Admin: service health checks
│   │   ├── logs/                  # Admin: system logs
│   │   └── profile/               # Current user profile & permissions
│   ├── offline/                   # Offline fallback page
│   └── manifest.ts                # PWA web manifest
├── components/
│   ├── layout/                    # Sidebar, top bar, shell, offline banner
│   ├── providers/                 # Query, Service Worker, UI store providers
│   ├── shared/                    # DataTable, MetricCard, StatusBadge, Tracker
│   └── ui/                        # Reusable Radix/shadcn UI primitives
├── features/                      # Domain-sliced modules (components/hooks/schemas/services)
│   ├── appointments/
│   ├── auth/
│   ├── customers/
│   ├── employees/
│   ├── monitoring/
│   ├── overview/
│   ├── profile/
│   └── tracker/
├── lib/                           # API client (single-flight refresh), cache utils, formatters
├── types/                         # Shared TypeScript domain contracts
├── public/sw.js                   # Service Worker caching & offline handler
├── scripts/appsail-entry.js       # Container & Catalyst AppSail port entrypoint
├── Dockerfile                     # Multi-stage production container build
├── docker-compose.yml             # Local containerized setup
├── .github/workflows/ci-cd.yml    # Lint, typecheck, build, Docker & AppSail deploy
└── DEPLOYMENT.md                  # Detailed Docker & Zoho Catalyst guide
```

---

## Getting Started

### Prerequisites
- **Node.js 26+** and **npm**
- A running **Mr. Booker Backend API** (defaults to `http://localhost:4000`)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

```env
# Backend server origin for Next.js proxy rewrites (/api/*, /health, /metrics)
API_PROXY_TARGET=http://localhost:4000

# Leave empty to proxy requests through Next.js and avoid CORS issues
NEXT_PUBLIC_API_URL=
```

> **Note:** `API_PROXY_TARGET` and `NEXT_PUBLIC_API_URL` are read at **build time** by Next.js. In production builds and Docker images, always supply your deployed backend URL during build.

### 3. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server with Turbopack on port `3000`. |
| `npm run build` | Builds the production standalone bundle (`.next/standalone`). |
| `npm run start` | Runs the production Next.js server. |
| `npm run lint` | Runs ESLint across the codebase. |

---

## Docker

Run the production container locally (expects backend reachable on host port `4000`):

```bash
docker compose up --build
```

Or build the `linux/amd64` production image with a custom backend origin:

```bash
docker build \
  --platform linux/amd64 \
  --build-arg API_PROXY_TARGET=https://api.example.com \
  -t mr-booker-client:prod .
```

---

## CI/CD & Deployment

Every pull request and push to `main` runs [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml):

1. **CI Job (`ci`)** — installs dependencies (`npm ci`), runs ESLint, TypeScript check (`tsc --noEmit`), production `next build`, and verifies the `linux/amd64` Docker image via Buildx.
2. **Deploy Job (`deploy`)** — on `push` to `main` or manual dispatch:
   - Optionally pushes tagged `linux/amd64` images (`:latest`, `:<sha>`) to Docker Hub when `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` are set.
   - Builds an OCI archive (`mr-booker-client.tar`) with `API_PROXY_TARGET` and `NEXT_PUBLIC_API_URL` build args.
   - Deploys directly to **Zoho Catalyst AppSail** on port `3000` via `zcatalyst-cli`.

See [DEPLOYMENT.md](DEPLOYMENT.md) for required GitHub Actions secrets, token generation, and environment promotion steps.

---

## License

This project is private and maintained as a portfolio/operations application.
