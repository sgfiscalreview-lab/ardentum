// Where the site's words come from. Every page is a Markdown file in ./content; the parts at
// the top of each file (between the --- lines) are checked here, so a typo stops the build
// with a message instead of quietly breaking a page.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Files whose names start with "_" are templates to copy: they are never built.
const BUILT = ['*.md', '!_*.md'];

const home = defineCollection({
  loader: glob({ pattern: 'home.md', base: './content' }),
  schema: z.object({
    name: z.string(),
    description: z.string().default(''),
    lowercase: z.boolean().default(true),
    email: z.string().default(''),
    github: z.string().default(''),
    linkedin: z.string().default(''),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: BUILT, base: './content/pages' }),
  schema: z.object({
    title: z.string(),
    menu: z.number().optional(),
    description: z.string().optional(),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: BUILT, base: './content/writing' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),
  }),
});

export const collections = { home, pages, writing };
