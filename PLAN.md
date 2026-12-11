# alhaddighe.com plan

Personal home page for Alhad Dighe, aimed at employers, recruiters, and clean energy peers. Polished and quiet with a few playful touches. Alhad edits it in a browser without code. No deadline.

Alhad is non technical. Explain choices in plain language and give context when asking him to do something.

## Look and feel

- Clean, quiet, and readable: uses the visitor's device system sans-serif font (`--sans`), soft neutrals, generous white space, and hairline dividers.
- Link color: `#0066cc` in light mode and `#5cadff` in dark mode.
- Light and dark mode: follows the visitor's device by default, with a moon/sun toggle in the header saved in `localStorage`.
- Subtle sunlight tone (`--sun`): background shifts slightly from bright daylight toward a warmer dusk tone as California solar drops.
- Respects `prefers-reduced-motion` across animations and the background dot canvas.

## Pages

One 800px column (`src/styles/global.css`), dates in a left margin, and a faint 24px grid at the top of each page with blue dots drifting along it outside the text column (`src/scripts/grid-dots.ts`).

| Page | Contents |
|---|---|
| About (home, `/`) | Name, short intro, GitHub/LinkedIn buttons, live grid bar, then résumé-style Work, Projects (with sparklines), Writing (auto-hidden when empty), Education, and Elsewhere (shown once a résumé PDF or off-hours line is added) |
| Projects (`/projects/`) | Data analysis write-ups. One Markdown file each in `src/content/projects/`, with optional sparkline trend, chart images, interactive map iframe (`/maps/...`), and GitHub link |
| Blog (`/blog/`) | Posts Alhad writes in `src/content/blog/`. Automatically hidden from the top navigation menu and home page until at least one non-draft post is published |

## Interactive features

| Feature | Notes |
|---|---|
| Grid mix widget | Live California grid mix (`src/worker.js` -> `/api/grid`, cached 5 min from CAISO Today's Outlook). Renders a color-coded bar, summary line, and an expandable daily stacked-area chart (opens on hover, click/tap, or keyboard Enter/Space; closes via button or Escape). Stays hidden if CAISO is down |
| Grid-driven ambience | Clean share sets the count and speed of the drifting grid dots and tints the `AD` SVG tab icon greener; solar share drives the daylight/dusk background tone |
| Interactive project maps | Static HTML + Leaflet + OpenFreeMap basemap (no API key) embedded on project pages, e.g. `/maps/sf-green-homes/` |
| Contact form (optional future) | Not currently active; if added later, can use Resend (domain already verified on `alhaddighe.com`, shared with two other projects) and Cloudflare Turnstile |

## Editing

Browser CMS at [app.pagescms.org](https://app.pagescms.org), configured in `.pages.yml`. Sign in with GitHub to edit `src/data/home.md`, blog posts (`src/content/blog/`), projects (`src/content/projects/`), and upload images into `public/images/` or a résumé PDF. Saving commits to GitHub and triggers a rebuild.

## Tech setup

- Astro 5 (`^5.7.0`), static output in `dist/`.
- Hosted on Cloudflare Workers with static assets (`wrangler.jsonc`). Every push to `main` runs `npm run build` and `npx wrangler deploy`.
- `src/worker.js` serves `/api/grid` and hands all other requests to `env.ASSETS`. Tests: `npm test` (`test/worker.test.js`).
- Cloudflare Web Analytics is on.
- Should cost $0 a month beyond the domain.

## Password lock

Removed in December 2026 at Alhad's request. The site is open to anyone with the link but stays unlisted for good: `noindex` in `src/layouts/Base.astro` (and interactive map HTML) and `public/_headers`. Don't remove it.

## Status

| Phase | Work | Status |
|---|---|---|
| 1. Foundation | Repo, Astro, Cloudflare deploy, domain, analytics | Done |
| 2. Design and pages | System-font quiet résumé layout, light/dark toggle, Projects, Blog (auto-hidden when empty) | Done |
| 3. Editor | Pages CMS setup (`.pages.yml`) and GitHub workflow | Done |
| 4. Interactive features | Live CAISO `/api/grid` bar, daily chart, drifting dots, sunlight tone, tinted favicon, SF Green Homes map | Done |
| 5. Content and polish | Résumé copy filled in, first project published; photo, résumé PDF, and first blog post optional/pending | In progress |

## Content still needed from Alhad

- Photo for Home and About (optional, editable in Pages CMS)
- Résumé PDF (optional, editable in Pages CMS)
- First blog post (optional; Writing and Blog menu appear automatically once published)

## DNS notes

The alhaddighe.com zone also holds other projects. Leave these alone: `home` (our-nest Worker), `ebpug` (Pages), Resend records (`send`, `rsend`, `resend._domainkey`, `_dmarc`), Google site verification, and the Squarespace `_domainconnect` record.
