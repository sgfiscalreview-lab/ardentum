// `npm run gaps` lists every gap in the content with its file and line; the build prints
// how many are left. Templates (files starting with "_") are left out.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'gaps.mjs');

function content(files) {
  const root = join(mkdtempSync(join(tmpdir(), 'gaps-test-')), 'content');
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  return root;
}

const run = (root, ...args) =>
  execFileSync(process.execPath, [SCRIPT, ...args], { env: { ...process.env, SITE_CONTENT: root } }).toString();

const sample = {
  'home.md': '---\nname: "[your name]"\n---\n\nHi, see [the studies](research.html).\n',
  'pages/now.md': '---\ntitle: Now\n---\n\n- Reading: [a book]\n',
  'pages/_template.md': '---\ntitle: "[the page name]"\n---\n\n[write the page here]\n',
  'writing/_example.md': '---\ntitle: "[a title]"\ndate: 2026-12-11\n---\n',
};

test('lists each gap with its file and line, then the total', () => {
  const out = run(content(sample));
  assert.equal(
    out,
    'content/home.md:2  [your name]\ncontent/pages/now.md:5  [a book]\n\n2 gaps left to fill in.\n',
  );
});

test('the summary is one line', () => {
  assert.equal(run(content(sample), '--summary'), '2 gaps left to fill in (npm run gaps lists them).\n');
  assert.equal(
    run(content({ 'home.md': '---\nname: "[your name]"\n---\n' }), '--summary'),
    '1 gap left to fill in (npm run gaps lists them).\n',
  );
});

test('says so when every gap is filled', () => {
  const root = content({ 'home.md': '---\nname: Sam\n---\n\nHi.\n' });
  assert.equal(run(root), 'No gaps left.\n');
  assert.equal(run(root, '--summary'), 'No gaps left.\n');
});
