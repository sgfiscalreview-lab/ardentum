import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMenu, footerLinks } from '../src/lib/menu.mjs';

const pages = [
  { id: 'now', title: 'Now', menu: 5 },
  { id: 'research', title: 'Research', menu: 2 },
  { id: 'writing', title: 'Writing', menu: 4 },
  { id: 'ardentum', title: 'Ardentum', menu: 1 },
  { id: 'awards', title: 'Awards', menu: 3 },
];

test('the menu starts at home and follows the menu numbers', () => {
  const menu = buildMenu(pages, 1);
  assert.deepEqual(menu.map((m) => m.id), ['home', 'ardentum', 'research', 'awards', 'writing', 'now']);
  assert.equal(menu[0].href, 'index.html');
  assert.equal(menu[1].href, 'ardentum.html');
});

test('writing stays out of the menu until there is a post', () => {
  assert.deepEqual(buildMenu(pages, 0).map((m) => m.id), ['home', 'ardentum', 'research', 'awards', 'now']);
});

test('a page without a menu number is left out of the menu', () => {
  const menu = buildMenu([...pages, { id: 'hidden', title: 'Hidden' }], 0);
  assert.ok(!menu.some((m) => m.id === 'hidden'));
});

test('pages with the same menu number sort by title', () => {
  const menu = buildMenu([{ id: 'b', title: 'Beta', menu: 1 }, { id: 'a', title: 'Alpha', menu: 1 }], 0);
  assert.deepEqual(menu.map((m) => m.id), ['home', 'a', 'b']);
});

test('footer links skip empty values and keep gaps without a link', () => {
  const links = footerLinks({ email: 'a@b.c', github: '', linkedin: '[your LinkedIn link]' });
  assert.deepEqual(links, [
    { label: 'Email', href: 'mailto:a@b.c', text: 'a@b.c' },
    { label: 'LinkedIn', href: null, text: '[your LinkedIn link]' },
  ]);
});

test('footer links keep web addresses as they are', () => {
  assert.deepEqual(footerLinks({ github: 'https://github.com/someone' }), [
    { label: 'GitHub', href: 'https://github.com/someone', text: 'https://github.com/someone' },
  ]);
});

test('footer links written without https:// still go to the web address', () => {
  assert.deepEqual(footerLinks({ github: 'github.com/someone', linkedin: 'www.linkedin.com/in/someone' }), [
    { label: 'GitHub', href: 'https://github.com/someone', text: 'github.com/someone' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/someone', text: 'www.linkedin.com/in/someone' },
  ]);
});
