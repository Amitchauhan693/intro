# ROUTEX – Smart Fleet Management

![ROUTEX logo](public/logo.svg)

**SMART ROUTES. SMARTER LOGISTICS.**

ROUTEX is a next-generation Truck Tracking and Fleet Management Platform that provides intelligent GPS tracking, vehicle management, driver management, shipment tracking and logistics analytics for the Transportation & Logistics Technology industry.

Professional fleet management web app built with **React 19 + Vite + Supabase** (PostgreSQL, Auth, Realtime, Storage-ready, Edge Functions), Leaflet/OpenStreetMap maps, Bootstrap 5 and Recharts.

## Brand identity

| | |
|---|---|
| **Brand** | ROUTEX |
| **Tagline** | SMART ROUTES. SMARTER LOGISTICS. |
| **Industry** | Transportation & Logistics Technology |
| **Product** | Truck Tracking & Fleet Management Software |
| **Browser title** | ROUTEX – Smart Fleet Management |

- **Logo** — a gradient location pin with a navigation arrow at its core (`src/components/Brand.jsx`, `public/logo.svg`), in electric blue → cyan.
- **Wordmark** — premium uppercase ROUTEX lockup with a gradient “X” and the tagline beneath, shown in the header, sidebar, login/auth pages, public tracking page, dashboard and footer.
- **Style** — electric blue (`#0071e3`) and cyan (`#00d4ff`) accents with Apple-inspired Liquid Glass surfaces (frosted, translucent, specular highlights) on desktop, tablet and mobile.
- **Favicon / app icons** — matching pin mark in `public/favicon.svg`, `public/favicon.ico`, `public/logo192.png` and `public/logo512.png`; PWA metadata in `public/manifest.json`.

Branding lives in one place (`BRAND` in `src/components/Brand.jsx`) so the name and tagline stay consistent everywhere. Rebranding did not change database, Supabase, authentication or GPS functionality — only presentation (titles, logo, colours and visible copy).

## Features

- **Auth & roles** — Register, login, logout, forgot/reset password, persistent sessions, protected routes. Roles: `admin`, `manager`, `driver`. PostgreSQL Row Level Security enforces permissions (frontend checks are only UX).
- **Dashboard** — Live counts (trucks/drivers/shipments), monthly shipment chart, delivery-performance pie, fleet utilization, recent shipments, alerts (expired insurance, delayed shipments).
- **Live GPS tracking** — Leaflet map with truck markers, speed/lat-lng/last-update, search by registration, status filter, selected-truck panel (pickup → destination), route-history polyline. Driver devices share real GPS via the browser Geolocation API from **Share My Location**; updates arrive over Supabase Realtime.
- **Trucks / Drivers / Shipments** — Full CRUD with search, filters, assignment dropdowns, status workflows, delete confirmations, loading/empty/error states.
- **Public tracking page** (`/track`) — Shows only safe fields (status, route, dates) via a safe query/RPC; never customer phone or driver PII.
- **Reports** — Daily / Weekly / Monthly granularity, date-range presets + custom range, truck utilization, driver performance, shipment history, CSV export (formula-injection safe), printable view.
- **Public website** — Home (`/`), FAQ (`/faq`), Contact (`/contact`), Privacy (`/privacy`) and Terms (`/terms`) pages with ROUTEX Liquid Glass styling, technical SEO, AEO/GEO content and structured data (see "SEO" below). Private app pages are `noindex` and disallowed in `robots.txt`.

## Demo mode vs live mode

If `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are **not** set, the app runs in clearly-labelled **Demo mode**: data is seeded and stored in `localStorage` in your browser, and the location-sharing page still uses your *real* device GPS (seeded map positions are flagged "Simulated demo position" and never presented as live hardware GPS).

Demo accounts (demo mode only):
| Role | Email | Password |
|---|---|---|
| Admin | admin@demo.local | admin123 |
| Manager | manager@demo.local | manager123 |
| Driver | driver@demo.local | driver123 |

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build -> dist/
npm run preview    # preview production build
```

## Connect Supabase (production)

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_initial_schema.sql` in **SQL Editor** (or `supabase db push`). This creates `profiles`, `trucks`, `drivers`, `shipments`, `truck_assignments`, `locations`, `routes`, `notifications`, indexes, triggers, RLS policies, the public-tracking RPC, and enables Realtime on `locations`/`shipments`.
3. Copy `.env.example` to `.env` and set:
   ```
   VITE_SUPABASE_URL=https://<project>.supabase.co
   VITE_SUPABASE_ANON_KEY=<publishable/anon key>
   ```
   **Never** put the service-role key in any `VITE_` variable or frontend file — it is only used inside Edge Functions server-side.
4. In Authentication settings, enable Email provider; set the site URL(s) and redirect allow-list (including `/reset-password`) for your dev + production origins. Promote yourself to admin with:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```
5. Restart `npm run dev`. The "Demo mode" badge disappears once the env vars are present.

### GPS hardware integration

Deploy the ingest Edge Function and point your tracker at it:

```bash
supabase secrets set GPS_INGEST_SECRET=<long-random-secret>
supabase functions deploy gps-ingest
```

`POST /functions/v1/gps-ingest` with header `x-gps-secret: <secret>` and JSON `{ "truck_id": "<uuid>", "latitude": 18.52, "longitude": 73.85, "speed_kmh": 42, "heading": 120 }`. Validated points are inserted into `locations` and broadcast via Realtime. Driver phones can instead use the in-app **Share My Location** page (authenticated inserts, enforced by RLS).

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import it in Vercel (framework preset: Vite; build `npm run build`, output `dist`).
3. Add env vars `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (Production + Preview).
4. `vercel.json` rewrites all routes to `index.html` for SPA routing.

## Project structure

```
src/
  components/  Brand (ROUTEX logo/wordmark), Seo (per-route meta/canonical/JSON-LD), Navbar, Sidebar, MobileNav,
               ProtectedRoute, Loading, StatCard, MapView, DataTable, Modal, Notification, ErrorBoundary
  pages/       Home, Faq, Privacy, Terms, Contact (public site), PublicTrack,
               Login, Register, ForgotPassword, ResetPassword, Dashboard, LiveTracking, Trucks, AddTruck,
               Drivers, Shipments, AddShipment, Reports, Settings, DriverLocation, NotFound
  services/    supabase, authService, truckService, driverService, shipmentService, trackingService, reportService, localDb (demo fallback)
  context/     AuthContext, NotificationContext
  hooks/       useAuth, useTracking
  layouts/     AdminLayout (floating collapsible sidebar + mobile pill nav), AuthLayout, PublicLayout
  styles/      global, dashboard, components, liquid-glass (ROUTEX glass design system), responsive
public/        favicon.svg/ico, logo192/512.png, logo.svg, manifest.json, robots.txt, sitemap.xml
supabase/
  migrations/001_initial_schema.sql
  functions/gps-ingest/index.ts
```

## UI / navigation

Apple-inspired **Liquid Glass** throughout: translucent frosted panels with specular highlights, electric blue → cyan → violet accents, spring-style motion (respecting `prefers-reduced-motion`), and visible keyboard focus. On desktop the sidebar floats and collapses to an icon rail (topbar chevron; persisted); on tablet/mobile it becomes an off-canvas sheet plus an iPhone-style floating pill bottom navigation with `env(safe-area-inset-bottom)` support.

## SEO, AEO & GEO

- **Indexable public pages:** `/`, `/track`, `/faq`, `/contact`, `/privacy`, `/terms` — each with a unique title, meta description, canonical URL (set from the deployment origin), Open Graph/Twitter tags, semantic headings and descriptive copy targeting truck tracking / fleet management topics without keyword stuffing.
- **Structured data:** `Organization`, `WebSite` and `SoftwareApplication` JSON-LD in `index.html`; `FAQPage` JSON-LD injected on `/faq`. No fabricated ratings, prices, addresses or reviews.
- **Private pages are excluded:** dashboard, tracking, CRUD, reports, settings and auth pages render `noindex, nofollow` (via the `Seo` component in the layouts) and are `Disallow`ed in `public/robots.txt`. The custom 404 is also `noindex`.
- **Before submitting to search engines:** replace `https://your-production-domain.example` in `public/sitemap.xml` with your real domain, uncomment the `Sitemap:` line in `public/robots.txt`, and (optionally) add absolute URLs to the JSON-LD in `index.html`. Canonical/OG URLs are generated from `window.location.origin` at runtime, so they are correct on any deployment domain.
- **SPA note:** this is a client-rendered Vite SPA, so per-route meta is applied by JavaScript. For fully crawl-rendered SEO at scale, prerendering/SSR would be the next step; the static JSON-LD, sitemap and robots rules work regardless.
- **Performance:** every page is route-level code-split (`React.lazy`); heavy chunks (Leaflet map, Recharts) load only on the routes that need them.

## Security notes

- All tables have RLS enabled; drivers can only read/write their own assignments/positions.
- Public tracking exposes safe columns only, via the `get_public_shipment` RPC granted to `anon` (the frontend never selects the shipments table anonymously). CSV exports escape quotes and neutralise spreadsheet formula injection; the GPS ingest Edge Function validates coordinates and compares its shared secret in constant time.
- Input validation on every form; safe error handling (no stack/key leakage to users).
- The anon/publishable key is safe for the browser **only because RLS is enforced** — verify policies after applying the migration.

## Testing checklist (manual QA)

Login/register/reset flows, session persistence after refresh, role-restricted routes (driver cannot open `/trucks/new`), truck/driver/shipment CRUD, shipment status updates, public tracking lookup (Supabase mode uses the `get_public_shipment` RPC), reports in Daily/Weekly/Monthly views + CSV export, GPS permission denial handling, realtime marker movement (two tabs/devices), responsive layouts (floating sidebar collapse on desktop, pill bottom nav + safe-area on mobile), keyboard focus/skip-link/modal focus, and `npm run build`. Also verify ROUTEX branding and SEO: browser-tab title/favicon, logo + wordmark + tagline in the sidebar, glass header, login, dashboard and footer; public pages `/`, `/faq`, `/privacy`, `/terms`, `/contact` render with correct titles/meta, `sitemap.xml` is well-formed with only public URLs, `robots.txt` disallows private routes, and private pages carry `noindex`.
