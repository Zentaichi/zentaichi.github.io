# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences, served roughly equally: recruiters and hiring managers scanning experience and skills to decide whether to reach out; clients and collaborators deciding whether to trust this developer with a project; fellow developers discovering work, writing, and side projects. All arrive wanting a fast, credible read of what this person actually builds.

## Product Purpose

A personal portfolio and blog for Ernest Endrino that presents real work and makes it effortless to get in touch. Success is a visitor understanding, within a short visit, what this developer ships and how to contact them.

## Positioning

A developer who ships real production tooling — a guided database-encryption CLI, a Docker-free PHP/desktop stack manager, and a documentation-first healthcare MIS — alongside enterprise information systems for national government, law enforcement, universities, and local government. The credible difference is shipped, specific systems rather than tutorial projects. (Derived from confirmed project and experience content.)

## Operating Context

A single-page home covering hero, experience, education, projects, writing, resume, and contact, plus a Markdown blog with post pages and a downloadable/previewable resume PDF. The site is a static export deployed to Cloudflare Pages at zentaichi.me, with free-tier Pages Functions and D1 behind optional live features: achievements stats, a typing leaderboard, a shared pixel canvas, a guestbook and visit counters. The site must keep working when those are unavailable. Personal facts available for the site: plays Deadlock; is learning Python, Rust and mobile development; likes board games (lately Onitama), dogs and cats, and choose-your-own-adventure stories. Light/dark themes follow system preference with a manual toggle. Existing keyboard-driven extras (terminal mockup, ⌘K palette) are not pinned to be kept.

## Capabilities and Constraints

- Next.js 16 App Router with static export to `out/`; Tailwind CSS 4; TypeScript.
- Markdown blog using gray-matter and remark; one real post currently exists.
- All real facts and links must stay unchanged: name, roles, dates, employers, school, projects, socials, and the email address.
- `/resume.pdf` download and preview, and the `/blog` listing plus post routes, must keep working.
- Light/dark theme toggle with system preference must stay.
- The terminal mockup and command palette are not pinned; they may be reimagined or dropped in the redesign.
- No project screenshots or personal photo exist in the repo; `placeholder.png`/`placeholder.ico` are placeholders, not real assets. Future work must not present them as real imagery or invent testimonials, clients, metrics, or claims.

## Brand Commitments

Name: Ernest Endrino, also known as Zentaichi. Role: Full-Stack Developer. Based in Quezon City, Philippines (PHT, UTC+8); "Available Fri - Sun" and "Open to Work" are currently stated facts. Voice is plain, direct, and technically specific. The site must not drift from the real story or invent claims.

## Evidence on Hand

- Real copy and structured data in `components/portfolio/*.tsx` and `app/page.tsx` (JSON-LD).
- Real resume at `public/resume.pdf` and a resume template at `public/resume.html`.
- One real blog post: `content/blog/learning-new-tech.md`.
- Real external links: GitHub (`github.com/zentaichi`), LinkedIn, and email (`ernest.endrino@gmail.com`).
- No real portrait, project screenshots, testimonials, or press. No product screenshots should be fabricated and passed off as real.

## Product Principles

1. Real facts only — preserve existing content and links; never invent claims, testimonials, or metrics.
2. Distinctive by design — the result must not read as another generic developer portfolio.
3. The work leads — show the actual systems and tools, with concrete specifics over vague adjectives.
4. Inclusive and fast — keyboard access, focus visibility, reduced-motion support, and performance are non-negotiable.
5. Stay shippable — keep the static-export, low-maintenance deployment model intact.

## Accessibility & Inclusion

Keyboard navigation, skip-to-content link, visible focus styles, and `prefers-reduced-motion` support are established requirements and must survive the redesign.
