// Builds the site twice, from the content as it stands and from a copy with one post added,
// then checks the built files: which pages exist, the menu, the research links, that every
// link and picture points to a real file, and that no page runs JavaScript.
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ASTRO = join(SITE, 'node_modules', 'astro', 'bin', 'astro.mjs');
const DIST = join(SITE, 'dist');
let withPost; // the build made from the copy with a post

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
  build(withPost, { SITE_CONTENT: join(copy, 'content') });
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

/** Links and pictures in the built pages that do not point to a file in `dir`. */
function brokenLinks(dir) {
  const broken = [];
  for (const file of htmlFiles(dir)) {
    for (const [, value] of readFileSync(file, 'utf8').matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      const path = value.split(/[?#]/)[0];
      if (!path || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(path)) continue;
      const target = path.startsWith('/') ? join(dir, path) : join(dirname(file), path);
      const found = existsSync(target) && (statSync(target).isFile() || existsSync(join(target, 'index.html')));
      if (!found) broken.push(`${relative(dir, file)} → ${value}`);
    }
  }
  return broken;
}

test('every page of the site is built', () => {
  for (const file of ['index.html', 'ardentum.html', 'research.html', 'awards.html', 'now.html', '404.html']) {
    assert.ok(existsSync(join(DIST, file)), `${file} is missing`);
  }
});

test('with no posts, Writing is left out of the menu and not built', () => {
  assert.deepEqual(menuOf(read(DIST, 'index.html')), ['Home', 'Ardentum', 'Research', 'Awards', 'Now']);
  assert.equal(existsSync(join(DIST, 'writing.html')), false);
});

test('with a post, Writing comes after Awards and lists the post with its date', () => {
  assert.deepEqual(menuOf(read(withPost, 'index.html')), ['Home', 'Ardentum', 'Research', 'Awards', 'Writing', 'Now']);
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

test('every link and picture points to a file that exists, from every page', () => {
  assert.deepEqual(brokenLinks(DIST), []);
  assert.deepEqual(brokenLinks(withPost), []);
});

test('no page runs JavaScript', () => {
  for (const file of [...htmlFiles(DIST), ...htmlFiles(withPost)]) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /<script/i, file);
  }
});
