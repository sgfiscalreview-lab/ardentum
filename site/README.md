# Personal website

A small static website for university applications: a home page that tells the whole story
on one screen, and a page for each side of it. Every word lives in a Markdown file in
`content/`, so changing the site means editing text, not code.

## Filling in the gaps

A gap is anything in square brackets, such as `[your name]`. On the site it shows in grey
with a dashed underline, so nothing unfinished goes unnoticed.

```bash
npm run gaps
```

lists every gap with its file and line, and `npm run build` prints how many are left.
Replace the whole gap, brackets included. In the part at the top of a file, between the two
`---` lines, keep the quotes: `name: "Sam Lee"`. Square brackets followed by an address in
round brackets, `[like this](research.html)`, are a link, not a gap.

| File | What it holds |
|---|---|
| `content/home.md` | Your name, email and links, and the home page |
| `content/pages/*.md` | One file per page: Ardentum, Research, Ventures, Work, Community, Awards, Writing, Now |
| `content/writing/*.md` | Posts for the Writing page |

## Adding a side of you

- **A line on the home page:** add it to the list under "So far" in `content/home.md`.
- **A page of its own:** copy `content/pages/_template.md` and name the copy after the page,
  without the underscore: `sport.md` becomes `sport.html`. Its `menu` number sets its place
  in the menu; leave `menu` out to keep the page out of the menu. Link to it from the home
  page list with `[captain of the chess team](sport.html)`.
- **A post:** copy `content/writing/_example.md` the same way. The Writing page joins the
  menu once there is at least one post. Until then the build warns that the `writing`
  collection is empty; that is expected.

Files whose names start with an underscore are templates and never appear on the site.

## Pictures

Put the file in `public/images/` and write

```html
<img src="images/me.jpg" alt="What the picture shows">
```

Markdown's own `![…](…)` picture syntax looks for the file next to the page instead, and
stops the build with "Could not find requested image".

## Changing the look

- Everything shows in lowercase. Set `lowercase: false` in `content/home.md` to turn that off.
- On the home page, `*text in single stars*` shows in grey, like the "free and open source"
  note after Ardentum.
- Colours, fonts and sizes are in `src/styles/site.css`.
- The efficient frontier on the home page is drawn by `src/lib/frontier.mjs`. Change the
  seed in `src/components/Frontier.astro`, for example `drawFrontier({ seed: 7 })`, to
  scatter the portfolios differently.

## On your computer

You need Node.js 22.23.4 or later.

```bash
cd site
```

```bash
npm install
```

```bash
npm run dev
```

The site opens at http://localhost:4321 and updates as you save. `npm run build` writes the
finished site to `dist/`, and `dist/index.html` also opens straight from the folder.
`npm test` builds the site and checks it: every page, the menu, every link and picture
(including links to a heading on another page, such as `work.html#kristalai`), and,
where Playwright is installed, how the pages look on a phone.

## Putting it online

[Cloudflare Pages](https://pages.cloudflare.com) hosts it for free, like Ardentum. In
Cloudflare: Workers & Pages → Create → Pages → Connect to Git → this repository.

| Setting | Value |
|---|---|
| Production branch | `main` |
| Root directory | `site` |
| Build command | `npm ci && npm run build` |
| Build output directory | `dist` |
| Environment variable `NODE_VERSION` | `22.23.5` |

The site then lives at `https://<project>.pages.dev` and rebuilds on every push. Cloudflare
serves each page without its `.html`, so `research.html` is also at `/research`. To stop
changes elsewhere in the repository from rebuilding it, set the build watch paths in the
project's build settings to include only `site/*`.

**Your own address:** Cloudflare → Domain Registration → register a domain (about $10 a
year for a `.com`), then in the Pages project → Custom domains → add it.

## How it is built

[Astro](https://astro.build) turns the Markdown into plain HTML pages, with the styles
inside each page and no JavaScript. The home-page picture is generated when the site is
built and drawn in with CSS animation, which stays still for anyone who has asked their
device for reduced motion. Links between pages are relative and end in `.html`, so the same
files work on any host and from a folder. The code is in `src/` and the tests in `test/`.
