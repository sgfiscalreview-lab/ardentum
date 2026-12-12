import { resolve } from 'node:path';
import { defineConfig } from 'astro/config';

// The tests also build from a copy of the content (SITE_CONTENT, read in
// src/content.config.mjs). That build gets its own cache beside the copy, so the two
// never mix.
const copy = process.env.SITE_CONTENT;

// One HTML file per page (research.html), with the styles inside it, so the built site is
// plain files that work on any host and straight from a folder.
export default defineConfig({
  build: { format: 'file', inlineStylesheets: 'always' },
  ...(copy ? { cacheDir: resolve(copy, '..', 'astro-cache') } : {}),
});
