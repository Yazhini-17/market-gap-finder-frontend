# Market Gap Finder

A data analytics dashboard for identifying underserved business categories by pincode across Tamil Nadu — built with React, TypeScript, Tailwind CSS v4, and shadcn/ui components.

## Features
- Dashboard with KPI cards, top-10 opportunity table, category chart, and pincode mini heat map
- Opportunities view — full sortable/filterable table
- Heat Map view — district-grouped colored cells with a hover inspector
- Analytics view — demand vs. competition bubble chart, district comparison chart
- Light/dark theme toggle
- Login page (accepts any valid email + password of 6+ characters)

## Getting Started

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
npm run preview   # to preview the production build locally
```

## Project Structure

```
index.html              — Vite entry HTML
src/main.tsx             — React entry point
src/app/App.tsx          — Main application (all views, login, theming)
src/app/components/ui/   — shadcn/ui component library
src/app/components/figma — Figma-specific helper components
src/styles/               — Tailwind CSS v4 theme tokens (theme.css), globals.css
```

## Tech Stack
- React 18 + TypeScript
- Vite 6
- Tailwind CSS v4 (`@tailwindcss/vite`)
- shadcn/ui (Radix UI primitives)
- Recharts (charts)
- lucide-react (icons)

## Notes
This project was originally generated inside Figma Make and has been converted here into a standalone, plain Vite + Tailwind CSS project (added `index.html`, `src/main.tsx`, `tsconfig.json`, and a standard `package.json`) so it can run outside of Figma's environment.
