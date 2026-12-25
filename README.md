# Look Beyond GMP

A static HTML/CSS/JavaScript website powered by **Supabase** for tracking and scoring Indian **mainboard** IPOs without relying on Grey Market Premium (GMP). Styled in a high-contrast dark monochrome **Cyber-Editorial** theme (`#000000`, `#09090b`, `#ffffff`, emerald accent `#34d399`).

> **Disclaimer:** Educational use only, not SEBI-registered investment advice. Weights are untested and a high score does not guarantee listing gains.

## Features

- **Mainboard IPO Board** (`index.html`) with live India-time (`Asia/Kolkata`) status badges (`Open`, `Upcoming`, `Closed`), **summary KPI cards**, **company search**, **sorting** (date / score / name), auto-updated **last updated date**, score links, listing gain column, **total visitors count**, and criteria dots:
  - **Green:** Score 70+ and no red flag
  - **Red:** Score below 70 or any red flag
  - **Grey:** Not scored yet
- **Score vs. Listing Gain** (`#past` on `index.html`) to compare pre-IPO scores against actual listing-day performance once a listing price is recorded.
- **IPO Detail View** (`ipo.html`) showing issue details, day 1–3 subscription numbers, calculated financial ratios, factor-wise score breakdown, and a warning banner when metrics are missing.
- **Scoring Methodology** (`method.html`): QIB (30), Valuation (20), Financials & cash flow (20), Anchor investors (10), Debt/governance/use of money (10), Market & sector trend (10) = 100.
- **Protected Admin Panel** (`admin.html` via the header profile icon):
  - Displays **only** a clean **Sign In** card until authenticated via Supabase Auth.
  - After sign-in, lets the admin **add, edit, and delete** IPOs live with auto-calculated ratios (EPS, P/E, peer average, ROE, ROCE, D/E, margins, growth) and subscription-drop warnings.
  - Includes private **Visitor Analytics** with a **Days (Sun → Today) / Weeks (Last 4 Weeks) / Months (Jan → Last Month)** dropdown.

## Run Locally

```powershell
py -m http.server
```

Then open `http://localhost:8000/index.html`.

## Supabase Setup

See [`supabase/SETUP.md`](supabase/SETUP.md) for the database schema (`supabase/schema.sql`), visitor analytics (`supabase/visitors.sql`), and Auth configuration. Public visitors are **read-only** via Row Level Security; only the authenticated admin account can write or view visitor breakdowns.

## Folder Structure

```text
index.html            Public IPO board, KPIs, Past IPOs & total visitors
ipo.html              Public IPO detail page
method.html           Scoring methodology (100 points)
admin.html            Auth-protected admin panel & visitor analytics
css/style.css         Dark Cyber-Editorial theme
js/config.js          Supabase URL & publishable key
js/store.js           Shared Supabase / local JSON data & visitor layer
js/dot.js             Shared criteria dot helper
js/list.js            IPO board, filters, search, sort & live clock
js/detail.js          Detail page renderer
js/admin.js           Admin login, CRUD, calculators & visitor charts
data/ipos.json        Offline fallback / backup snapshot
assets/logo.svg       Project logo & favicon
supabase/             SQL schema, visitor RPCs, seed & setup guide
```
