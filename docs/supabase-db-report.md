# Supabase Database Report

Generated from repository code analysis (static) and the app's runtime inspector at /api/admin/db (when available).

This document summarizes the inferred tables, common columns, relationships, and where each table is used in the codebase. It is safe to store in the repo because it doesn't include any secrets or connection keys.

---

## How to run the live inspector

The project contains a small admin inspector endpoint that returns masked connection info plus row counts and a sample row for a few tables.

- Endpoint: GET /api/admin/db (implemented in src/app/api/admin/db/route.ts)
- Requirements: authenticated admin session, or provide the header x-admin-key with the value set in ADMIN_INSPECT_KEY (for local/dev use).

Example local call (PowerShell):

Invoke-RestMethod -Uri "http://localhost:3000/api/admin/db" -Headers @{ "x-admin-key" = "YOUR_KEY" }

Or (with a browser session) open:

http://localhost:3000/api/admin/db

The inspector returns a JSON object with supabaseUrl (masked) and a tables object containing counts and a single sample row per table.

---

## Inferred schema (from code)

The following tables and columns were inferred by scanning API routes, pages, and client components.

### users
- id (PK, integer)
- auth_user_id (string) — maps to Supabase Auth user id
- email (string)
- full_name (string)
- role (string) — typical values: admin, provider, end_user
- created_at (timestamp)

Usage: maps authentication to application users; used for permission checks in server code. See: src/lib/authHelpers.ts, src/app/api/admin/metrics/route.ts.

### services
- id (PK)
- user_id (FK -> users.id) — the app user who created the service
- provider_id (sometimes used) — provider owner id
- category_id (FK -> categories.id)
- title (string)
- description (text | nullable)
- base_price (numeric | nullable)
- price_unit (string) — examples: event, hour, package
- is_active (boolean)
- created_at (timestamp)

Usage: core entity for listing and provider offerings. CRUD operations: src/app/api/services (app-level) and src/app/api/provider/services (provider-scoped). UI pages: Home, My Services, Provider services.

### categories
- id (PK)
- name (string)

Usage: used for filtering and selecting category when creating services. See: src/app/categories/page.tsx, scripts/seed-services.js.

### provider_profiles
- id (matches provider's users.id)
- display_name (string)
- bio (text)
- city (string)
- service_cities (string[])
- avg_price_min (numeric | nullable)
- avg_price_max (numeric | nullable)
- created_at (timestamp)

Usage: public profile data for providers. Upserted by src/app/api/provider/profile/route.ts.

### portfolio_media
- id
- provider_id (FK)
- url (string)
- caption (string | nullable)
- category_id (FK | nullable)
- created_at (timestamp)

Usage: provider portfolio entries and media; used by provider portfolio endpoints and UI.

### admin_users
- auth_user_id (string)

Usage: alternate admin list checked in admin APIs (e.g., src/app/api/admin/metrics/route.ts and src/app/api/admin/db/route.ts).

---

## Relationships / Notes
- services.category_id -> categories.id (one-to-many)
- services.user_id -> users.id (creator/owner)
- provider_profiles.id == users.id for provider users

RLS: The code uses server-side helpers and server actions for authentication; if you rely on Supabase RLS, ensure service role keys or policies allow the server endpoints to perform needed operations.

---

## Where to look in the code
- Inspector endpoint: src/app/api/admin/db/route.ts
- Provider services API: src/app/api/provider/services/route.ts
- Public app services API: src/app/api/services/route.ts
- Provider pages & clients: src/app/provider/services/ServicesClient.tsx, src/app/provider/services/page.tsx
- My Services (user): src/app/services/my/MyServicesClient.tsx, src/app/services/my/page.tsx
- Auth helpers: src/lib/authHelpers.ts

---

## Next steps I recommend before implementing the Add Service flow end-to-end
1. Run the inspector endpoint locally (see above) to collect live counts & sample rows and paste them into this document.
2. If you want immediate cross-page updates after CRUD operations, consider using a BroadcastChannel or WebSocket to notify other open pages to refresh their lists. I can add a simple BroadcastChannel-based mechanism.
3. Add optimistic UI updates to avoid full page reloads after create/update operations (the My Services client now uses state updates instead of reloading).
4. If you want a generated PDF/Word version of this document, say which format you prefer.

---

Generated: 2025-10-13
