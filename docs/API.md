# BALIS API (MVP)

All endpoints are same-origin under `/api`. JSON responses use `{ data: ... }`; errors use `{ error: "..." }`. BALIS exposes two core learning pillars: `baca` and `tulis`. Games are support activities mapped to one of those skills.

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Worker and D1 connectivity |
| GET | `/api/audio` | Public | Returns audio keys registered in `media_assets` |
| POST | `/api/auth/register` | Public | Creates parent account and session; requires `parentConsent: true` |
| POST | `/api/auth/login` | Public | Authenticates parent/admin and creates session |
| POST | `/api/auth/logout` | Session | Deletes current server session |
| GET | `/api/auth/me` | Session | Current account and its child profiles |
| GET | `/api/children` | Session | List owned child profiles |
| POST | `/api/children` | Session | Create an owned child profile (free plan limit: one) |
| GET | `/api/progress?childId=...` | Child owner | Read learning progress |
| POST | `/api/progress` | Child owner | Update one skill's mastery/completion count |
| POST | `/api/writing-attempts` | Child owner | Save canvas trace, score, and target |
| GET | `/api/admin/lessons` | Admin | List lesson records |
| POST | `/api/admin/lessons` | Admin | Create a lesson record |
| GET | `/api/admin/summary` | Admin | Basic account/content/session counters |

Parent ownership is checked server-side for child, progress, and writing-attempt endpoints. Admin access requires a manually promoted account. This MVP has no public admin registration route.
