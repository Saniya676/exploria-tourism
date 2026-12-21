# Exploria — Editorial Travel & Adventure Platform

> **Explore Deeper, Travel Smarter.**

Exploria is a full-stack editorial travel platform combining curated Indian adventure packages, live keyless weather intelligence, weighted local guide matching, booking management, and JWT Role-Based Access Control (RBAC).

---

## Key Features

- **Editorial Luxury-Travel Design System** — Warm Alabaster Sand (`#F8F6F1`), Deep Forest Pine (`#16302B`), Terracotta Sunset (`#D96B43`), and Soft Sage (`#E8EFEA`) palette paired with `Fraunces` display typography, `Plus Jakarta Sans` UI text, `lucide-react` icons, and `framer-motion` animations respecting `prefers-reduced-motion`.
- **Full-Bleed Hero & Live Package Filtering** — Floating glass search bar filters curated packages and adventures by destination, travel date, and activity type. Clicking any package opens a slide-over **Itinerary Detail Drawer** with day-by-day plans, packing essentials, live weather suitability, matched guides, and booking checkout.
- **Keyless Smart Weather Planner (Open-Meteo)** — Fetches live current conditions and 7-day forecasts via [Open-Meteo](https://open-meteo.com/) with zero API keys required. Includes quick-select chips (`Kerala`, `Goa`, `Mumbai`, `Delhi`, `Hyderabad`, `Manali`), WMO weather-code icons, packing advice, and honest seasonal fallback messaging when selected dates exceed the 7–16 day forecast window.
- **Weighted Guide Matching & Inquiry Tracking** — Ranks approved local guides on destination familiarity (40 pts), activity specialization (30 pts), rating (20 pts), and budget fit (10 pts), displaying clear match-reason tags and issuing server-generated inquiry tracking IDs (`EXP-...`).
- **Floating Travel Concierge Drawer** — Persistent bottom-right assistant connected to live package records with quick-reply chips (`Best adventure in Goa?`, `Weekend trip under ₹15k`, `What should I pack?`) and clickable package mini-cards.
- **JWT RBAC & Admin Operations Dashboard** — Server-enforced role middleware (`USER`, `GUIDE`, `ADMIN`) protecting admin analytics, CRUD routes, booking status changes, and guide assignments. Self-registration is restricted to `USER` and `GUIDE` roles only.
- **Saved Trips Wishlist (`/saved` & `/favorites`)** — Works for both guests (`localStorage`) and signed-in users (backend `/api/favorites`), with count badges in the navbar account menu and mobile bottom bar.
- **Side-by-Side Trip Comparison** — Select up to 3 packages to compare photo, INR price, duration, best season, rating, difficulty, and highlights in a responsive modal.
- **Print / Save Trip Plan as PDF** — Clean `@media print` trip sheets from both the Itinerary Drawer and Package Details page (`window.print()`).
- **Interactive Packing Checklist** — Weather-aware clickable checkboxes persisted per destination in `localStorage` with progress tracking (`X of Y packed`) and reset.
- **Safe Inquiry Tracking & Double-Booking Guard** — Public `GET /api/inquiries/track/:trackingId` exposes non-sensitive status progress only (no email, phone, name, or notes). Booking creation and guide assignments return HTTP `409 Conflict` when a guide already has a `CONFIRMED` trip on that date.
- **Admin Bookings & CSV Export** — One-click status filter tabs with live counts, icon status pills, styled confirmation dialogs, and formula-safe `Export CSV` downloads for filtered bookings.
- **Interactive Maps** — OpenStreetMap & Leaflet destination explorer with zero paid map dependencies, smoothly focusing markers when destination chips are clicked.

> **Currency note:** Seeded base amounts are stored as numeric USD equivalents in SQL and formatted cleanly in INR (`₹`) at display time (`1 USD = ₹83` rounded to nearest ₹100) via `client/src/utils/currency.js` so all backend calculations stay consistent.

---

## System Architecture

```mermaid
flowchart LR
    Client["React + Vite Client\n(Tailwind, Framer Motion, Leaflet)"]
    API["Express REST API\n(Node.js ES Modules)"]
    Auth["JWT & RBAC Middleware\n(protect / optionalAuth / authorize)"]
    DB["MySQL / SQLite Fallback\n(mysql2 + better-sqlite3)"]
    Weather["Open-Meteo API\n(Geocoding + 7-Day Forecast)"]

    Client -->|"HTTP / JSON + Bearer JWT"| API
    API --> Auth
    Auth --> API
    API -->|"Parameterized Queries"| DB
    API -->|"Keyless REST (CC BY 4.0)"| Weather
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, React Router v6, Tailwind CSS 3 |
| Motion & Icons | Framer Motion (`prefers-reduced-motion` aware), Lucide React |
| Typography | Google Fonts — `Fraunces` (editorial serif) & `Plus Jakarta Sans` (UI sans) |
| Maps | Leaflet & React-Leaflet (OpenStreetMap) |
| Backend | Node.js (ES Modules), Express 4 |
| Security & Auth | JWT (`jsonwebtoken`), `bcryptjs`, server-side RBAC middleware |
| Database | MySQL (`mysql2`) with automatic zero-config SQLite fallback (`better-sqlite3`) |
| Weather | [Open-Meteo API](https://open-meteo.com/) (free non-commercial, keyless, CC BY 4.0) |

---

## API Routes Overview

| Group | Method & Endpoint | Access | Description |
|---|---|---|---|
| Health | `GET /api/health` | Public | Server health check |
| Auth | `POST /api/auth/register` | Public | Register `USER` or `GUIDE` (`ADMIN` blocked) |
| Auth | `POST /api/auth/login` | Public | Authenticate & issue signed JWT |
| Auth | `GET /api/auth/me` | Protected | Current user & optional guide profile |
| Auth | `PUT /api/auth/profile` | Protected | Update profile details |
| Destinations | `GET /api/destinations` / `GET /api/destinations/:id` | Public | List/search regions & related data |
| Destinations | `POST/PUT/DELETE /api/destinations` | `ADMIN` | Manage destinations |
| Packages | `GET /api/packages` / `GET /api/packages/:id` | Public | List/filter packages, itinerary & guides |
| Packages | `POST/PUT/DELETE /api/packages` | `ADMIN` | Manage packages |
| Adventures | `GET /api/adventures` / `GET /api/adventures/:id` | Public | Browse adventure activities |
| Adventures | `POST/PUT/DELETE /api/adventures` | `ADMIN` | Manage adventures |
| Guides | `GET /api/guides` / `GET /api/guides/:id` | Public | Browse verified local guides |
| Guides | `POST /api/guides/match` | Public / Optional JWT | Weighted guide matching & match reasons |
| Guides | `GET /api/guides/requests` / `PUT /api/guides/requests/:requestId` | `GUIDE` | Manage guide requests |
| Guides | `PUT /api/guides/profile` | `GUIDE` / `ADMIN` | Update guide profile |
| Inquiries | `POST /api/inquiries` | Public / Optional JWT | Create inquiry with tracking ID (`EXP-...`) |
| Inquiries | `GET /api/inquiries/track/:trackingId` | Public | Safe non-sensitive tracking status only (no PII) |
| Inquiries | `GET /api/inquiries/my` | Protected | Current user's inquiries |
| Inquiries | `GET /api/inquiries/:id` | Protected (Owner / `ADMIN`) | View single inquiry |
| Inquiries | `GET /api/inquiries` / `PUT/DELETE /api/inquiries/:id` | `ADMIN` | Manage all inquiries |
| Bookings | `POST /api/bookings` / `GET /api/bookings/my` | Protected | Create demo booking & list own trips |
| Bookings | `GET /api/bookings/guide` | `GUIDE` | List guide's assigned trips |
| Bookings | `GET /api/bookings/admin` | `ADMIN` | List all bookings with guide join |
| Bookings | `PUT /api/bookings/:id/status` | Protected (`ADMIN` full; `USER` cancel only) | Update status or assign guide |
| Bookings | `PUT /api/bookings/:id/cancel` | Protected (Owner / `ADMIN`) | Cancel reservation |
| Weather | `GET /api/weather?city={name}&date={YYYY-MM-DD}` | Public | Live Open-Meteo current + 7-day forecast |
| Chat | `POST /api/chat` | Public | Travel concierge replies + package mini-cards |
| Planner | `POST /api/travel-planner` | Public | Multi-day itinerary builder |
| Reviews | `GET /api/reviews` / `POST /api/reviews` / `DELETE /api/reviews/:id` | Public GET / Protected write | Traveler reviews |
| Favorites | `GET /api/favorites` / `POST /api/favorites/toggle` | Protected | Save/unsave packages |
| Notifications | `GET /api/notifications` / `PUT /api/notifications/read-all` / `PUT /api/notifications/:id/read` | Protected | In-app notifications |
| Admin Stats | `GET /api/stats/admin` | `ADMIN` | KPI metrics, top destinations & revenue |
| Admin Users | `GET /api/users` / `PUT /api/users/:id/role` / `DELETE /api/users/:id` | `ADMIN` | User & role administration |

---

## Local Setup

### 1. Install Dependencies
```bash
npm run setup
```

### 2. Configure Environment Variables
Copy `.env.example` to `server/.env` and replace placeholder values (never commit `server/.env`):

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_strong_random_jwt_secret
JWT_EXPIRES_IN=7d

# Optional MySQL settings (automatically falls back to SQLite if MySQL is offline)
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=exploria_db

# Open-Meteo requires NO API key!
AI_PROVIDER=faq
AI_API_KEY=
```

Generate a strong local `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Seed Local Database (Optional)
If running for the first time with SQLite fallback, tables and sample data initialize automatically on backend startup. To reset seeded account passwords for local testing:
```bash
npm run seed
```
Seeded local accounts defined in `server/src/models/seedData.js`:
- **Admin:** `admin@exploria.com`
- **Guide:** `aarav.guide@exploria.com`
- **Traveler:** `maya.user@exploria.com`

*(All seeded accounts use the local dev password set in `server/src/models/seed.js` — change or remove before deploying to any public environment.)*

### 4. Run Development Servers
```bash
# Run both Express backend and Vite frontend together
npm run dev
```
Or individually:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server && npm run dev

# Terminal 2 — Frontend Client (http://localhost:5173)
cd client && npm run dev
```

### 5. Production Frontend Build
```bash
npm run build
```

---

## Screenshots

Add your captured screenshots to `docs/screenshots/` and they will render automatically below:

| Editorial Hero & Search | Live Weather Planner (Open-Meteo) | Admin Operations Dashboard |
|---|---|---|
| ![Exploria Hero](docs/screenshots/hero.png) | ![Exploria Weather Planner](docs/screenshots/weather.png) | ![Exploria Admin Dashboard](docs/screenshots/admin.png) |

---

## Attribution & License

- Weather data provided by **[Open-Meteo.com](https://open-meteo.com/)** (free non-commercial API, licensed under **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**).
- Interactive maps powered by **OpenStreetMap** contributors & **Leaflet**.
