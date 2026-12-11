import { GAP_RE } from './gaps.mjs';

/** The top menu: Home, then every page with a `menu` number, in that order. */
export function buildMenu(pages, postCount) {
  const listed = pages
    .filter((p) => typeof p.menu === 'number' && (p.id !== 'writing' || postCount > 0))
    .sort((a, b) => a.menu - b.menu || a.title.localeCompare(b.title));
  return [
    { id: 'home', title: 'Home', href: 'index.html' },
    ...listed.map((p) => ({ id: p.id, title: p.title, href: `${p.id}.html` })),
  ];
}

const FOOTER = [
  ['email', 'Email'],
  ['github', 'GitHub'],
  ['linkedin', 'LinkedIn'],
];

/** The footer links that have a value; one still holding a gap gets no link. */
export function footerLinks(data) {
  return FOOTER.flatMap(([key, label]) => {
    const text = String(data[key] ?? '').trim();
    if (!text) return [];
    let href = text;
    if (new RegExp(GAP_RE.source).test(text)) href = null;
    else if (key === 'email' && !text.startsWith('mailto:')) href = `mailto:${text}`;
    else if (key !== 'email' && !/^[a-z][a-z0-9+.-]*:/i.test(text)) href = `https://${text.replace(/^\/+/, '')}`;
    return [{ label, href, text }];
  });
}
