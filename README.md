# alhaddighe.com

Personal site for Alhad Dighe. Built with Astro, hosted on Cloudflare Workers.

## How it deploys

Cloudflare watches this repo. Every push to `main` runs `npm run build` and then `npx wrangler deploy`.

## Editing the home page

The words on the home page (jobs, education, skills, interests) are listed at the top of `src/pages/index.astro`. Colors and spacing live in `src/styles/global.css`.
