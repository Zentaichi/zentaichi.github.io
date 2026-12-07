# Portfolio

Personal portfolio for Ernest Endrino ("Zentaichi"), built as a single laminated field-reference card: ruled columns, stamped statuses, a live Manila clock, a card-index, and a real flip to the reverse side for contact details. Next.js 16, static export, deployed to Cloudflare Pages at [zentaichi.me](https://zentaichi.me).

## Features

- Single-page portfolio in a distinctive reference-card design system (`DESIGN.md`)
- Two hairline-ruled columns: capabilities, current work, writing, and resume on the left; selected client systems and open-source projects on the right
- Flip interaction revealing the card's reverse: contact, repositories, resume, availability
- Live Quezon City / PHT time and a rotating "currently building" stamp
- Light "paper stock" and dark "night stock" themes with system detection and manual switch
- Markdown blog with post pages, reading progress, and a card-styled writing index
- Downloadable resume PDF
- Keyboard navigation, skip-to-content link, visible focus rings, reduced-motion support
- Fully responsive from 390px to desktop widths

The former glow-card grid, custom cursor, animated background, terminal mockup, and ⌘K command palette were removed in the redesign.

## Tech Stack

- **Framework**: Next.js 16 (App Router, static export to `out/`)
- **Styling**: Tailwind CSS 4 plus a custom CSS design system in `app/globals.css`
- **Type**: Barlow Condensed (display) and Chivo Mono (data) via `next/font`
- **Theme**: next-themes (class strategy, light default, system-aware)
- **Blog**: Markdown with gray-matter and remark
- **Language**: TypeScript
- **Package Manager**: pnpm
- **Deployment**: Cloudflare Pages
- **Analytics**: Umami (prod-only via hostname detection) + Vercel Analytics

## Getting Started

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build and statically export
pnpm build
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

If your local pnpm version blocks build scripts for puppeteer/sharp, run `./node_modules/.bin/next build` directly — the production build and static export both pass.

## Project Structure

```
├── app/
│   ├── blog/
│   │   ├── [slug]/page.tsx     # Individual blog post (SSG + metadata)
│   │   └── page.tsx            # Blog index, card-styled
│   ├── globals.css             # Reference-card design tokens and components
│   ├── layout.tsx              # Root layout, fonts, theme, analytics
│   ├── not-found.tsx           # Card-styled 404
│   └── page.tsx                # Home (metadata + JSON-LD + ReferenceCard)
├── components/
│   ├── portfolio/
│   │   └── reference-card.tsx  # Entire home surface, including flip reverse
│   ├── blog/blog-post-content.tsx
│   └── shared/                 # Analytics and reading progress
├── content/blog/               # Markdown posts with frontmatter
├── lib/blog.ts                 # Markdown loading and reading time
├── public/resume.pdf           # Generated resume
├── PRODUCT.md                  # Durable product truth
├── DESIGN.md                   # Visual system
└── scripts/capture-review.mjs  # Local screenshot verification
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

## Deployment

This site deploys to Cloudflare Pages:

- **Build command:** `pnpm build`
- **Output directory:** `out`
- **Environment:** Cloudflare Pages auto-deploys on push to `master`
- **Custom domain:** zentaichi.me

Caching is configured via `public/_headers` with immutable cache for hashed assets and short-lived cache for HTML.

## License

MIT
