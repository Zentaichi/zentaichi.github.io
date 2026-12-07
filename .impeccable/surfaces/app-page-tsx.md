---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/blog/page.tsx","app/blog/[slug]/page.tsx","app/not-found.tsx"]
---

## Scope

Home page (`app/page.tsx`), mode Persuade. Audience: recruiters first, then clients and peers. Primary action: contact (email, LinkedIn); resume is supporting proof. Related surfaces inherit the world: `/blog`, `/blog/[slug]`, 404.

## Direction contract

THESIS: The portfolio is a phone home screen laid flat on the desktop: every fact is a widget at its honest size, small for status, medium for a job, large for a flagship project. It refuses the dark hero with glowing pills over a uniform card grid, and the bare text list.

OWN-WORLD: A calm authored wallpaper (soft slate-blue and sand waves; deep slate at night) under continuous-corner widgets (28–32px radius) in near-white or one ink widget, with a soft two-layer contact shadow. Onest throughout, heavy 800 for titles and widget figures. Amber (#ff9f0a family) marks the action, green marks live status as a plain dot. A floating dock holds contact. No glow, no purple, no gradient text.

STORY: In one viewport the recruiter reads who, what role, where and when he is available, that he is open to work, where he works now, one hard number, and what he is building, then emails him from the dock. Scrolling gives proof: projects with screenshots, client systems, experience, skills, education, writing, contact.

FIRST VIEWPORT: Top bar: the Z character mark, "Zentaichi", section links, theme switch. A 6-column widget grid: large name widget (3x2), small PHT clock, ink "Open to work", "Fri – Sun", medium current-role widget, small export metric, a large Smart Stack cycling Vitalis/Horde/Sleepyhead with screenshot slot and page dots, medium "shipped for", small honors, medium latest post, small resume. A floating dock centred at the bottom: Email me (amber, primary), LinkedIn, GitHub, Resume. Signature interaction: the Smart Stack swipes and snaps between projects with the other layers peeking beneath (horizontal, so it never captures page scroll); widgets press with one spring; the Z mark blinks, follows the pointer, winks on email copy, sleeps after 11pm PHT.

FORM: Widget Home Screen, position 1 of 7 (IMPECCABLE’S PICK, chosen over the assigned roll); seed:af1f8c06c15f4360

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Constraints and open items

- Project screenshots are desktop/widescreen; slots are 16:10 browser frames with an honest "screenshot coming" state until the user supplies files in `public/projects/`.
- Terminal, command palette, custom cursor and flip card are dropped.
