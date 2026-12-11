// Every link in the built site is relative, so the same files work on any host, from a
// folder on disk and as a preview. Content files name pages from the site root
// ("research.html", "images/x.png"); these helpers add the "../" a deeper page needs.

/** The "../" steps from a built page (its URL path) back to the site root. */
export function prefixFor(pathname) {
  const parts = pathname.replace(/^\/+/, '').split('/');
  return '../'.repeat(parts.length - 1);
}

/** A link from the page at `pathname` to `target`, named from the site root ('' is home). */
export function rel(pathname, target) {
  return prefixFor(pathname) + (target || 'index.html');
}

const LEAVE_ALONE = /^(?:[a-z][a-z0-9+.-]*:|\/|#|\.{1,2}\/)/i;

/** Adds `prefix` to href and src values written from the site root. */
export function fixLinks(html, prefix) {
  if (!prefix) return html;
  return html.replace(/(\s(?:href|src)=)(["'])(.*?)\2/g, (whole, attr, quote, value) =>
    value === '' || LEAVE_ALONE.test(value) ? whole : `${attr}${quote}${prefix}${value}${quote}`,
  );
}
