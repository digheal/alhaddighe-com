# alhaddighe.com

Personal site for Alhad Dighe. Built with Astro, hosted on Cloudflare Workers.

## How it deploys

Cloudflare watches this repo. Every push to `main` runs `npm run build` and then `npx wrangler deploy`.

Pages are static files. The one exception is `/api/grid`, handled by `src/worker.js`. It fetches California's current fuel mix from CAISO (https://www.caiso.com/outlook/current/fuelsource.csv), caches it for 5 minutes, and every page shows it as a thin bar (home under the intro, other pages under the header). Hovering or tapping the bar opens a chart of the day so far, and the tab icon turns greener when the grid is cleaner. If CAISO is down the bar stays hidden. Tests: `npm test`.

## Editing the site (admin page)

The easy way to change anything is the admin page at https://app.pagescms.org. Sign in with GitHub, open this repo, and you get simple forms for the home page (intro, jobs, education, links), blog posts and projects. Press Save and the site updates in a few minutes. Pictures you upload go in `public/images/`.

The forms are set up in `.pages.yml`. You can also still edit the files directly, as below.

## Writing a blog post

1. Open the folder `src/content/blog/` (on github.com you can do this in the browser).
2. Copy `_template.md` and give the copy a short name, like `heat-pumps-101.md`. That name becomes the web address: alhaddighe.com/blog/heat-pumps-101/
3. Change the title, date and summary between the `---` lines, and delete the `draft: true` line.
4. Write the post below the second `---` in Markdown.
5. Save (commit). The site rebuilds in a minute or two.

Set `draft: true` on any post to hide it. Files whose names start with `_` never show.

## Adding a data project

Same steps, in `src/content/projects/`. Fill in the `github:` line with the link to the project's repo and add `tags`. Put chart images in the same folder and add them with `![what the chart shows](./chart-name.png)`, or put them in `public/images/` and use `![what the chart shows](/images/chart-name.png)`.

## Editing the home page

The words on the home page (intro, jobs, education, off hours, GitHub and LinkedIn links) live in `src/data/home.md`. Colors and spacing live in `src/styles/global.css`.

## Unlisted on purpose

The site tells search engines not to list it, in two places: the `noindex` tag in `src/layouts/Base.astro` and `public/_headers`. Anyone with the link can still visit. Keep both unless Alhad says otherwise.
