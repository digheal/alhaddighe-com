import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Blog posts: one Markdown file per post in src/content/blog/.
const blog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/blog" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

// Data analysis projects: one Markdown file per project in src/content/projects/.
const projects = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    github: z.string().url().optional(),
    tags: z.array(z.string()).default([]),
    trend: z.array(z.coerce.number()).default([]), // a few numbers for the small trend line
    map: z.string().optional(), // optional: address of an interactive map to show above the write up, like /maps/sf-green-homes/
    image: z.string().optional(), // optional: picture for the project's card on the Projects page, like /images/my-chart.png

    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, projects };
