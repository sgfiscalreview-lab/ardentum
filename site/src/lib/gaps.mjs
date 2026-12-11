// A gap is text in square brackets that is not a link, such as "[your name]". The site shows
// each gap as a dashed slot, and `npm run gaps` lists them, so nothing is left unfilled by
// accident.

/** Square-bracketed text with at least one visible character, not followed by ( [ or : */
export const GAP_RE = /\[([^\[\]\n]*[^\s\[\]][^\[\]\n]*)\](?![(\[:])/g;

const SKIP = new Set(['a', 'code', 'pre', 'script', 'style']);

/** Wraps every gap in the text of `html` in <span class="slot">, outside links and code. */
export function markGaps(html) {
  let inside = 0;
  return html
    .split(/(<[^>]*>)/)
    .map((part) => {
      if (part.startsWith('<')) {
        const tag = /^<(\/?)([a-zA-Z][\w-]*)/.exec(part);
        if (tag && SKIP.has(tag[2].toLowerCase())) {
          if (tag[1]) inside = Math.max(0, inside - 1);
          else if (!part.endsWith('/>')) inside += 1;
        }
        return part;
      }
      return inside > 0 ? part : part.replace(GAP_RE, '<span class="slot">$&</span>');
    })
    .join('');
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Plain text (such as a value from a file's top section) as HTML, with its gaps marked. */
export function slotText(text) {
  return markGaps(String(text).replace(/[&<>"']/g, (c) => ESCAPES[c]));
}

/** Every gap in a Markdown file, with its line number, ignoring links and code. */
export function listGaps(source) {
  const found = [];
  let fence = null;
  source.split(/\r?\n/).forEach((raw, i) => {
    const marker = /^\s*(`{3,}|~{3,})/.exec(raw);
    if (marker) {
      if (!fence) fence = marker[1][0];
      else if (marker[1][0] === fence) fence = null;
      return;
    }
    if (fence || /^\s*\[[^\]]+\]:\s/.test(raw)) return;
    const text = raw
      .replace(/`[^`]*`/g, '')
      .replace(/!?\[[^\[\]\n]*\]\([^)]*\)/g, '')
      .replace(/\[[^\[\]\n]*\]\[[^\]]*\]/g, '');
    for (const m of text.matchAll(GAP_RE)) found.push({ line: i + 1, text: m[0] });
  });
  return found;
}
