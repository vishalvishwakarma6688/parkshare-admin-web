# ParkShare Admin Operations Console

Web operations dashboard for **ParkShare** built with React 19, Vite, TypeScript, TanStack Query, Zustand, and Axios. Uses a custom **Urban Slate & Forest Spruce** design system (`#F5F4F0` warm stone canvas, `#111514` obsidian pine sidebar, `#14532D` deep spruce accent, `Plus Jakarta Sans` + `IBM Plex Mono`).

## Live Deployments

- **Admin Console:** https://parkshare-admin-web.vercel.app/login
- **Public Web App:** https://parkshare-application.vercel.app/
- **Backend API Health:** https://parkshare-backend-emd8.onrender.com/api/v1/health

## Architecture

Follows the same constants-first, modular pattern as `../mobile`:

- `src/constants/` — Design tokens (`theme.ts`), API endpoints (`apiEndpoints.ts`), query keys (`queryKeys.ts`), app config & routes (`app.ts`)
- `src/styles/tokens.css` — CSS custom properties and layout/table/form primitives
- `src/api/` — Axios client with single-flight refresh token rotation + domain modules (`auth`, `admin`)
- `src/hooks/` — React Query hooks mirroring API modules
- `src/store/` — Zustand auth store
- `src/components/` — Reusable UI primitives (`ui/`) and shell layout (`layout/AdminShell.tsx`)
- `src/pages/` — 11 operations pages (`Dashboard`, `Listing Queue`, `KYC Reviews`, `Bookings`, `Payouts`, `Disputes`, `Users`, `Support & Reviews`, `Pricing & FAQs`, `Audit Logs`, `Login`)

## Getting Started

1. Ensure the backend is running on `http://localhost:5000` (CORS already allows `http://localhost:5173`).
2. Start the dev server:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

Copy `.env.example` to `.env` if needed:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

## Signing In (Admin Role Required)

Public signup blocks `ADMIN` and `SUPER_ADMIN` roles. To access the console:

1. In `../backend`, run `npm run db:studio`.
2. Open the `users` table and set your account's `role` to `SUPER_ADMIN` (or `ADMIN`).
3. Sign in at `http://localhost:5173/login` (or https://parkshare-admin-web.vercel.app/login) with that phone number and your admin OTP.

## Scripts

- `npm run dev` — Start Vite dev server
- `npm run build` — Typecheck (`tsc -b`) and build for production
- `npm run preview` — Preview production build locally
