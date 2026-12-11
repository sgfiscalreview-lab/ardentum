import { defineConfig } from 'astro/config';

// One HTML file per page (research.html), with the styles inside it, so the built site is
// plain files that work on any host and straight from a folder.
export default defineConfig({
  build: { format: 'file', inlineStylesheets: 'always' },
});
