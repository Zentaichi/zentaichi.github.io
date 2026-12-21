# Portfolio

Personal portfolio for Ernest Endrino ("Zentaichi"), laid out as a phone home screen on the desktop: widgets at honest, uneven sizes on an asymmetric grid, a floating dock for contact, and a handful of toys backed by Cloudflare Pages Functions and D1. Next.js 16 static export, deployed to Cloudflare Pages at [zentaichi.me](https://zentaichi.me).

## Features

- Widget home screen on a 12-column asymmetric grid (`DESIGN.md`), with an iOS-style edit mode: long-press or "Edit home screen", then drag or use the arrow keys to rearrange. The layout is saved per browser.
- Smart Stack of open-source projects, live Quezon City clock, personal "Off the clock" widget, pettable dog and cat.
- **Achievements:** 23 of them, unlocked by interacting with the site. They're stored in `localStorage`; anonymous totals on the server power "found by N% of visitors".
- **Typing test** (`/play/typing/`): timed (15/30/60/120 s) or word-count (10/25/50/100) runs over my project write-ups, my notes or common words, with punctuation and numbers toggles. Timed runs go on a server-verified leaderboard; every setting keeps a personal best in the browser. Apply `migrations/0002_typing_variant.sql` (`pnpm db:migrate:local` / `:remote`) before deploying.
- **Shared pixel canvas** (`/play/canvas/`): 64 × 64, one pixel every 15 seconds per visitor.
- **Stories** (`/play/stories/`): choose-your-own-adventure stories played like visual novels, with text effects, a story map and a log. Each story is a Markdown file in `content/stories/`; see [`content/stories/README.md`](content/stories/README.md) for the format.
- **Guestbook** (`/guestbook/`): notes publish immediately, behind a word filter and rate limits.
- Live counters: unique daily visits, per-post views and "here now".
- Markdown blog, downloadable resume PDF, light/dark themes, Balatro WebGL backdrop.
- Keyboard navigation everywhere (including the canvas and edit mode), skip link, visible focus rings, reduced-motion support.

The static site keeps working when the API is unreachable: the live widgets show a quiet offline state and nothing else breaks.

## Tech Stack

- **Framework:** Next.js 16 (App Router, static export to `out/`), TypeScript, Tailwind CSS 4 plus `app/globals.css`
- **Backend:** Cloudflare Pages Functions (`functions/`), D1 (SQLite), Turnstile, all on the free tier
- **Blog:** Markdown with gray-matter and remark
- **Package manager:** pnpm

## Getting Started

```bash
pnpm install

# Frontend only (the live features show their offline state)
pnpm dev

# Full stack: static build + Functions + local D1 at http://localhost:8788
cp .dev.vars.example .dev.vars
pnpm db:migrate:local
pnpm dev:full

# Type-check the app and the Functions
pnpm typecheck
```

## Cloudflare setup (one time)

1. **Create the databases:**
   ```bash
   npx wrangler d1 create zentaichi
   npx wrangler d1 create zentaichi-preview
   ```
   Paste the two `database_id` values into `wrangler.toml`.
2. **Apply the schema:**
   ```bash
   pnpm db:migrate:remote
   pnpm db:migrate:preview
   ```
3. **Turnstile:** create a widget in the Cloudflare dashboard (Turnstile → Add site, hostname `zentaichi.me`, mode *Managed*).
4. **Variables** (Pages project → Settings → Variables and Secrets, for both Production and Preview):
   | Name | Type | Value |
   |---|---|---|
   | `HMAC_SECRET` | Secret | a long random string (`openssl rand -base64 32`) |
   | `TURNSTILE_SECRET` | Secret | the Turnstile secret key |
   | `ADMIN_TOKEN` | Secret | another long random string, for moderation |
   The public Turnstile site key is **not** a dashboard variable: it lives in `wrangler.toml` under `[vars]` (and `[env.preview.vars]`) as `TURNSTILE_SITE_KEY`. Because `wrangler.toml` is the source of truth, plain-text variables in the dashboard are read-only and don't reach the build. The browser fetches the key from `GET /api/session` at runtime.
5. **Build command:** use `pnpm build` instead of `npx next build`, so `next-sitemap` runs and the sitemap picks up the new pages.

Pages finds `functions/` and `wrangler.toml` on its own. Once `wrangler.toml` is in the repo, the D1 bindings come from it, not from the dashboard.

## API

All endpoints live under `/api`. Writes made by a person need the `x-session` header: a two-hour signed token that the browser gets from `POST /api/session` after an invisible Turnstile check. Rate limits are keyed on a salted IP hash that rotates daily, so raw IPs are never stored.

| Endpoint | Purpose |
|---|---|
| `POST /api/hit` | Page view (deduplicated per day), visitor registration, presence; returns visits / views / online |
| `POST /api/presence` | Heartbeat every 60s while the tab is visible |
| `GET /api/views?paths=` | View counts for a list of pages |
| `GET` / `POST /api/achievements` | Global unlock totals / report unlocks |
| `GET` / `POST /api/pets` | Site-wide pet tally |
| `POST /api/typing/challenge`, `GET` / `POST /api/typing/scores` | Signed run tokens and the leaderboard |
| `GET` / `POST /api/guestbook` | Notes (paginated with `?before=id`) |
| `GET` / `POST /api/canvas` | Board (`?since=seq` for changes only) / place a pixel |

### Moderation

```bash
# Latest 100 guestbook entries, hidden ones included
curl -H "Authorization: Bearer $ADMIN_TOKEN" https://zentaichi.me/api/admin/guestbook

# Hide (or restore with "hidden": false) an entry
curl -X POST -H "Authorization: Bearer $ADMIN_TOKEN" -H "content-type: application/json" \
  -d '{"id": 12, "hidden": true}' https://zentaichi.me/api/admin/guestbook

# Paint a canvas rectangle back to white (omit the bounds to wipe everything)
curl -X POST -H "Authorization: Bearer $ADMIN_TOKEN" -H "content-type: application/json" \
  -d '{"x0": 10, "y0": 10, "x1": 20, "y1": 20}' https://zentaichi.me/api/admin/canvas
```

The word list lives in `lib/shared/filter.ts`.

### Free-tier budget

Static assets don't count against Functions. A typical page view costs one `/api/hit` request (about 6 D1 writes), plus one heartbeat a minute while the tab is open. The canvas polls every 10s, but only while it is on screen. Public reads are edge-cached for 5 to 300 seconds. That fits comfortably within 100k requests per day and 100k D1 writes per day for a personal site.

## Project Structure

```
├── app/                      # Routes: home, blog, play/*, guestbook, achievements, 404
├── components/
│   ├── portfolio/            # Home screen, grid + edit mode, widgets
│   ├── play/                 # Toys, achievement banner, site runtime
│   ├── blog/ shared/
├── functions/
│   ├── _shared/              # HTTP, crypto, sessions, rate limits, caching
│   └── api/                  # One file per endpoint
├── lib/
│   ├── shared/               # Used by both the browser and Functions (achievements, canvas, typing, filter)
│   ├── client/               # Browser helpers (API, session/Turnstile, achievements store)
│   ├── typing-passages.ts  adventure-story.ts  blog.ts
├── migrations/               # D1 schema
├── content/blog/             # Markdown posts
├── DESIGN.md  PRODUCT.md
└── wrangler.toml
```

## Adding Blog Posts

Create a markdown file in `content/blog/` with frontmatter:

```md
---
title: "Post Title"
date: "2025-01-30"
excerpt: "A brief description of the post."
tags: ["Tag1", "Tag2"]
published: true
---

Your content here...
```

## License

MIT
