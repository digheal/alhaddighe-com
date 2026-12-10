# alhaddighe.com

Personal site for Alhad Dighe. Built with Astro, hosted on Cloudflare Workers.

## How it deploys

Cloudflare watches this repo. Every push to `main` runs `npm run build` and then `npx wrangler deploy`.

## Writing a blog post

1. Open the folder `src/content/blog/` (on github.com you can do this in the browser).
2. Copy `_template.md` and give the copy a short name, like `heat-pumps-101.md`. That name becomes the web address: alhaddighe.com/blog/heat-pumps-101/
3. Change the title, date and summary between the `---` lines, and delete the `draft: true` line.
4. Write the post below the second `---` in Markdown.
5. Save (commit). The site rebuilds in a minute or two.

Set `draft: true` on any post to hide it. Files whose names start with `_` never show.

## Adding a data project

Same steps, in `src/content/projects/`. Fill in the `github:` line with the link to the project's repo and add `tags`. Put chart images in the same folder and add them with `![what the chart shows](./chart-name.png)`.

## Editing the home page

The words on the home page (jobs, education, skills, interests) are listed at the top of `src/pages/index.astro`. Colors and spacing live in `src/styles/global.css`.

## Unlisted on purpose

The site tells search engines not to list it, in two places: the `noindex` tag in `src/layouts/Base.astro` and `public/_headers`. Anyone with the link can still visit. Keep both unless Alhad says otherwise.
