# BacaRia

**Belajar Baca, Tulis, dan Bermain Jadi Petualangan Menyenangkan!**

BacaRia is a mobile-first Indonesian literacy-learning MVP for early readers. Its three learning pillars are connected: a child meets a letter or word in reading, practises its shape in the touch-writing studio, then reinforces it in a game or illustrated story.

## Product scope in this MVP

- Visual public landing page, child-facing home dashboard, and two modes: belajar sendiri and belajar bersama orang tua. The landing page introduces the three pillars and both learning modes; payment/pricing checkout remains outside this MVP.
- Reading: A–Z, open syllables, everyday vocabulary, sentence practice, audio prompts, and short illustrated stories.
- Writing: finger/stylus canvas with Lihat, Dengarkan, Ikuti, and Mandiri stages; guide trails for A/B/C/M/S; pen colours, undo, clear, repeat, and a tolerant path-coverage score. The score measures trace coverage, not handwriting recognition.
- Play: 12 interactive activities, including listen-and-pick, letter hunt, letter tap, picture-word matching, syllable ordering, word building, missing letters, sentence ordering, tracing, drawing, word-start writing, and colour play.
- Parent accounts, child profiles, separate reading/writing/game activity progress, and basic lesson CMS for admin users.
- Hono API on Cloudflare Workers, Cloudflare D1 migration, hashed passwords, opaque server-side sessions, and owner-scoped child/progress/writing records.
- PWA shell and local guest progress, with a queued sync for signed-in progress when the connection returns.

## Technology

- React 19 + TypeScript + Vite
- Tailwind CSS 4 (Vite plugin) and a small custom component stylesheet
- Hono on Cloudflare Workers
- Cloudflare D1
- Cloudflare Workers Static Assets through the Cloudflare Vite plugin
- HTML Canvas and Pointer Events for the writing studio

## Run locally

Requirements: Node.js 22+, npm, and a Cloudflare account for a live D1 database.

```bash
npm install
npx wrangler d1 create bacaria-db
```

Copy the returned D1 database UUID into `wrangler.jsonc` at `d1_databases[0].database_id`, then run:

```bash
npm run db:local
npm run dev
```

Open the local Vite URL printed by the command. The D1 local migration is independent of remote/production data.

## Verify

```bash
npm run typecheck
npm test
npm run build
```

A GitHub Actions workflow runs the same three checks on pushes and pull requests to `main`.

## Cloudflare deployment setup

1. Create a D1 database named `bacaria-db` and set its UUID in `wrangler.jsonc`.
2. Apply the schema to the intended environment: `npm run db:remote`.
3. Set the Worker variables/secrets in Cloudflare and run `npm run deploy` only after CI and the environment checks pass.

`APP_ENV=production` is configured in `wrangler.jsonc`. `SESSION_TTL_DAYS` is optional and defaults to 30. There are no payment-provider credentials in frontend code or in `.env.example`.

### Promote the first administrator

Public sign-up always creates a `parent` role. After an owner verifies the account email, promote the account manually through a protected Cloudflare D1 operation:

```sql
UPDATE users SET role = 'admin' WHERE email = 'verified-admin@example.com';
```

Do not expose public admin registration.

## Content and audio

The initial migration seeds the alphabet, syllable rows, vocabulary, sentences, stories, story questions, games, rewards, levels, categories, and settings. The starter admin CMS currently creates and lists lesson records only.

Audio prompts use a registered audio URL from `media_assets` when available. Until recorded Indonesian voice files are uploaded and registered, the browser Indonesian speech synthesis is a fallback, not a substitute for a curated audio library. The Cloudflare R2 binding/upload workflow is not wired in this MVP.

## Offline behavior

The PWA caches the app shell and successfully fetched same-origin scripts, styles, images, and navigation responses. Guest progress is kept locally; signed-in progress can be queued and sent when the browser comes back online. This is a starter offline mode, not a full downloadable content pack or a guaranteed offline story/audio library. The app needs one successful online visit before its shell cache is populated.

## Known MVP gaps before a public child-facing launch

- QRIS checkout, signed callback verification, payment idempotency, and automatic subscription activation are **not implemented**. The database entities are present only as a foundation.
- Email verification, password-reset flow, account/data deletion UI, formal consent/privacy-policy versioning, and a dedicated legal review are not implemented.
- There is no server-side anti-cheat/session challenge for learning scores yet; client-reported progress is validated for ownership and range but is not an authoritative assessment.
- The admin CMS does not yet edit lesson steps, audio/image assets, writing stroke templates, story content, or game logic.
- Only A/B/C/M/S have visual tracing paths in the current canvas. The broader alphabet's full stroke-order dataset is not yet authored.
- Browser speech synthesis varies by device and installed Indonesian voices. Curated recorded audio is required for consistent child guidance.
- Offline cache currently covers app shell and fetched assets, not a managed offline curriculum bundle with conflict-aware per-event sync.
- The UI is not yet formally usability-tested with children, accessibility-audited, or independently security-audited.

## Data safety notes

- Passwords are never stored in plaintext; PBKDF2-SHA-256 hashes with random salts are used.
- The browser stores only an opaque session cookie (`HttpOnly`, `SameSite=Lax`, `Secure` outside development); its hash is stored in D1.
- Child records, progress, and writing attempts are scoped to the signed-in parent in API queries.
- This is a development MVP, not a declaration of compliance or production readiness for children's personal data.
