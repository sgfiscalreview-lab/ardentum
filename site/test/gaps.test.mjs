import { test } from 'node:test';
import assert from 'node:assert/strict';
import { markGaps, slotText, listGaps } from '../src/lib/gaps.mjs';

test('a bracketed gap in text becomes a slot', () => {
  assert.equal(markGaps('<p>Hi [your name].</p>'), '<p>Hi <span class="slot">[your name]</span>.</p>');
});

test('several gaps in one paragraph are all marked', () => {
  const out = markGaps('<p>[a] and [b]</p>');
  assert.equal(out, '<p><span class="slot">[a]</span> and <span class="slot">[b]</span></p>');
});

test('brackets inside links, code and preformatted text stay as they are', () => {
  for (const html of ['<a href="x">[not a gap]</a>', '<p><code>[x]</code></p>', '<pre><code>[x]</code></pre>', '<pre>[x]</pre>']) {
    assert.equal(markGaps(html), html);
  }
});

test('text after a link is still checked', () => {
  assert.equal(markGaps('<p><a href="x">a</a> [gap]</p>'), '<p><a href="x">a</a> <span class="slot">[gap]</span></p>');
});

test('attributes are never touched', () => {
  const html = '<img alt="[picture]" src="x.png">';
  assert.equal(markGaps(html), html);
});

test('slotText escapes the text before marking gaps', () => {
  assert.equal(slotText('A & [b]'), 'A &amp; <span class="slot">[b]</span>');
  assert.equal(slotText('<i>"x"</i>'), '&lt;i&gt;&quot;x&quot;&lt;/i&gt;');
});

test('listGaps finds gaps with their line numbers', () => {
  const source = ['---', 'name: "[your name]"', '---', 'Hello [subject] and [year].'].join('\n');
  assert.deepEqual(listGaps(source), [
    { line: 2, text: '[your name]' },
    { line: 4, text: '[subject]' },
    { line: 4, text: '[year]' },
  ]);
});

test('listGaps skips links, images, references, inline code and code blocks', () => {
  const source = [
    'A [link](research.html) and ![a picture](images/x.png).',
    'A [reference][1] and `[inline code]`.',
    '[1]: https://example.com',
    '```',
    '[inside a code block]',
    '```',
    'One real [gap].',
  ].join('\n');
  assert.deepEqual(listGaps(source), [{ line: 7, text: '[gap]' }]);
});

test('a gap followed by a colon is still a gap', () => {
  assert.equal(markGaps('<p>As of [month and year]:</p>'), '<p>As of <span class="slot">[month and year]</span>:</p>');
  assert.deepEqual(listGaps('As of [month and year]:\n[ref]: https://example.com\n'), [
    { line: 1, text: '[month and year]' },
  ]);
});
