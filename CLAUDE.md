# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Project

HSK Study Platform — a vocabulary retention web app for HSK1–3 built on active recall and adaptive repetition. Philosophy: Anki/Skritter/Pleco, **not** Duolingo. Hard constraints (see [PRD.md](PRD.md)): no AI, no external educational APIs, free, English-only UI. Students authenticate with email/password (Supabase Auth, no email verification) — see "Identity & settings" below. The repository root **is** `hsk-platform/` — all paths below are relative to it, not nested under it.

---

## Commands

Run everything from `hsk-platform/`. Package manager is **pnpm**.

```bash
pnpm install
pnpm dev          # next dev
pnpm build        # next build
pnpm start        # next start (after build)
pnpm lint         # eslint
pnpm typecheck    # tsc --noEmit
pnpm format       # prettier --write "**/*.{ts,tsx}"
```

There is **no test runner configured** — no `test` script, no test files, no test framework installed. Do not invent `pnpm test`. Validate changes with `pnpm typecheck` and `pnpm lint`.

shadcn components are added via the project's pinned preset (do not re-init or change the preset):

```bash
pnpm dlx shadcn@latest init --preset b1uGHs9GS --template next   # initial scaffold only
pnpm dlx shadcn@latest add <component>                            # add a component
```

---

## Stack (actual, mandatory — do not replace)

| Layer | Technology |
|---|---|
| Framework | **Next.js 16** (App Router) + React 19 |
| Language | TypeScript (strict) |
| Styling | **Tailwind CSS v4** (`@tailwindcss/postcss`) + shadcn/ui |
| UI primitives | `radix-ui` (unified package), icons via `@phosphor-icons/react` |
| Backend | Supabase (`@supabase/ssr` + `@supabase/supabase-js`) + PostgreSQL |
| Server cache | TanStack Query (client-side data fetching) |
| Forms | React Hook Form + Zod |

Note: the older spec text referenced "Next.js 15" and "React Context for state" — both are out of date. State is TanStack Query + localStorage-backed hooks, not Context.

---

## Architecture

### Layering convention (the core pattern)

Data flows in one direction through three layers. Follow it for every feature:

1. **`services/*.ts`** — the data-access layer. Every Supabase call lives here. Services run **client-side** (`import { createClient } from '@/lib/supabase/client'`), so they are called from `'use client'` components, not from server pages. Each service exports plain async functions (`getAllVocabulary`, `createVocabulary`, `recordFlashcardResult`, …).
2. **`features/<name>/<name>-client.tsx`** — `'use client'` components holding all interactivity. They read identity/levels from hooks, fetch via TanStack Query (`useQuery` keyed on `user?.id` + `activeLevels`), and call services for mutations.
3. **`app/.../page.tsx`** — thin route entry points. A student page like [app/(student)/flashcards/page.tsx](app/(student)/flashcards/page.tsx) just renders its feature client; admin pages render the matching `features/admin/*-admin.tsx`.

Feature-scoped components/hooks/services live under `features/`; only genuinely shared code goes in the top-level `components/`, `hooks/`, `lib/`, `services/`.

### Folders

```
app/(student)/   # student-facing routes (dashboard, flashcards, writing, sentences, translation, grammar)
app/admin/       # admin CRUD + login (cookie-protected)
components/       # shared shadcn primitives (components/ui/) + cross-feature components
components/admin/ # reusable admin building blocks (admin-table, delete-dialog, admin-csv-import)
features/         # per-feature client logic (flashcards/, writing/, sentences/, translation/, grammar/, dashboard/, admin/)
hooks/           # shared hooks (useUser, useHskLevels)
lib/             # utils, csv parser, hsk-levels storage, supabase clients (lib/supabase/)
schemas/         # Zod schemas + payload-type conversion
services/        # Supabase data access
types/           # shared types + domain logic (mastery)
supabase/        # SQL migrations
```

### Identity & settings

- **Student auth**: Supabase Auth (email/password), with email confirmation disabled in the dashboard — signup grants an active session immediately. [hooks/useUser.ts](hooks/useUser.ts) wraps `supabase.auth.getUser()` + `onAuthStateChange` and returns `{ user, isLoading }`; `user` is Supabase's `User` (has `.id`, `.email`). [services/auth.ts](services/auth.ts) holds `signUp` / `signIn` / `signOut`. Signup/login forms live in `features/auth/` ([login-client.tsx](features/auth/login-client.tsx), [signup-client.tsx](features/auth/signup-client.tsx), shared [auth-form.tsx](features/auth/auth-form.tsx)), routed at `/login` and `/signup` under `app/(auth)/`. A DB trigger (`handle_new_user` in [supabase/migrations/002_student_auth.sql](supabase/migrations/002_student_auth.sql)) creates the matching `user_stats` row on signup — don't duplicate that insert client-side. Progress is keyed on `user_id` (= `auth.users.id`). [middleware.ts](middleware.ts) redirects unauthenticated requests to `/login` for every route outside `/admin`, `/login`, and `/signup`.
- **Active HSK levels**: persisted in `localStorage` (`hsk_active_levels`, default `[1]`) via [lib/hsk-levels.ts](lib/hsk-levels.ts) and the `useHskLevels` hook. Every study module must filter content by `activeLevels` — pass them into the service `.in('hsk_level', levels)` query.

### Admin auth (separate from students)

Credentials come from env vars (`ADMIN_USERNAME` / `ADMIN_PASSWORD`). The login server action ([app/admin/login/actions.ts](app/admin/login/actions.ts)) compares them and sets an httpOnly cookie `hsk_admin_session`. [middleware.ts](middleware.ts) gates everything under `/admin` (except `/admin/login`) on that cookie. Admin nav must stay hidden from student navigation.

### Domain logic (mastery / adaptive repetition)

- Pure functions live in [types/index.ts](types/index.ts): `getMasteryLevel(score)` (0–20 new / 21–50 learning / 51–80 familiar / 81–100 mastered) and `getMasteryDelta(rating)` (unknown −10, recognized +5, learned +10).
- The "lower mastery appears more often" weighting and all stat/streak bookkeeping live in [services/progress.ts](services/progress.ts) and `getVocabularyForStudy` in [services/vocabulary.ts](services/vocabulary.ts). Mastery is clamped to 0–100. Recording a flashcard result also recomputes word counts and bumps the exercise/streak stats — keep these side effects together.

### Schemas pattern

Per content type there are up to three Zod shapes (see [schemas/vocabulary.ts](schemas/vocabulary.ts)): a **form schema** (no transforms, used by RHF), a **CSV-row schema** (with transforms, used by import), and a `to<X>Payload()` converter that turns form values into the DB payload. Empty optional strings convert to `undefined` so nullable columns stay null. Reuse this pattern for new content types.

### Database

Migrations: [supabase/migrations/001_initial_schema.sql](supabase/migrations/001_initial_schema.sql) (content + user tables, initially permissive RLS) and [supabase/migrations/002_student_auth.sql](supabase/migrations/002_student_auth.sql) (repoints `user_vocabulary_progress`/`user_stats` to `auth.users`, adds the `handle_new_user` trigger, tightens RLS to `auth.uid() = user_id`). Content tables (`vocabulary`, `grammar_lessons`, `sentences`, `translation_exercises`) keep public-read RLS. `hsk_level` is `CHECK BETWEEN 1 AND 3` everywhere. Seed data: [supabase/seed.sql](supabase/seed.sql) (HSK1 core vocabulary).

---

## Conventions & rules

- **Dynamic rendering (mandatory)**: never render a section, label, or container for a field that is null/undefined. Optional vocab fields (`traditional`, `stroke_count`, `radical`, `components`) must be entirely absent from the DOM when empty — no empty placeholders or hidden labels.
- **Component priority**: existing shadcn component → composition of shadcn components → custom (custom must be justified).
- **Translation comparison**: normalize before comparing (trim, collapse double spaces, lowercase) — use [lib/normalize.ts](lib/normalize.ts).
- **CSV import**: each content type has an independent schema; validate every row before insert and surface row-level errors. Bulk insert chunks rows (50 at a time) and reports per-chunk failures — avoid silent partial corruption.
- **Design tokens** in [app/globals.css](app/globals.css) are fixed; do not change colors/radius without explicit instruction. Dark mode is required (`next-themes`). UI is English only — no Spanish strings anywhere.

---

## Environment

Required in `hsk-platform/.env.local` (see `.env.local.example`):

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
ADMIN_USERNAME=
ADMIN_PASSWORD=
```

## Out of scope (per PRD)

No AI/chatbots, no speech/pronunciation, no handwriting recognition (writing canvas is self-check only), no multiplayer/social, no paid plans, no notifications, no external educational APIs.
