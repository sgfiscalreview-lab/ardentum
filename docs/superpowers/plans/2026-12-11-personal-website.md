# Personal website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static personal website for university applications, in the chosen "graph paper" look, with every personal detail kept in a few plain-text files so the owner can fill the gaps quickly.

**Architecture:** An Astro site in `site/`, separate from Ardentum's code. All words live in Markdown files under `site/content/`; four Astro routes render them through one layout. The build is plain HTML with every internal link relative and ending in `.html`, so the same output works on Cloudflare Pages, from a folder and as a preview. The home-page picture is generated at build time and animated with CSS only: no client-side JavaScript anywhere.

**Tech Stack:** Astro 7.5.0 (static output, built-in Markdown processor, content collections with the `glob` loader), Node 22 built-in test runner, Playwright (pre-installed) for the browser smoke test, Google Fonts (Newsreader, IBM Plex Mono).

**Spec:** No separate design doc: the owner asked for the site to be built straight away. The requirements are below, from the conversation of 10 and 11 December 2026 and mockup C on the private canvas "Personal website".

## Requirements

- Purpose: show every side of the owner to admissions readers, in the spirit of jacobwang.space but in the owner's own look. The home page holds the whole story in one screen; each side can have its own page.
- Look (mockup C): white paper `#fdfdfb` with a blue squared grid (minor lines every 20px `rgba(31,79,130,.06)`, major every 100px `rgba(31,79,130,.13)`); a red margin line `rgba(214,69,65,.42)`, 2px, 42px left of the text column, hidden below 1000px wide; ink `#1d1e20`, muted `#66635c`, accent `#1f4f82` (hover `#183f69`), the best-portfolio mark `#c0392b`; Newsreader for text, IBM Plex Mono for the menu, labels and dates; all text shown in lowercase through CSS, switched off with one setting.
- Home: menu; an efficient frontier drawn in text characters (random portfolios, the frontier, the line from the risk-free rate, `@` at the maximum-Sharpe point) that draws itself in once on load and stays still under reduced motion; intro; a "so far" list with one line per side; a motto; footer links (email, GitHub, LinkedIn; an empty one is hidden).
- Pages: Ardentum and Research written from this repository (no invented facts); Awards and Now as templates with gaps; Writing appears in the menu only once a post exists. One file per page; adding a page means adding a file.
- Gaps: any `[text in square brackets]` that is not a link shows as a dashed slot; `npm run gaps` lists every gap with file and line; `npm run build` prints how many are left.

## Global Constraints

- Node `>=22.23.4` (Astro 7.5.0's engines); `site/.node-version` is `22.23.5`. Astro pinned to exactly `7.5.0`; no other runtime dependencies.
- No client-side JavaScript in the output; CSS inlined into each page (`build.inlineStylesheets: 'always'`), pages written as files (`build.format: 'file'`).
- Content lives in `site/content/`: `home.md`, `pages/*.md`, `writing/*.md`; files whose names start with `_` are templates and are never built.
- In content files, links to other pages and pictures are written from the site root (`research.html`, `images/x.png`); the build adds `../` where a page sits deeper. `404.html` uses `/`-rooted links because hosts serve it at any depth.
- Colours, fonts and sizes exactly as in Requirements.

## Review Focus

1. A real link, image, inline code or code block whose text has square brackets is not turned into a gap (Task 1, `gaps.test.mjs`).
2. With no posts, Writing is missing from the menu and the build still passes; with one post it appears after Awards (Task 1, `menu.test.mjs`).
3. A page file without `menu` is built but not listed; two pages with the same `menu` number sort by title (Task 1, `menu.test.mjs`).
4. Every internal link and picture in the built site points to a file that exists, from top-level and nested pages alike (Task 4, `site.test.mjs`).
5. At 360px wide nothing scrolls sideways and the picture shrinks to fit (Task 5, `site.test.mjs`).

---

### Task 1: Scaffold and helpers

**Files:**
- Create: `site/package.json`, `site/astro.config.mjs`, `site/.gitignore`, `site/.node-version`
- Create: `site/src/lib/paths.mjs`, `site/src/lib/gaps.mjs`, `site/src/lib/menu.mjs`
- Test: `site/test/paths.test.mjs`, `site/test/gaps.test.mjs`, `site/test/menu.test.mjs`

**Interfaces:**
- Produces: `prefixFor(pathname: string): string` (`'/'`, `'/index.html'`, `'/research.html'` give `''`; `'/writing/a.html'` gives `'../'`); `rel(pathname: string, target: string): string` (`target` from the site root, `''` meaning `index.html`); `fixLinks(html: string, prefix: string): string` (prefixes `href`/`src` values that have no scheme and do not start with `/`, `#`, `./`, `../`, `mailto:`, `tel:` or `data:`).
- Produces: `GAP_RE` (`/\[([^\[\]\n]+)\](?![(\[:])/g`); `markGaps(html: string): string` (wraps gaps in text outside tags and outside `a`, `code`, `pre`, `script`, `style` in `<span class="slot">…</span>`); `slotText(text: string): string` (escapes `& < > " '`, then marks gaps); `listGaps(source: string): {line: number, text: string}[]` (skips fenced code, inline code, `[x](y)`, `[x][y]`, `[x]: y`, `![x](y)`).
- Produces: `buildMenu(pages: {id: string, title: string, menu?: number}[], postCount: number): {id, title, href}[]` (Home first with `href: 'index.html'`; then pages with a `menu` number, by number then title; `writing` left out when `postCount === 0`; `href` is `${id}.html`); `footerLinks(data: {email?, github?, linkedin?}): {label, href: string|null, text}[]` (labels Email, GitHub, LinkedIn in that order; empty values left out; a gap value gives `href: null`; email gets `mailto:`).

- [ ] **Step 1: Write the failing tests** — `paths.test.mjs`: the four `prefixFor` cases above; `rel('/writing/a.html', 'research.html') === '../research.html'`; `rel('/', '') === 'index.html'`; `fixLinks('<a href="research.html">', '../')` gives `../research.html`, and `https://x`, `#top`, `/a`, `mailto:a@b.c`, `../x` are left alone. `gaps.test.mjs`: `markGaps('<p>Hi [your name]</p>')` contains `<span class="slot">[your name]</span>`; `<a href="x">[not a gap]</a>`, `<code>[x]</code>`, `<pre>[x]</pre>` unchanged; `slotText('A & [b]')` is `A &amp; <span class="slot">[b]</span>`; `listGaps` on a source with a gap on line 3, a link `[a](b)`, an image, inline code and a fenced block returns only `{line: 3, text: '[your name]'}`. `menu.test.mjs`: Review Focus 2 and 3; `footerLinks({email: 'a@b.c', github: '', linkedin: '[your LinkedIn link]'})` gives Email with `mailto:a@b.c` and LinkedIn with `href: null`.
- [ ] **Step 2: Run** `cd site && node --test test/` — expected: FAIL, modules not found.
- [ ] **Step 3: Implement** the three modules and the scaffold (`package.json` scripts: `dev`, `build` = `node scripts/gaps.mjs --summary && astro build`, `test` = `node --test test/`, `gaps` = `node scripts/gaps.mjs`; `astro.config.mjs` with `build: { format: 'file', inlineStylesheets: 'always' }`). `markGaps` tokenises on `<…>` tags and keeps a count of open `a`/`code`/`pre`/`script`/`style` elements.
- [ ] **Step 4: Run** `cd site && npm install && node --test test/` — expected: all pass.
- [ ] **Step 5: Commit** — `Personal site: scaffold, link and gap helpers`.

### Task 2: The frontier picture

**Files:**
- Create: `site/src/lib/frontier.mjs`, `site/src/components/Frontier.astro`
- Test: `site/test/frontier.test.mjs`

**Interfaces:**
- Produces: `drawFrontier({width = 74, height = 16, seed = 11} = {}): {rows: {ch: string, cls: string|null, delay: number}[][]}`. Classes: `ax` axes, `lb` labels, `pt` portfolios, `fr` efficient frontier, `fi` lower branch, `cm` capital market line, `tp` the `@`. Delays in ms: axes and labels 0; portfolios 150 to 1100 at random; both branches 700 to 1700, growing with distance from the vertex; the line 1500 to 2200 from left to right; `@` 2300.
- `Frontier.astro` renders one `div.r` per row (each with `white-space: pre`) inside `div.fx` with `role="img"` and an `aria-label`; spaces are plain text, every other cell a `span` with its class and `style="--d:<delay>ms"`.

- [ ] **Step 1: Write the failing test** — same output for the same seed; `rows.length === 16` and no row longer than 74; exactly one `@`; the `@` touches a `fr` or `cm` cell; the labels `return` and `risk` are present; every delay is between 0 and 2300.
- [ ] **Step 2: Run** `node --test test/frontier.test.mjs` — expected: FAIL.
- [ ] **Step 3: Implement** by porting the mockup's generator: a seeded generator (mulberry32), the hyperbola `σ(μ) = √(0.15² + 0.75(μ − 0.30)²)`, risk-free rate 0.10, the maximum-Sharpe point found by search, a thin raster (column and row crossings) with characters chosen by slope (`|`, `/`, `\`) and by height within the cell when flat (`'`, `-`, `_`), 300 random portfolios to the right of the frontier.
- [ ] **Step 4: Run** the test — expected: PASS.
- [ ] **Step 5: Commit** — `Personal site: the efficient frontier picture`.

### Task 3: Layout, styles and home page

**Files:**
- Create: `site/src/content.config.mjs`, `site/src/layouts/Page.astro`, `site/src/styles/site.css`, `site/src/pages/index.astro`, `site/content/home.md`, `site/public/favicon.svg`

**Interfaces:**
- Consumes: `rel`, `prefixFor`, `fixLinks`, `markGaps`, `slotText`, `buildMenu`, `footerLinks`, `Frontier.astro`.
- Produces: collections `home` (glob `home.md` in `./content`; `name` string, `description` string default `''`, `lowercase` boolean default `true`, `email`/`github`/`linkedin` strings default `''`), `pages` (glob `['*.md', '!_*.md']` in `./content/pages`; `title`, `menu?` number, `description?`), `writing` (same glob in `./content/writing`; `title`, `date` coerced date, `description?`). `Page.astro` props: `title: string`, `description?: string`, `active: string` (menu id), `absolute?: boolean` (404 only).
- Content HTML comes from `entry.rendered.html`, passed through `fixLinks` then `markGaps`, and set with `set:html`.

- [ ] **Step 1:** Write the layout (head: title, description, Open Graph title and description, theme colour, favicon, fonts; body: menu with `aria-current`, `<main>`, footer), the stylesheet (Requirements' look; home list markers in the accent; `h2` on the home page as a mono label; `em` on the home page muted and upright; blockquote italic without a rule), the home route and `home.md` (copy from mockup C: Ardentum lines from the repo, every unknown as a gap).
- [ ] **Step 2: Run** `npm run build` — expected: `Complete!`, `dist/index.html` with 16 `div.r` rows and at least five `slot` spans.
- [ ] **Step 3: Commit** — `Personal site: layout, look and home page`.

### Task 4: Inner pages and content

**Files:**
- Create: `site/src/pages/[slug].astro`, `site/src/pages/writing/[slug].astro`, `site/src/pages/404.astro`
- Create: `site/content/pages/{ardentum,research,awards,writing,now,_template}.md`, `site/content/writing/_example.md`, `site/public/images/ardentum-optimise.png`, `site/public/images/ardentum-frontier.png` (copied from `frontend/public/screenshots/`)
- Test: `site/test/site.test.mjs` (static part)

**Interfaces:**
- `[slug].astro` builds one page per `pages` entry: a mono `/<id>` label, the title, the content; for `writing` it adds the posts, newest first, each with a mono date. `writing/[slug].astro` builds one page per post. `404.astro` uses `absolute`.
- Research facts come from `frontend/src/lib/studies.ts` (titles, summaries, slugs, Research Notes 1 to 3, November 2026) and the abstract of `one-over-n`; links go to `https://ardentum-frontend.pages.dev/research/studies/<slug>` and `https://github.com/clumstantine/ardentum/tree/main/research`.

- [ ] **Step 1: Write the failing test** — after a build: `index.html`, `ardentum.html`, `research.html`, `awards.html`, `now.html`, `404.html` exist; the menu in `index.html` reads Home, Ardentum, Research, Awards, Now; `research.html` links to all three study notes; every relative `href` and `src` in every HTML file resolves to a file in `dist` (Review Focus 4; `404.html` checked from the root).
- [ ] **Step 2: Run** `npm run build && node --test test/site.test.mjs` — expected: FAIL.
- [ ] **Step 3: Implement** the three routes and the content files.
- [ ] **Step 4: Run** again — expected: PASS.
- [ ] **Step 5: Commit** — `Personal site: Ardentum, Research, Awards, Writing and Now pages`.

### Task 5: Gaps list, README and browser check

**Files:**
- Create: `site/scripts/gaps.mjs`, `site/README.md`
- Modify: `site/test/site.test.mjs` (browser part)

**Interfaces:**
- Consumes: `listGaps`.
- `node scripts/gaps.mjs` prints `content/home.md:6  [your name]` lines and a total, exit code 0; `--summary` prints only `N gaps left to fill in (npm run gaps lists them).` or `No gaps left.`

- [ ] **Step 1: Write the failing test** — Playwright on `file://…/dist/index.html`: at 360×800 and 1280×900, `scrollWidth <= innerWidth` (Review Focus 5); with `reducedMotion: 'reduce'` the `@` is fully visible at once; `research.html` at 360px has no sideways scroll either.
- [ ] **Step 2: Run** `node --test test/site.test.mjs` — expected: FAIL until the styles hold at 360px.
- [ ] **Step 3: Implement** the script and the README (filling in, adding a side or a post, pictures, lowercase switch, running locally, Cloudflare Pages settings: root `site`, build `npm run build`, output `dist`; a custom domain).
- [ ] **Step 4: Run** `npm test` and `npm run gaps` — expected: all pass; the gaps list matches the brackets in `content/`.
- [ ] **Step 5: Commit** — `Personal site: gaps list, README and browser check`.
