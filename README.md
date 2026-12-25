# Look Beyond GMP

A lightweight, static HTML/CSS/JavaScript website for tracking and scoring Indian **mainboard** IPOs without relying on Grey Market Premium (GMP). Styled in a high-contrast dark monochrome **Cyber-Editorial** theme (`#000000`, `#09090b`, `#ffffff`, emerald accent `#34d399`).

> **Disclaimer:** Educational use only, not SEBI-registered investment advice. Weights are untested and a high score does not guarantee listing gains.

## Features

- **Mainboard IPO table** (`index.html`) with live India-time (`Asia/Kolkata`) status badges (`Open`, `Upcoming`, `Closed`), **summary KPI cards**, **company search**, **sorting** (date / score / name), **last updated date**, score links, listing gain column, and criteria dots:
  - **Green:** Score 70+ and no red flag
  - **Red:** Score below 70 or any red flag
  - **Grey:** Not scored yet
- **Past IPOs: Score vs. Listing Gain** (`#past` on `index.html`) to compare pre-IPO scores against actual listing performance once a listing price is recorded.
- **IPO detail view** (`ipo.html`) showing issue details, day 1–3 subscription numbers, calculated financial ratios, factor-wise score breakdown, and a warning when metrics are missing.
- **Scoring methodology** (`method.html`): QIB (30), Valuation (20), Financials & cash flow (20), Anchor investors (10), Debt/governance/use of money (10), Market & sector trend (10) = 100.
- **Local-only admin tool** (`admin.html` & `js/admin.js`, excluded by `.gitignore`) to enter/edit IPOs, preview live ratios and subscription warnings, and download an updated `data/ipos.json`.

## Run Locally

```powershell
py -m http.server
```

Then open `http://localhost:8000/index.html` (or `admin.html` locally to edit data).

## Folder Structure

```text
index.html        Public IPO list, KPIs, Past IPOs & approved IPOs
ipo.html          Public IPO detail page
method.html       Scoring methodology (100 points)
css/style.css     Light-only Editorial Navy & Gold theme
js/dot.js         Shared criteria dot helper
js/list.js        IPO table, filters, search, sort & Past IPOs logic
js/detail.js      Detail page renderer
data/ipos.json    Saved IPO records & scores
assets/logo.svg   Project logo & favicon
```
