# BALIS architecture and implementation boundaries

## Request path

- Browser: React SPA served by Vite/Cloudflare Workers Static Assets.
- `/api/*`: Hono router running in the Cloudflare Worker.
- Persistence: D1 database through the `DB` binding.
- Media: audio URLs are read from `media_assets`; an R2 upload/binding workflow is not included yet.
- Offline: service worker caches the app shell and fetched same-origin assets; guest progress is local and authenticated progress can queue for later sync.

## Responsibilities

- `src/data`: age-neutral starter curriculum and game definitions.
- `src/components`: mascot, account modal, writing canvas.
- `src/lib`: API client, audio fallback, progress queue, PWA registration.
- `src/App.tsx`: navigation and page-level flows.
- `worker`: auth, ownership checks, progress, writing-attempt, and basic admin endpoints.
- `migrations`: relational schema, indexes, foreign keys, and starter seed data.

## Learning model

BALIS has two core learning pillars: BACA and TULIS. Games are categorized as practice activities that reinforce one of these skills, not as a third curriculum pillar.

## D1 entities

33 tables are created in `migrations/0001_init.sql`: users, parent accounts, auth sessions, child profiles, learning levels, lessons and lesson steps, content categories, letters, syllables, vocabulary, sentences, stories and story questions, games and game questions, media assets, writing templates/strokes/exercises/attempts, drawing activities, learning/reading/writing progress, question attempts, sessions, rewards, child rewards, subscriptions, payment transactions, app settings, and admin activity logs.

The migration intentionally normalizes repeated curriculum entities and uses foreign keys/cascades for owner-scoped child data. Several forward-looking entities (payments, full CMS editing, and media upload) are schema foundations and are not fully wired to UI/API flows yet.

## Assessment boundaries

The writing score estimates how much of a guide path is covered by child-drawn points. It is tolerant and useful for a practice hint; it is not handwriting recognition, letter-shape classification, or validated pedagogy. The client reports learning progress, so a determined user can forge values until server-issued activity/session verification is added.
