import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prefixFor, rel, fixLinks } from '../src/lib/paths.mjs';

test('pages at the top of the site need no prefix', () => {
  assert.equal(prefixFor('/'), '');
  assert.equal(prefixFor('/index.html'), '');
  assert.equal(prefixFor('/research.html'), '');
});

test('a page one folder down climbs out once', () => {
  assert.equal(prefixFor('/writing/a.html'), '../');
});

test('rel points from any page to a file named from the site root', () => {
  assert.equal(rel('/writing/a.html', 'research.html'), '../research.html');
  assert.equal(rel('/research.html', 'images/x.png'), 'images/x.png');
});

test('rel turns an empty target into the home page', () => {
  assert.equal(rel('/', ''), 'index.html');
  assert.equal(rel('/writing/a.html', ''), '../index.html');
});

test('fixLinks prefixes links written from the site root', () => {
  assert.equal(fixLinks('<a href="research.html">r</a>', '../'), '<a href="../research.html">r</a>');
  assert.equal(fixLinks('<img src="images/x.png" alt="">', '../'), '<img src="../images/x.png" alt="">');
});

test('fixLinks leaves other links alone', () => {
  for (const href of ['https://example.com', 'http://example.com', '#top', '/a', 'mailto:a@b.c', 'tel:123', '../x.html', './x.html', 'data:image/png;base64,AAAA']) {
    const html = `<a href="${href}">x</a>`;
    assert.equal(fixLinks(html, '../'), html, href);
  }
});

test('fixLinks changes nothing when no prefix is needed', () => {
  assert.equal(fixLinks('<a href="research.html">r</a>', ''), '<a href="research.html">r</a>');
});
