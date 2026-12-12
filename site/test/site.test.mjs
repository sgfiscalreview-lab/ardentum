// Builds the site twice, from the content as it stands and from a copy with one post added,
// then checks the built files: that every page in content/pages exists, the menu, the
// research links, that every link and picture points to a real file (and a link to a part of
// a page to a heading that is there), and that no page runs JavaScript. The last checks
// open the pages in a browser, and are skipped where Playwright is not installed.
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ASTRO = join(SITE, 'node_modules', 'astro', 'bin', 'astro.mjs');
const DIST = join(SITE, 'dist');
let withPost; // the build made from the copy with a post
let copyKeptToItself; // whether that build left the site's own content cache alone

function build(outDir, env = {}) {
  execFileSync(process.execPath, [ASTRO, 'build', '--outDir', outDir], {
    cwd: SITE,
    env: { ...process.env, ...env },
    stdio: 'pipe',
  });
}

before(() => {
  build(DIST);
  const copy = mkdtempSync(join(tmpdir(), 'site-test-'));
  cpSync(join(SITE, 'content'), join(copy, 'content'), { recursive: true });
  mkdirSync(join(copy, 'content', 'writing'), { recursive: true });
  writeFileSync(
    join(copy, 'content', 'writing', 'a-first-post.md'),
    '---\ntitle: A first post\ndate: 2026-12-01\n---\n\nSee [the studies](research.html).\n\n' +
      '<img src="images/ardentum-frontier.png" alt="A picture">\n',
  );
  withPost = join(copy, 'dist');
  const store = join(SITE, 'node_modules', '.astro', 'data-store.json');
  const storeBefore = readFileSync(store, 'utf8');
  build(withPost, { SITE_CONTENT: join(copy, 'content') });
  copyKeptToItself = readFileSync(store, 'utf8') === storeBefore;
});

const read = (dir, file) => readFileSync(join(dir, file), 'utf8');

function menuOf(html) {
  const nav = /<nav[^>]*>([\s\S]*?)<\/nav>/.exec(html)[1];
  return [...nav.matchAll(/<a[^>]*>\s*([^<]*?)\s*<\/a>/g)].map((m) => m[1]);
}

function htmlFiles(dir) {
  return readdirSync(dir, { recursive: true })
    .filter((name) => name.endsWith('.html'))
    .map((name) => join(dir, name));
}

/**
 * Links and pictures in the built pages that do not point to a file in `dir`, and links to a
 * part of a page (`work.html#kristal`) where that page has nothing with that id.
 */
function brokenLinks(dir) {
  const broken = [];
  for (const file of htmlFiles(dir)) {
    for (const [, value] of readFileSync(file, 'utf8').matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      const [path, fragment] = [value.split(/[?#]/)[0], value.split('#')[1]];
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(path)) continue;
      const target = !path ? file : path.startsWith('/') ? join(dir, path) : join(dirname(file), path);
      let found = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
      if (found && fragment) {
        const page = statSync(target).isFile() ? target : join(target, 'index.html');
        found = readFileSync(page, 'utf8').includes(` id="${fragment}"`);
      }
      if (!found) broken.push(`${relative(dir, file)} → ${value}`);
    }
  }
  return broken;
}

/** The pages in content/pages, each with the title and menu number from the top of its file. */
function contentPages() {
  const dir = join(SITE, 'content', 'pages');
  return readdirSync(dir)
    .filter((name) => name.endsWith('.md') && !name.startsWith('_'))
    .map((name) => {
      const top = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, name), 'utf8'))[1];
      const field = (key) => new RegExp(`^${key}:[ \\t]*(.*?)[ \\t]*$`, 'm').exec(top)?.[1].replace(/^(["'])(.*)\1$/, '$2');
      const menu = field('menu');
      return { id: name.slice(0, -3), title: field('title'), menu: menu === undefined ? undefined : Number(menu) };
    });
}

/** The menu the content asks for: Home, then every page with a menu number, in that order. */
function expectedMenu({ withWriting }) {
  const listed = contentPages()
    .filter((p) => p.menu !== undefined && (withWriting || p.id !== 'writing'))
    .sort((a, b) => a.menu - b.menu || a.title.localeCompare(b.title));
  return ['Home', ...listed.map((p) => p.title)];
}

/** Every page the site should have when there are no posts. */
const builtPages = () => [
  'index.html',
  ...contentPages()
    .filter((p) => p.id !== 'writing')
    .map((p) => `${p.id}.html`),
  '404.html',
];

test('the build from the copy keeps its own cache, so it never mixes with the real content', () => {
  assert.equal(copyKeptToItself, true);
});

test('every page in content/pages is built, with the home page and the missing-page page', () => {
  assert.ok(builtPages().length > 3, 'no pages found in content/pages');
  for (const file of builtPages()) {
    assert.ok(existsSync(join(DIST, file)), `${file} is missing`);
  }
});

test('with no posts, the menu follows the menu numbers, and Writing is left out and not built', () => {
  assert.deepEqual(menuOf(read(DIST, 'index.html')), expectedMenu({ withWriting: false }));
  assert.equal(existsSync(join(DIST, 'writing.html')), false);
});

test('with a post, Writing takes its place in the menu and lists the post with its date', () => {
  const menu = menuOf(read(withPost, 'index.html'));
  assert.deepEqual(menu, expectedMenu({ withWriting: true }));
  assert.ok(menu.includes('Writing'));
  const writing = read(withPost, 'writing.html');
  assert.match(writing, /href="writing\/a-first-post\.html"/);
  assert.match(writing, /2026-12-01/);
  assert.ok(existsSync(join(withPost, 'writing', 'a-first-post.html')));
});

test('the research page links to all three study notes', () => {
  const html = read(DIST, 'research.html');
  for (const slug of ['one-over-n', 'currency-hedging', 'promised-versus-realised']) {
    assert.ok(html.includes(`href="https://ardentum-frontend.pages.dev/research/studies/${slug}"`), slug);
  }
});

test('the link check notices a link to a heading that is not on the page', () => {
  const dir = mkdtempSync(join(tmpdir(), 'site-links-'));
  writeFileSync(join(dir, 'a.html'), '<a href="b.html#there">x</a> <a href="b.html#gone">y</a> <a href="#nowhere">z</a>');
  writeFileSync(join(dir, 'b.html'), '<h2 id="there">There</h2>');
  assert.deepEqual(brokenLinks(dir), ['a.html → b.html#gone', 'a.html → #nowhere']);
});

test('every link and picture points to something that exists, from every page', () => {
  assert.deepEqual(brokenLinks(DIST), []);
  assert.deepEqual(brokenLinks(withPost), []);
});

test('no page runs JavaScript', () => {
  for (const file of [...htmlFiles(DIST), ...htmlFiles(withPost)]) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /<script/i, file);
  }
});

let chromium = null;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  // No browser here: the checks below are skipped.
}
const browserCheck = { skip: chromium ? false : 'Playwright is not installed' };
const PAGES = builtPages();

async function withBrowser(work) {
  const browser = await chromium.launch();
  try {
    await work(browser);
  } finally {
    await browser.close();
  }
}

test('nothing sticks out sideways on a phone or a laptop', browserCheck, () =>
  withBrowser(async (browser) => {
    for (const [width, height] of [
      [360, 800],
      [1280, 900],
    ]) {
      const page = await browser.newPage({ viewport: { width, height } });
      for (const file of PAGES) {
        await page.goto(pathToFileURL(join(DIST, file)).href);
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        assert.ok(scrollWidth <= width, `${file} is ${scrollWidth}px wide in a ${width}px window`);
        // Something too wide on the left is cut off rather than scrolled to, so check edges too.
        const cutOff = await page.evaluate(() =>
          [...document.querySelectorAll('body *')]
            .filter((el) => {
              const box = el.getBoundingClientRect();
              return box.width > 0 && (box.left < -0.5 || box.right > innerWidth + 0.5);
            })
            .map((el) => `${el.tagName.toLowerCase()}.${el.className}`),
        );
        assert.deepEqual(cutOff, [], `${file} in a ${width}px window`);
      }
      await page.close();
    }
  }),
);

test('the paragraphs at the top of the home page have space between them', browserCheck, () =>
  withBrowser(async (browser) => {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(join(DIST, 'index.html')).href);
    const gaps = await page.evaluate(() => {
      const paragraphs = [...document.querySelectorAll('.home > p')];
      return paragraphs
        .slice(1)
        .map((p, i) => Math.round(p.getBoundingClientRect().top - paragraphs[i].getBoundingClientRect().bottom));
    });
    for (const gap of gaps) assert.ok(gap >= 8, `two paragraphs are only ${gap}px apart`);
  }),
);

test('the picture draws itself in, and is all there at once under reduced motion', browserCheck, () =>
  withBrowser(async (browser) => {
    const markOpacity = () => getComputedStyle(document.querySelector('.fx .tp')).opacity;
    const moving = await browser.newPage();
    await moving.goto(pathToFileURL(join(DIST, 'index.html')).href);
    assert.equal(await moving.evaluate(markOpacity), '0');
    await moving.waitForFunction(() => getComputedStyle(document.querySelector('.fx .tp')).opacity === '1', null, {
      timeout: 6000,
    });
    const still = await browser.newPage({ reducedMotion: 'reduce' });
    await still.goto(pathToFileURL(join(DIST, 'index.html')).href);
    assert.equal(await still.evaluate(markOpacity), '1');
  }),
);
