# AGENT.md

This document provides context for AI coding agents working on this project.

## Project Overview

**AstroLens** is a mobile-first astrology web app built with Next.js 14 (App Router). It features a custom-built astronomical calculation engine that computes natal charts from scratch using Keplerian orbital mechanics, and uses the Vercel AI SDK to stream AI-generated astrological readings in Chinese.

## Tech Stack

- **Runtime**: Node.js >= 18
- **Framework**: Next.js 14 with App Router (`app/` directory)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS 3 with custom glassmorphism design tokens
- **Animation**: Framer Motion
- **Icons**: Lucide React
- **AI**: Vercel AI SDK (`ai`, `@ai-sdk/openai`, `@ai-sdk/react`) with OpenAI GPT-4o
- **Utilities**: `clsx` + `tailwind-merge` via `cn()` helper

## Architecture

```
app/                     # Next.js App Router
├── page.tsx             # Home — renders BirthForm
├── layout.tsx           # Root layout (Inter font, dark theme)
├── globals.css          # Tailwind directives + CSS custom properties
├── chart/page.tsx       # Server Component — computes chart, renders results
└── api/astrology/read/  # POST route — streams AI reading via Vercel AI SDK

components/              # Client Components ('use client')
├── BirthForm.tsx        # Birth data input form with geolocation
├── ChartDisplay.tsx     # Visual natal chart display
└── AIReading.tsx        # Streams and renders AI astrological reading

lib/
├── astrology/engine.ts  # Core astronomical calculation engine (zero deps)
└── utils.ts             # cn() — clsx + twMerge utility
```

## Key Design Decisions

### Custom Astronomy Engine (`lib/astrology/engine.ts`)

- **No external astronomy libraries.** All planetary position calculations are implemented from scratch using simplified Keplerian orbital elements referenced to J2000.0.
- Orbital elements sourced from [Paul Schlyter's computational astronomy page](https://stjarnhimlen.se/comp/ppcomp.html).
- Kepler's equation solved via Newton-Raphson iteration (15 max iterations, 1e-12 tolerance).
- Moon includes 11 perturbation correction terms (evection, variation, annual equation, etc.).
- Ascendant calculated from Local Sidereal Time and geographic coordinates.
- Accuracy: ~1–2° for planets, sufficient for zodiac sign determination.

### Server vs Client Rendering

- **`chart/page.tsx` is a Server Component** — the chart computation (`generateChart()`) runs on the server. This keeps the heavy math off the client.
- **`BirthForm`, `ChartDisplay`, `AIReading` are Client Components** (`'use client'`) for interactivity and animations.

### AI Integration

- The `/api/astrology/read` route uses `streamText()` from the Vercel AI SDK.
- The client uses `useCompletion()` hook for streaming.
- The system prompt instructs the model to respond in **Chinese** with a specific markdown structure (核心性格, 情感与内在, 天赋与挑战, 命语).
- Model is configurable via `AI_MODEL` env var (defaults to `gpt-4o`).

## Development Commands

```bash
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint
```

## Environment Variables

Copy `.env.example` to `.env` and set:

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | OpenAI API key for AI readings |
| `AI_MODEL` | No | Model name (default: `gpt-4o`) |

## Coding Conventions

### TypeScript

- Use strict TypeScript throughout.
- Export interfaces/types from the module where they are defined.
- Prefer `interface` for object shapes, `type` for unions/intersections.
- Use `as const` for constant arrays (see `ZODIAC_SIGNS`).

### Components

- Client components must have `'use client'` directive at the top.
- Use Framer Motion `motion.*` components for animations.
- Use `lucide-react` for all icons (never raw SVGs).
- Use the `cn()` utility from `lib/utils.ts` for conditional class merging.

### Styling

- Tailwind CSS classes only — no CSS modules or inline styles.
- Dark theme: base color is `slate-950`, text is `slate-100`.
- Accent palette: `purple-*` (primary) and `indigo-*` (secondary).
- Use glassmorphism pattern: `bg-white/5 backdrop-blur-md border border-purple-500/20`.
- Gradient text: `bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-300`.

### API Routes

- Place under `app/api/` following Next.js App Router conventions.
- Use `export const maxDuration = 60` for AI streaming endpoints.
- Always wrap in try/catch with meaningful error responses.

### File Organization

- Astronomical/math logic belongs in `lib/astrology/`.
- UI components belong in `components/`.
- Pages and API routes belong in `app/`.
- Keep components focused — one component per file.

## Known Limitations

- Pluto is excluded (orbit too irregular for simple Keplerian model).
- House system is Whole Sign only.
- No aspect calculations (conjunction, trine, etc.) — could be added as post-processing on `NatalChart`.
- Accuracy degrades for dates far from J2000.0 (year 2000).
- The markdown formatter in `AIReading.tsx` is intentionally simple (headings, bold, paragraphs only).

## Common Tasks

### Adding a New Celestial Body

1. Add orbital elements to the `elements` record in `engine.ts`.
2. Add the body to the `NatalChart` interface.
3. Add the calculation call in `generateChart()`.
4. Add the planet symbol to `PLANET_SYMBOLS` in `ChartDisplay.tsx`.
5. Add it to the appropriate display group (`primaryKeys`, `innerKeys`, or `outerKeys`).

### Changing the AI Prompt

Edit the `systemPrompt` string in `app/api/astrology/read/route.ts`. The prompt structure uses markdown headings that the client-side `formatMarkdown()` function in `AIReading.tsx` will parse.

### Adding Aspect Calculations

Aspects can be computed as a post-processing step on the `NatalChart` object by comparing `longitude` values between pairs of bodies (e.g., conjunction ≈ 0°, opposition ≈ 180°, trine ≈ 120°, square ≈ 90°, sextile ≈ 60°, with configurable orbs).
