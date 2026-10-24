# alhaddighe.com

Personal site for Alhad Dighe. Built with Astro, hosted on Cloudflare Workers.

## How it deploys

Cloudflare watches this repo. Every push to `main` runs `npm run build` and then `npx wrangler deploy`.

## Password lock (pre-launch)

`src/worker.js` asks for a password before showing any page. The password is the Cloudflare secret `SITE_PASSWORD`, set in the Worker's Settings, under Variables and Secrets. Any username works.

To launch publicly, delete `src/worker.js` and the `"main"` line in `wrangler.jsonc`.

## Tests

`npm test` checks the password lock.
