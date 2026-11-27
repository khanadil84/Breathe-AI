# BREATHE AI

**Breathe Smarter. Live Healthier.**

A GenAI-inspired environmental intelligence prototype that helps families and communities
navigate severe winter smog and urban air pollution — built entirely on **mock data** with
**no external APIs, no API keys and no network requests**.

---

## Contents

- [Features](#features)
- [Technology](#technology)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Architecture](#architecture)
- [Mock data & demo labelling](#mock-data--demo-labelling)
- [Design system](#design-system)
- [State & persistence](#state--persistence)
- [Testing](#testing)
- [Engineering standards](#engineering-standards)
- [Project status](#project-status)

---

## Features

Ten interactive modules, all driven by local mock datasets:

| # | Route | Module | What it does |
|---|-------|--------|--------------|
| 01 | `/` | **Command Center** | Simulated AQI hero (285 · Poor), 24-hour trend, forecast, pollutant breakdown, station panels, household recommendations |
| 02 | `/assistant` | **AI Assistant** | Conversational chat over a local keyword/template engine with four-part insights (action, reasoning, benefit, limitation) |
| 03 | `/routine` | **Daily Routine** | Profile-filtered morning/afternoon/evening/night task planner with streaks and eco-points |
| 04 | `/indoor-air` | **Indoor Air Guardian** | Room-by-room box-model simulation with interactive purifier/ventilation/cooking controls |
| 05 | `/sustainability` | **Sustainable Choices** | Side-by-side emission comparisons (transport, appliances, cooking) with explicit assumptions |
| 06 | `/impact` | **Impact Calculator** | Headline CO₂/savings totals, interactive what-if estimator, weekly & monthly charts |
| 07 | `/community` | **Community Clean-Air** | Shared challenges, leaderboard, achievement badges and collective progress |
| 08 | `/profile` | **Family Profile** | Validated household form (location, members, transport, cooking) that personalises every module |
| 09 | `/alerts` | **Alert Center** | Simulated alert feed with severity filters, read/unread state and deep links |
| 10 | `/settings` | **Settings** | Display & notification preferences, demo-data transparency, full local reset |

Plus a 404 fallback route and a top-level React error boundary.

## Technology

- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS 4** (design tokens via `@theme`)
- **Recharts** for all charts
- **lucide-react** icons
- **React Router 7** (data-free client routing)
- **Vitest** + **ESLint** (flat config)

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build and preview:

```bash
npm run build      # type-checks then bundles to dist/
npm run preview    # serves the production bundle
```

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | `tsc -b` + production bundle |
| `npm run preview` | Serve the built bundle |
| `npm run typecheck` | TypeScript project build, no emit |
| `npm run lint` | ESLint across the whole repo |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Vitest in watch mode |

Current status: **typecheck ✓ · lint ✓ (0 errors) · 114 tests ✓ · build ✓**

## Architecture

Strict separation of concerns:

```
src/
├── app/
│   ├── AppRoutes.tsx          # route table for all ten modules
│   ├── navigation.ts          # canonical sidebar/topbar nav config
│   ├── layouts/AppLayout.tsx  # sidebar + drawer + topbar shell
│   └── providers/             # one context hook per persisted domain
│       ├── AppProviders.tsx   #   composes profile → preferences →
│       │                      #   alerts → routine → community → impact
│       ├── useProfileState.ts
│       ├── usePreferencesState.ts
│       ├── useRoutineState.ts
│       ├── useAlertState.ts
│       ├── useCommunityState.ts
│       └── useImpactState.ts
├── components/
│   ├── common/                # Card, Button, Inputs, Tabs, States,
│   │                          # Badge, Progress, ConfirmDialog, …
│   ├── dashboard/  assistant/  planner/  indoor-air/
│   ├── sustainability/  impact/  community/
├── data/mock/                 # every dataset lives here (pure data)
├── hooks/                     # useMockQuery, usePersistedState, …
├── pages/                     # one file per route (composition only)
├── services/                  # all business logic, pure functions
├── styles/index.css           # Tailwind v4 theme + component classes
├── types/                     # shared TypeScript contracts
└── utils/                     # storage, validation, aqi, date, format
```

Rules of thumb:

- **Pages compose, services compute.** Pages never contain domain formulas;
  `services/*` are pure, testable functions with no React imports.
- **Mock data is isolated** in `src/data/mock/*` — swapping in a real API
  later means replacing one layer, not touching components.
- **Components are presentational** and receive everything via props.
- No path aliases: all imports are relative and explicit.

## Mock data & demo labelling

- Default location **New Delhi, India**, fixed demonstration reading **AQI 285 · Poor**
  (CPCB band 201–300), PM2.5 114 µg/m³, PM10 196 µg/m³.
- Every module that shows simulated readings carries a **DEMO DATA** badge.
- The assistant is a **local keyword-and-template engine**
  (`src/services/mockAiEngine.ts`) — no model, no key, no request.
- Alerts, community members, indoor readings and emission factors are
  illustrative datasets under `src/data/mock/`.
- Settings → *Demo data information* lists exactly what is simulated.

## Design system

Defined once in `src/styles/index.css` as Tailwind v4 theme tokens:

- **Palette** — forest green / emerald / soft mint / white / charcoal
- **Surfaces** — rounded cards (`.card`), soft gradients, subtle shadows
- **Utilities** — `.eyebrow`, `.gradient-forest`, `.focus-ring`,
  `.animate-fade-up`, `.animate-pulse-soft`
- **Motion** — respects `prefers-reduced-motion`; animations can also be
  disabled from Settings
- Fully responsive: fixed sidebar ≥1024 px, off-canvas drawer below

## State & persistence

Six independent contexts, each wrapping one `usePersistedState` domain:

| Key | Contents |
|-----|----------|
| `breathe.ai.profile.v1` | Household profile (validated on read and write) |
| `breathe.ai.preferences.v1` | Display & notification preferences |
| `breathe.ai.routine.v1` | Routine completions per day |
| `breathe.ai.alerts.v1` | Read alert identifiers |
| `breathe.ai.community.v1` | Challenge joins & contributions |
| `breathe.ai.impact.v1` | Impact log history |
| `breathe.ai.chat.v1` | Assistant conversation (capped at 30 messages) |
| `breathe.ai.indoor.v1` | Indoor control overrides |

Storage safety (`src/utils/storage.ts`):

- Every read/write is wrapped in `try/catch` — private mode, quota errors and
  disabled storage fall back to memory instead of crashing.
- `clearAllAppKeys()` powers Settings → *Reset everything* and only removes
  BREATHE AI keys, never foreign data.
- Unknown/corrupted JSON falls back to defaults with a console warning.

## Testing

```bash
npm test
```

- **Vitest**, Node environment, `tests/**/*.test.ts`
- `tests/setup.ts` injects an in-memory `localStorage`/`window` stub
- 114 tests across 10 files covering:
  - AQI classification, clamping and trend derivation (CPCB bands)
  - Profile/query validation and input sanitisation (XSS-safe text)
  - Safe storage round-trips, corruption fallbacks, scoped reset
  - Routine planning, profile filters and streak calculation
  - Impact log merging, totals, daily series and what-if estimation
  - Alert generation, severity ordering and filtering
  - Sustainability comparisons, baselines and best-option selection
  - Community toggles, contribution clamping, leaderboard ranking
  - Assistant scoring, determinism, insight structure and error codes
  - Indoor box-model behaviour (purifier ↓, ventilation, cooking source)

Coverage config (optional): `npx vitest run --coverage` targets
`src/services/**` and `src/utils/**`.

## Engineering standards

Applied across the codebase as required:

1. **Separation of concerns** — services / pages / components / data layers
   are strictly separated; one responsibility per file.
2. **Robust error handling** — async loads surface typed error states with
   retry buttons, storage failures degrade gracefully, the assistant throws
   coded engine errors (`EMPTY_QUERY`, `QUERY_TOO_LONG`, `ENGINE_FAILURE`),
   and a top-level error boundary keeps one module crash from killing the app.
   Nothing silently swallows failures.
3. **Security & input validation** — no secrets or keys anywhere; all
   user/profile input is sanitised (`sanitizeText` strips markup and control
   characters) and validated (`validateHouseholdProfile`,
   `validateAssistantQuery`) before use; storage access is fully guarded;
   no `dangerouslySetInnerHTML` anywhere.
4. **Clean documentation** — JSDoc on exported functions and public props,
   meaningful names, comments explain *why* not *what*, and no dead or
   leftover code.

## Project status

Complete interactive prototype: all ten modules implemented, verified with
`typecheck`, `lint`, `test` (114 passing) and `build`. Mock data only — no
external AI services, sensors, payments or paid APIs are connected.
