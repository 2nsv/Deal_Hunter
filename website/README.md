# Deal Hunter — Egyptian Electronics Price Comparison & Deal Tracker

Frontend web application for **Deal Hunter**, comparing daily electronics prices, discounts, cross-store SKU matches, and historical trends across **Amazon Egypt**, **Noon**, **Dream 2000**, and **Dubai Phone**.

## Tech Stack

- **Framework:** Vite + React 19 + TypeScript
- **Styling:** Tailwind CSS v3 (`darkMode: 'class'`) with logical RTL/LTR utilities
- **Routing:** `react-router-dom` (`HashRouter` for zero-404 GitHub Pages static hosting)
- **Charts & Icons:** `recharts` + `lucide-react`
- **Localization:** Bilingual **English (LTR)** & **Arabic (RTL)** persisted in `localStorage`

## Development & Production Build

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build static bundle into dist/
npm run build
```

## GitHub Pages Compatibility

- `vite.config.ts` sets `base: './'` and `src/services/dataService.ts` resolves every JSON file via `${import.meta.env.BASE_URL}data/...`, so the built `dist/` folder works identically at `/` or any GitHub Pages repository subpath (e.g., `/NHA-5-020/`).
- `public/data/` is consumed strictly as a read-only static JSON layer (`meta.json`, `search_index.json`, `hot_deals.json`, `price_drops.json`, `facets.json`, `analytics.json`, `catalog/*.json`, `offers/*.json`, `matches/*.json`, and `history/price_history.json`).
- Categories without cross-store match files (such as `desktops`) gracefully resolve to `[]` with zero 404 or runtime errors.

## Editing the Team Section

Open `src/data/team.ts` and update the `TEAM_MEMBERS` array with each member's name (`en` & `ar`), role (`en` & `ar`), short bio, optional `avatarUrl`, `linkedinUrl`, and `githubUrl`.
