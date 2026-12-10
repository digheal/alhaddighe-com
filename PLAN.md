# alhaddighe.com plan

Personal home page for Alhad Dighe, aimed at employers, recruiters, and clean energy peers. Polished and quiet with a few playful touches. Alhad edits it in a browser without code. No deadline.

Alhad is non technical. Explain choices in plain language and give context when asking him to do something.

## Look and feel

- Clean and minimal. White space, sharp type, subtle motion. The writing leads.
- Accent color: burnt orange `#C2571A`. Passes contrast on white, so it works for links and buttons.
- Light and dark mode. Works well on phones.
- Respect reduced motion settings.

## Pages

Quiet document style, chosen by Alhad in December 2026: one serif typeface (Source Serif 4), one narrow column, dates in a left margin, no tags, icons or boxes. Dark mode follows the visitor's device. A faint grid sits at the top of each page with slow blue dots drifting along it, borrowed from the Electric Kitchen site (`src/scripts/grid-dots.ts`). Dots stay out of the text column, skip phones, and are off for reduced motion.

| Page | Contents |
|---|---|
| About (home, `/`) | Name, short intro, then Work, Projects, Writing, Education and Elsewhere as dated rows. Roles at StopWaste (BayREN Green Labeling program manager) and CELI (Facilitation Coordinator) |
| Projects (`/projects/`) | Data analysis write ups. One Markdown file each in `src/content/projects/`, with chart images and a link to the GitHub repo |
| Blog (`/blog/`) | Posts Alhad writes himself as Markdown files in `src/content/blog/` (see README) |

Contact form and the grid mix widget can be added to the home page later.

## Interactive features

| Feature | Notes |
|---|---|
| Status note | One line, editable in the CMS |
| Latest posts | Newest posts on Home, updates on publish |
| Grid mix widget | Live California grid mix (where power comes from right now). A Cloudflare function fetches public CAISO data on a schedule and caches it, so the page stays fast |
| Cursor effects | Gentle hover reactions on links and cards. Off for reduced motion |
| Contact form | Sends through Resend (domain already verified on alhaddighe.com, shared with two other projects). Messages go to a new address at alhaddighe.com forwarded to Alhad's inbox. Email stays hidden. Cloudflare Turnstile for spam |

## Editing

Browser CMS at alhaddighe.com/admin (Sveltia CMS or Decap CMS), GitHub login via a small auth helper on Cloudflare. Alhad can edit posts, the status note, About and Interests text, and upload a new resume PDF. Saving commits to GitHub and Cloudflare rebuilds.

## Tech setup

- Astro, static output. Move to the latest Astro (7.x) at the start of Phase 2.
- Hosted on Cloudflare Workers with static assets. Workers Builds deploys every push to `main` (`npm run build`, then `npx wrangler deploy`). Other branches get preview links via `npx wrangler preview`.
- `src/worker.js` serves `/api/grid` (live CAISO grid mix, cached 5 min) and hands every other request to the static files. "Clean" means solar, wind, geothermal, biomass, biogas, small and large hydro, and nuclear. The share also sets how many grid dots move and how fast, and how green the tab icon is. The response includes today's readings every 15 minutes for the hover chart.
- Cloudflare Web Analytics is on.
- Should cost $0 a month beyond the domain.

## Password lock

Removed in December 2026 at Alhad's request. The site is open to anyone with the link but stays unlisted for good: `noindex` in `src/layouts/Base.astro` and `public/_headers`. Don't remove it.

## Build phases

| Phase | Work | Done when |
|---|---|---|
| 1. Foundation | Repo, Astro, Cloudflare deploy, domain, analytics | Done |
| 2. Design and pages | Clean minimal design and all five pages, placeholders where content is missing | Every page looks right on phone and laptop |
| 3. Editor | /admin CMS and login helper | A test post from /admin shows up within minutes |
| 4. Interactive features | Contact form, grid widget, cursor effects | A test message lands in the inbox and the widget shows current data |
| 5. Content and polish | About copy, resume, first post, speed and accessibility checks | A friend can browse it on their phone with no issues |

## Content still needed from Alhad

- Photo for Home and About
- Resume PDF
- A line or two on how he describes himself (or a draft for him to edit)

## DNS notes

The alhaddighe.com zone also holds other projects. Leave these alone: `home` (our-nest Worker), `ebpug` (Pages), Resend records (`send`, `rsend`, `resend._domainkey`, `_dmarc`), Google site verification, and the Squarespace `_domainconnect` record.
