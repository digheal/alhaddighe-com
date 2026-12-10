import { frontmatter } from "../data/home.md";

// Edit these on the admin page (Home page section) or in src/data/home.md.
export const github: string = frontmatter.github;
export const linkedin: string = frontmatter.linkedin ?? "";
