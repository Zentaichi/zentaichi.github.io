---
name: Zentaichi Widget Home Screen
description: A developer portfolio laid out as a phone home screen on the desktop, where every fact is a widget at its honest size over a calm authored wallpaper.
colors:
  amber: "#ff9f0a"
  amber-ink: "#241500"
  amber-text: "#9a5b00"
  amber-soft: "#fff1d9"
  green: "#1e9e4a"
  green-text: "#157a38"
  slip: "#c8362b"
  slip-soft: "#fbe3e0"
  ground: "#e9edf1"
  widget: "#fdfdfc"
  widget-2: "#f3f4f6"
  ink: "#17181b"
  ink-2: "#565a62"
  ink-3: "#6e727a"
  hair: "rgba(23, 24, 27, 0.09)"
  hair-strong: "rgba(23, 24, 27, 0.16)"
  inverse: "#17181b"
  inverse-ink: "#f6f6f4"
  inverse-ink-2: "#b9bcc2"
  dock-glass: "rgba(253, 253, 252, 0.9)"
  wallpaper-slate: "#c3d3e4"
  wallpaper-sand: "#e6d2b4"
  wallpaper-mist: "#cbd9e6"
  amber-dark: "#ffaa2b"
  amber-text-dark: "#ffbf5c"
  amber-soft-dark: "#3a2a10"
  green-dark: "#34c464"
  green-text-dark: "#5fd388"
  slip-dark: "#ff7a6b"
  slip-soft-dark: "#3d1c19"
  ground-dark: "#121418"
  widget-dark: "#1e2024"
  widget-2-dark: "#26292e"
  ink-dark: "#f2f2f0"
  ink-2-dark: "#a9adb5"
  ink-3-dark: "#8f939b"
  hair-dark: "rgba(255, 255, 255, 0.08)"
  hair-strong-dark: "rgba(255, 255, 255, 0.15)"
  inverse-dark: "#f2f2f0"
  inverse-ink-dark: "#17181b"
  inverse-ink-2-dark: "#565a62"
  dock-glass-dark: "rgba(30, 32, 36, 0.9)"
  wallpaper-slate-dark: "#1f2d3d"
  wallpaper-sand-dark: "#2e2519"
  wallpaper-mist-dark: "#1d2735"
typography:
  display:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "clamp(3rem, 6.2vw, 5.25rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 4.6vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline-page:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 6vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  headline-sub:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 3vw, 2.1rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  figure:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "40px"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
    fontFeature: "\"tnum\""
  title-lg:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  body-lg:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "\"ss01\""
  prose:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.75
  widget-heading:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.55
  caption:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.55
  button:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1
rounded:
  widget: "30px"
  widget-mobile: "26px"
  inner: "18px"
  button: "18px"
  dock: "26px"
  dock-item: "19px"
  control: "14px"
  banner: "24px"
  pet: "16px"
  app-icon: "14px"
  achievement-tile: "13px"
  tile: "12px"
  swatch: "10px"
  key: "9px"
  url-bar: "8px"
  day-chip: "7px"
  pill: "999px"
spacing:
  gap: "20px"
  gap-mobile: "14px"
  row: "164px"
  widget-pad: "22px"
  widget-pad-mobile: "18px"
  hero-pad: "30px 32px"
  screen-max: "1240px"
  screen-gutter: "clamp(16px, 4vw, 48px)"
  section: "clamp(72px, 9vw, 112px)"
components:
  widget:
    backgroundColor: "{colors.widget}"
    textColor: "{colors.ink}"
    rounded: "{rounded.widget}"
    padding: "22px"
  widget-ink:
    backgroundColor: "{colors.inverse}"
    textColor: "{colors.inverse-ink}"
    rounded: "{rounded.widget}"
    padding: "22px"
  widget-hero:
    backgroundColor: "{colors.widget}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
    rounded: "{rounded.widget}"
    padding: "30px 32px"
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "0 24px"
    height: "52px"
  button-secondary:
    backgroundColor: "{colors.widget-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "52px"
  dock:
    backgroundColor: "{colors.dock-glass}"
    rounded: "{rounded.dock}"
    padding: "7px"
  dock-item:
    textColor: "{colors.ink}"
    rounded: "{rounded.dock-item}"
    padding: "0 16px"
    height: "46px"
  dock-item-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.dock-item}"
    padding: "0 20px"
    height: "46px"
  tile:
    backgroundColor: "{colors.widget-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tile}"
    size: "40px"
  tile-amber:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.tile}"
    size: "40px"
  status-live:
    textColor: "{colors.green-text}"
    typography: "{typography.label}"
  status-build:
    textColor: "{colors.amber-text}"
    typography: "{typography.label}"
  status-rest:
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
  text-link:
    textColor: "{colors.ink}"
    typography: "{typography.widget-heading}"
  browser-frame:
    backgroundColor: "{colors.widget-2}"
    rounded: "{rounded.inner}"
  nav-link:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
    padding: "8px 14px"
  icon-button:
    backgroundColor: "{colors.widget}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    size: "42px"
---

# Design System: Zentaichi Widget Home Screen

## Overview

**Creative North Star: "The Widget Home Screen"**

The portfolio is a phone home screen laid flat on the desktop. Every fact is a widget at its honest size: small for a status or a single number, medium for a job or a list, large for a flagship project or the name. Widgets sit on a calm authored wallpaper of soft slate-blue and sand waves (deep slate and umber at night), with continuous rounded corners, one soft two-layer contact shadow, and a single ink widget for the strongest status. A floating glass dock carries contact, the way a phone dock carries the apps you reach for most.

The system is quiet and physical. There is one typeface (Onest), heavy at 800 for names, titles and widget figures, regular for reading. Colour is almost entirely neutral: near-white or charcoal widgets, ink text in three steps. Amber is the colour of the action and green is the colour of something live, and both stay rare enough to read as signals. Motion is spring and settle: widgets press with one spring and lift two pixels on hover, the grid "unlocks" into place on load, the dock rises, and the Smart Stack snaps between projects horizontally so it never captures page scroll.

The build rejects the dark hero with glowing pills over a uniform card grid, and the bare text list. Glow, purple, and gradient text have no place here.

**Key Characteristics:**
- Widgets at honest, uneven sizes on a 12-column grid (7/5, 5/7, 4/4/4, 3/2/7) that folds to 6 and then 2 columns. The arrangement is deliberately asymmetric, like a home screen someone actually set up, and visitors can rearrange it.
- A personal layer next to the work: Off the clock, pets, the Play folder, live visitors, achievements and the newest guestbook note.
- Continuous corners: 30px widgets (26px on mobile), 18px for anything nested inside one.
- A soft two-layer contact shadow at rest and a deeper lift on hover; no glow.
- Onest only, with 800-weight figures and titles and tabular numerals for numbers.
- Amber for the action, green for live status, neutrals for everything else.
- A living Z mark that blinks, watches the pointer, winks when the email is copied, and sleeps after 11pm PHT.

## Colors

A cool, near-neutral home screen with one warm action colour and one live-status green; every token has a light value and a dark value (the `-dark` keys), swapped by the `.dark` class.

### Primary
- **Dock Amber** (`amber`, `amber-dark`): the action. Fills the primary button, the dock's "Email me", the resume tile, and the face of the Z mark. It is also the focus ring (2.5px, 3px offset), the text selection, the caret, and the hover colour of every link underline. Text on amber is always **Amber Ink** (`amber-ink`), a near-black brown, never white.
- **Amber Text** (`amber-text`, `amber-text-dark`): the readable amber for text on widget surfaces. Used for the "In development" / "WIP" status label and prose list markers.
- **Amber Wash** (`amber-soft`, `amber-soft-dark`): the background of blog blockquotes. Its only use.

### Secondary
- **Live Green** (`green`, `green-dark`): the solid 12px dot on the ink "Open to work" widget. Nothing else.
- **Live Green Text** (`green-text`, `green-text-dark`): the "Production" / "Active" status label, dot and word together.
- The visitors widget's dot is also Live Green, because it reports people on the site right now. When the count is unavailable the dot turns Hair Strong.

### Feedback
- **Slip Red** (`slip`, `slip-dark`): a mistake. Mistyped characters in the typing test, form errors, invalid field borders, the destructive "Reset" in achievements. Never decoration, never a fill larger than a character.
- **Slip Wash** (`slip-soft`, `slip-soft-dark`): the background behind a mistyped character, and the hot end of the missed-keys heatmap (mixed into Inset Grey up to 55%).

### Neutral
- **Wallpaper Ground** (`ground`, `ground-dark`): the page colour under the wallpaper and the fallback while it loads.
- **Widget White** (`widget`) / **Widget Charcoal** (`widget-dark`): every widget surface.
- **Inset Grey** (`widget-2`, `widget-2-dark`): surfaces nested inside a widget: icon tiles, the secondary button, the browser frame, the contact side panel, tags, code blocks, the client note.
- **Ink** (`ink`, `ink-dark`): headings, figures, body text.
- **Ink Two** (`ink-2`, `ink-2-dark`): captions, widget headings, ledes, secondary copy, nav links at rest.
- **Ink Three** (`ink-3`, `ink-3-dark`): the quietest marks only: the corner arrow on link widgets, the off days in the week strip, and the education and certification list bullets. Available days in the week strip are inverse chips (Ink ground, Inverse Ink text), never amber, since they are not tappable.
- **Hairline** (`hair`, `hair-strong`, and their dark values): dividers between list rows, browser frame borders, the dock border, link underlines at rest, page-dot and browser-dot fills, the footer rule.
- **Ink Widget** (`inverse`, `inverse-ink`, `inverse-ink-2`): the single inverted widget. Charcoal with light text in light mode, and it flips to near-white with dark text in dark mode, so it always stands apart from the other widgets.
- **Dock Glass** (`dock-glass`, `dock-glass-dark`): the translucent dock fill, used with an 18px backdrop blur and 1.4 saturation.

### Wallpaper
The wallpaper is an asset, not a token you paint with: `public/wallpaper-light.svg` and `public/wallpaper-dark.svg`, set through the `--wallpaper` custom property and laid on a fixed `body::before` layer (`center / cover`). Each is a diagonal ground gradient (light `#e4eaf1` → `#edeff1` → `#efe9df`; dark `#11151b` → `#131518` → `#18150f`) with three soft-blurred wave bands: slate at the top (`wallpaper-slate`), mist through the middle (`wallpaper-mist`), and sand at the bottom (`wallpaper-sand`). The two files share the same geometry; only the stops change.

### Named Rules
**The Action Amber Rule.** An amber fill means "press this": the primary button, the dock's Email, the resume tile. The Z mark's face and the interaction affordances (focus ring, selection, caret, link-underline hover) are the only other amber. If a surface is amber and isn't tappable or the mark, it's wrong.

**The Live Green Rule.** Green means something is live right now: open to work, in production, active. It appears as a plain dot, sometimes with a word. It is never a button, a background, or decoration.

**The Slip Rule.** Red means you made a mistake that you can fix. It is never used to decorate, warn about a feature, or mark anything that isn't the visitor's own input.

**The Two-Mode Rule.** Every colour is written twice, once in `:root` and once in `.dark`. A new colour without a dark value isn't finished.

## Typography

**Display Font:** Onest (via `next/font`, variable `--face`, weights 400 to 800), falling back to system-ui and sans-serif
**Body Font:** Onest
**Code Font:** ui-monospace, SF Mono, Menlo, Consolas (blog code only)

**Character:** One friendly geometric grotesque doing all the work. The 800 weight with tight negative tracking gives the name and the widget figures the dense, glanceable weight of an iOS widget. Body text is set with stylistic set `ss01`.

### Hierarchy
- **Display** (800, `clamp(3rem, 6.2vw, 5.25rem)`, 0.92, -0.04em; 2.75rem on mobile): the name in the hero widget only.
- **Headline Page** (800, `clamp(2.75rem, 6vw, 4.5rem)`, 0.95): the title of a standalone page (Writing, 404).
- **Headline** (800, `clamp(2.25rem, 4.6vw, 3.5rem)`, 1, -0.04em): section titles below the home grid (Work, Experience, Let's talk).
- **Headline Sub** (800, `clamp(1.6rem, 3vw, 2.1rem)`, 1.1): sub-sections such as Client systems.
- **Figure** (800, 40px, 1, -0.035em, tabular numerals; 34px on mobile): the one number in a small widget and the PHT clock. Units sit beside it at 15 to 18px, 700.
- **Title Large** (800, 28px, 1.05, -0.03em): Smart Stack and project titles; the flagship project goes to 36px.
- **Title** (700, 20px, 1.15, -0.02em; 18px on mobile): the main line inside a small or medium widget. Card and row titles sit between 19 and 22px at 700.
- **Body Large** (400, 17px): the hero summary (44ch max) and page ledes (62ch max).
- **Body** (400, 16px, 1.55): default reading text, 62 to 70ch max.
- **Prose** (400, 17px, 1.75, 68ch max): blog posts; h2 1.75rem 800, h3 1.35rem 700.
- **Widget Heading** (600, 15px, Ink Two): the plain heading that names a widget's contents ("Production systems for").
- **Caption** (400, 14px, 1.4, Ink Two): the supporting line under a widget figure or title.
- **Label** (600, 13px): status labels and tags.

### Named Rules
**The Heavy Figure Rule.** Names, titles and numbers are 800 with negative tracking. Everything else is 400 to 700.

**The Tabular Clock Rule.** Any number that can change or be compared (the clock, metrics, experience periods) uses tabular numerals.

## Layout

The home screen is a 12-column grid (`repeat(12, minmax(0, 1fr))`) with 164px auto rows, a 20px gap, and `row dense` flow, inside a 1240px max-width screen with `clamp(16px, 4vw, 48px)` gutters and 140px of bottom padding so the dock never covers content. Each widget declares its span inline with custom properties: `--c` (desktop columns), `--r` (rows), `--ct` (tablet columns, out of 6) and `--cm` (phone columns, out of 2). The `span()` helper in `components/portfolio/home-screen.tsx` writes them.

Default arrangement (desktop):
- Rows 1–2: name (7×2) | clock (2) and ink availability (3), then the current role (5).
- Rows 3–4: production systems (5), then the export metric (3) and pets (2) | the Smart Stack (7×2), so the weight flips to the right.
- Rows 5–6: Off the clock (4×2) | the Play folder (4×2) | latest note (4), then visitors (2) and achievements (2).
- Row 7: honors (3) | resume (2) | the newest guestbook note (7).
- Two widgets sit slightly off true: pets at −1.6° and the guestbook note at 0.7°. No others.

Breakpoints:
- **≤1080px:** 6 columns, rows grow to fit (`minmax(164px, auto)`), spans come from `--ct`.
- **≤760px:** 2 columns, `minmax(150px, auto)` rows, every widget one row tall, gap 14px, widget radius 26px, widget padding 18px. Spans come from `--cm`. The site nav hides and the dock stretches edge to edge with stacked icon-over-label items. Stack cards put the screenshot above the copy.

Below the home grid, sections start `clamp(72px, 9vw, 112px)` apart and sit on their own 12-column grid: the title (and lede) hang in a 3-column left **rail** and the content fills columns 4–12. Inside the content, a 9-column grid keeps the asymmetry: the flagship project runs full width, then the other two split 5/4 with the second dropped 72px; the lead client is full width with the rest in thirds; skills 5 to education 4; two posts split 5fr/4fr with the second dropped 40px. Contact skips the rail and is pushed two columns in from the left. At ≤1080px the rail stacks above the content; at ≤760px everything is one column with no drops.

Play pages (`/play/*`, `/guestbook/`, `/achievements/`) use the same 12-column split: the main surface spans 7–8 columns and the side panel takes the rest, dropped 40–72px so the two never line up.

On load each home widget "unlocks": it fades up from 0.35 opacity and 1.035 scale over 0.9s with the settle easing, staggered 40ms per widget.

## Elevation & Depth

Depth comes from one soft contact shadow plus tonal steps: the wallpaper sits furthest back, widgets float just above it, and inset grey surfaces sit inside widgets. Shadows always have two layers: a tight 1 to 2px contact shadow and a wide, negatively spread ambient one. In light mode they are tinted slate blue (`rgba(25, 35, 55, …)`); in dark mode they are pure black at higher opacity.

### Shadow Vocabulary
- **Rest** (light `0 1px 2px rgba(25,35,55,.06), 0 12px 32px -10px rgba(25,35,55,.18)`; dark `0 1px 2px rgba(0,0,0,.35), 0 14px 34px -12px rgba(0,0,0,.55)`): every widget, the stack's peeking layers, the theme button.
- **Lift** (light `0 2px 4px rgba(25,35,55,.07), 0 22px 44px -14px rgba(25,35,55,.26)`; dark `0 2px 4px rgba(0,0,0,.4), 0 24px 46px -14px rgba(0,0,0,.65)`): link widgets and the primary button on hover, and the dock at all times.

### Motion
- **Spring** (`cubic-bezier(0.3, 1.25, 0.5, 1)`, 0.4 to 0.45s): physical responses: press, hover lift, corner arrow nudge, page-dot stretch, Z mouth.
- **Settle** (`cubic-bezier(0.22, 1, 0.36, 1)`, 0.25 to 0.9s): arrivals and colour changes: the grid unlock, dock rise, nav hover, eye tracking.
- **Press:** link widgets scale to 0.975, buttons to 0.95 to 0.96, dock items and the theme button to 0.92, with a short 0.15 to 0.18s duration.
- **Jiggle:** in edit mode every widget rocks ±0.45° with alternating durations (0.28 to 0.36s) so they never move in sync. A dragged widget stops, scales to 1.03 and takes the Lift shadow; the drop target shows a 2.5px dashed Ink Three outline. Widgets glide to new slots with a FLIP animation on the settle easing.
- **Banner:** achievement banners drop in from the top with the spring (0.6s) and leave upward with settle (0.38s).
- Reduced motion cuts every animation and transition to near zero and stops the blink. Edit mode then shows a dashed hairline outline instead of the jiggle.

### Named Rules
**The Contact Shadow Rule.** Widgets cast a soft two-layer contact shadow, never a glow, a coloured shadow, or a hard offset. Hover means lift (deeper shadow, up 2px), not light.

## Shapes

The form language is the phone widget: continuous, generous corners that get smaller as you go deeper. Widgets are 30px (26px under 760px). Anything inside a widget is 18px: the browser frame, buttons, code blocks, blockquotes, images in posts. Smaller nested parts step down from there: the theme button and focus ring area 14px, icon tiles 12px, the browser URL bar 8px, week-day chips 7px. Nav links, tags and page dots are full pills. The dock is 26px with 19px items. The Z mark's face is a rounded square (`rx 11.5` on a 40 grid).

Widgets clip their content (`overflow: hidden`); the Smart Stack is the one exception, so its layers can peek below it. Borders are rare: hairlines only for the browser frame, list-row dividers and the dock edge.

**The Nested Corner Rule.** An inner surface's radius is always smaller than its container's: 30 → 18 → 12 → 8. Never put a 30px corner inside a widget.

## Components

### Widget
The unit of the system: one fact, one surface.
- **Corner Style:** 30px (26px mobile).
- **Background:** Widget White / Widget Charcoal.
- **Shadow Strategy:** Rest shadow; link widgets add a spring hover lift (up 2px, Lift shadow) and a 0.975 press, plus a corner arrow (Ink Three) that nudges up and right.
- **Internal Padding:** 22px (18px mobile); hero 30px 32px.
- **Anatomy:** an optional 40px icon tile or figure at the top, then a Title line, then a Caption. Small widgets push content to the bottom edge.

### Clock Widget
A small widget with everything centred: the PHT time as a Figure with its AM/PM unit on the baseline, then "Quezon City" and "PHT · UTC+8" as a centred caption.

### Ink Widget
The one inverted widget, kept for the strongest status ("Open to work"). Inverse background and text, a 12px Live Green dot at the top. Use at most one per screen.

### Page Backdrop
The whole site sits on the Balatro WebGL swirl (React Bits, `components/react-bits/balatro.tsx`): a fixed full-viewport layer above the wallpaper and behind every widget, painted in the wallpaper palette (slate and sand on the page ground in light, deep slate and umber in dark) with the gap colour set to the ground so the page edges melt into it. It is decorative only (the canvas is aria-hidden), takes no pointer events, pauses when the tab is hidden and respects reduced motion; the static wallpaper remains as the no-WebGL fallback.

### Smart Stack
The signature component. A large widget holding the open-source projects as horizontally scroll-snapped cards (`scroll-snap-type: x mandatory`, one card per stop, `overscroll-behavior-x: contain`, so it never hijacks vertical scroll). Each card pairs a 28px 800 title, a status label, a short summary and a "Details" text link with a compact browser frame (copy 0.8fr, frame 1.2fr; stacked frame-first on mobile).
- **Layered peeks:** two shallow layers sit under the bottom edge (11px and 21px down, inset 20px and 42px), each a little darker (`color-mix` of widget and ink at 82/8% and 64/12%) and carrying the Rest shadow, so the stack reads as more cards underneath.
- **Page dots:** 7px Hairline dots inside 22px hit targets, centred 14px from the bottom; the active dot stretches to a 20px Ink pill with the spring easing.
- **Input:** swipe, the dots, or the left and right arrow keys on the focused track. Only the visible card's link can be tabbed to.

### Browser Frame
The slot for a project screenshot: Inset Grey, 18px radius, 1px Hairline border. A 34px bar (26px compact) holds three 9px Hairline dots and the project's host in an 8px-radius URL pill. The view is 16:10 and shows the screenshot `object-fit: cover`, top-aligned.
- **Empty state:** when a project has no image, the view shows a 16px dot grid in Hair Strong with the words "Screenshot coming soon" (13px, 600, Ink Two). It never shows a fake or placeholder image.
- **Adding screenshots:** put the file in `public/projects/` and set the project's `image` (and `imageAlt`) field in `components/portfolio/data.ts`.

### Status Label
A coloured 7px dot plus the status word, 13px 600, coloured as one unit: Live Green Text for Production and Active, Amber Text for In development and WIP, Ink Two for Archived. It sits beside or below a title, never in a chip or pill.

### Buttons
- **Shape:** 18px radius, 52px minimum height.
- **Primary:** Dock Amber fill, Amber Ink text, 17px 700 (16px on mobile), 0 24px padding. Hover lifts 1px with the Lift shadow; press scales to 0.96. One per view: the email address in Contact, "Back to home" on the 404.
- **Secondary:** Inset Grey fill, Ink text, 15px 600, 0 20px padding, a 16px icon with an 8px gap; press scales to 0.95. The copy-email button: its label changes to "Copied" (with a check) or a plain failure message, announced politely.
- **Icon button:** 42px, 14px radius, Widget fill, Rest shadow (the theme switch).

### Text Link
Ink, 15px 600, a 1.5px Hair Strong underline 4px below the text, turning amber on hover, often followed by a 15px up-right arrow. In prose the underline is amber at 2px from the start.

### Navigation
- **Top bar:** the Z mark (36px) plus "Zentaichi" (17px 700) on the left; pill section links (15px 500, Ink Two, Widget fill and Ink on hover) on the right; then the theme button. Section links hide under 760px.
- **Dock:** a phone dock, not a pill navbar. Fixed and centred 14px from the bottom (respecting the safe area) on a Dock Glass shelf (90% opaque, 18px blur, Hairline border, Lift shadow, 28px radius). It holds four apps, each a 50px squircle (15px radius, Rest shadow) with its name in 11px 600 Ink Two underneath: **Email me** (amber, the action, carrying a 14px Live Green "open to work" badge ringed in Widget), **LinkedIn** and **GitHub** (Ink tiles), and **Resume** (a Widget-paper tile with a folded top-right corner). Under a fine pointer the hovered app magnifies to 1.3× and rises 9px while its neighbours go to 1.12×, all on the spring, as on a desktop dock. Once the page has scrolled past 80% of the viewport, a hairline divider and a **Back to top** app (Inset Grey tile, up arrow) slide in at the end; it scrolls smoothly to the top (instantly with reduced motion) and moves focus to the main content. The dock rises in 0.8s after a 0.35s delay. Under 760px it spans the width with 46px tiles and 10.5px names, and nothing magnifies.

### Z Mark
The character mark: an amber rounded square with two Amber Ink oval eyes and a Z drawn as the mouth. It has moods:
- **Blink:** both eyes blink every 5.2s (right eye 40ms behind). Off with reduced motion.
- **Pointer-follow eyes:** the eyes shift up to 1.8px toward the pointer, easing with Settle. Off with reduced motion.
- **Wink:** when the email is copied, the right eye closes into an arc and the mouth tilts and grows for 0.9s.
- **Sleep:** from 11pm to 6am Manila time both eyes close and a small "z" floats up and fades every 2.8s.
- Hovering the brand or the Contact widget gently grows the mouth. Sizes in use: 36 (header), 88 (404), 112 (contact).

### Edit Mode (rearranging the home screen)
The iOS "jiggle" mode. Enter by long-pressing any widget for 560ms or pressing the quiet "Edit home screen" pill (with a grid icon) under the grid. Each widget gets a 36px round Ink handle at its top-left corner with a move icon: drag it onto another widget to insert it there, or focus it and use the arrow keys (Home and End jump to the ends). Links stop navigating while editing. "Done" (amber, the action) or Escape exits; "Reset layout" restores the default order. The order is stored in this browser only (`zt:layout`). Every change is announced through a polite live region.

### Achievement Banner
A notification banner: a 24px-radius Widget surface with the Lift shadow, a 44px Ink tile with the achievement's icon, the title (16px 700) and description (14px Ink Two), and the running count (13px 700, tabular) on the right. One shows at a time, for 4.2s, and hovering keeps it up. It links to `/achievements/` and is announced politely.

### Play Folder
A 4×2 widget that behaves like a home-screen folder: a widget heading ("Play") with an "All toys" text link, then a 2×2 grid of app tiles (Inset Grey, 18px radius), each holding a 46px Ink app icon and a 14px 600 label.

### Personal Widgets
- **Off the clock:** a widget heading and five rows, each a 32px tile icon, a 700 title and an optional 13px Ink Two detail. Only facts Ernest has stated.
- **Pets:** two Inset Grey buttons (dog and cat). A press wiggles the animal, sends a small Ink heart up, and adds to a site-wide tally that is batched every 4.5s.
- **Visitors:** a Live Green dot, the number online as a Figure with "here now", and total visits as the caption.
- **Achievements:** a tile, "N of 23", and "Achievements found".
- **Guestbook note:** the newest note in 21px 700 quotes (two lines max) with the signer below. When there are no notes it invites the visitor to sign.

### Toys
- **Typing test:** a centred row of settings above a full-width typing widget: segmented controls for Time/Words, the length (15/30/60/120s or 10/25/50/100 words) and the text (My work, My notes, Common words), plus Punctuation and Numbers toggles that are struck through when off. The selected segment is an Inverse chip. Live figures sit centred over three visible lines of 28px Onest 500 text in a 980px column; word tests add a 4px Ink progress bar. Untyped characters are Ink Three, correct ones Ink, and mistakes Slip Red on Slip Wash. The caret is a 2.5px amber bar that blinks only while idle. Results show five Figures, a missed-keys keyboard and the score form. Below, the leaderboard (7 columns, each score labelled with its settings) sits beside the personal bests (5 columns, 36px lower). Only timed runs go on the leaderboard.
- **Pixel canvas:** a 64×64 board drawn pixelated inside an 18px-radius frame with a paper-white ground in both themes, plus a crisp two-ring cursor. The side widget shows the coordinates as a Figure, an 8×2 grid of 10px-radius swatches (the selected one gets a 2.5px Ink outline), and a 6px drying bar.
- **Stories:** a shelf of story cards that alternate 7 and 5 columns, the narrow ones 56px lower. Each card has a mood cover with the title set large in it, tags, length, scene count, a segmented endings bar, and Start reading / Continue / Play again. The player is a visual-novel stage: a mood backdrop (night, dawn, day, calm, warm, screen, tense; flat colour, one solid orb, a floor band, never a glow), the place name set huge and faint behind the scene, place and time chips on Dock Glass, and a toolbar (Story map, Log, Auto, text speed). Text types out into a dialogue box at the bottom with an Inverse nameplate for speakers; Next is amber once a line has finished, and Show all unfolds the rest of the scene. Choices rise in as Widget buttons with number keys, which turn amber on hover. Endings get a centred card. The story map is a modal of scene nodes in columns: your path in solid Ink, seen scenes solid, unfound ones dashed with "???", and earlier steps clickable to go back. Text effects (wave, bounce, shake, big, small, slow, fast, fade, code, bold, pause) come from the story files; with reduced motion the moving ones become a weight change.
- **Guestbook:** the form widget sticks in 5 columns and the notes run in 7 beside it. Every other note is indented 48px so the feed reads hand-pinned rather than tabled.

## Do's and Don'ts

### Do:
- **Do** give every fact a widget at its honest size: small for one status or number, medium for a job or list, large for a project.
- **Do** keep widgets at 30px (26px mobile) and nested surfaces at 18px or smaller.
- **Do** use the two-layer Rest shadow on every widget and the Lift shadow only for hover and the dock.
- **Do** press with the spring easing and arrive with the settle easing.
- **Do** set names, titles and widget figures in Onest 800 with negative tracking, and numbers with tabular numerals.
- **Do** write every new colour for both `:root` and `.dark`.
- **Do** show status as a coloured dot plus a word.
- **Do** add real project screenshots by dropping the file in `public/projects/` and setting the project's `image` field in `components/portfolio/data.ts`; until then, leave the honest "Screenshot coming soon" state.

### Don't:
- **Don't** add glow: no coloured shadows, neon edges or blurred light behind widgets.
- **Don't** use purple, and don't use gradient text.
- **Don't** put a small label, kicker or eyebrow above a heading; let the heading or widget heading name the content.
- **Don't** use amber for anything except the action (and the Z mark and focus affordances).
- **Don't** use green for anything except live status.
- **Don't** use placeholder or fabricated imagery in a browser frame.
- **Don't** let the Smart Stack or any widget take over vertical page scroll.
- **Don't** add a second typeface for headings.
- **Don't** tilt more than two widgets, or tilt anything past 2°.
- **Don't** use Slip Red for anything except the visitor's own mistakes.
- **Don't** invent personal facts for Off the clock, the typing passages or anywhere else. A toy may be fiction only when it says so.
