import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawFrontier } from '../src/lib/frontier.mjs';

const { rows } = drawFrontier();
const cells = rows.flatMap((row, r) => row.map((cell, c) => ({ ...cell, r, c })));
const text = rows.map((row) => row.map((cell) => cell.ch).join(''));

test('the same seed always draws the same picture', () => {
  assert.deepEqual(drawFrontier(), drawFrontier());
  assert.deepEqual(drawFrontier({ seed: 3 }), drawFrontier({ seed: 3 }));
});

test('the picture is 16 rows of at most 74 characters', () => {
  assert.equal(rows.length, 16);
  for (const row of rows) assert.ok(row.length <= 74, `row of ${row.length}`);
});

test('there is exactly one best portfolio, marked @, on the frontier or the line', () => {
  const marks = cells.filter((cell) => cell.ch === '@');
  assert.equal(marks.length, 1);
  const [mark] = marks;
  assert.equal(mark.cls, 'tp');
  const touches = cells.some(
    (cell) => (cell.cls === 'fr' || cell.cls === 'cm') && Math.abs(cell.r - mark.r) <= 1 && Math.abs(cell.c - mark.c) <= 1,
  );
  assert.ok(touches);
});

test('the axes are labelled return and risk', () => {
  assert.ok(text.some((line) => line.includes('return')));
  assert.ok(text.some((line) => line.includes('risk')));
});

test('it draws a frontier, a line and a cloud of portfolios', () => {
  const count = (cls) => cells.filter((cell) => cell.cls === cls).length;
  assert.ok(count('fr') > 15, `frontier cells: ${count('fr')}`);
  assert.ok(count('cm') > 5, `line cells: ${count('cm')}`);
  assert.ok(count('pt') > 60, `portfolio cells: ${count('pt')}`);
});

test('every delay falls inside the 2.3 second draw-in, the @ last', () => {
  for (const cell of cells) assert.ok(cell.delay >= 0 && cell.delay <= 2300, `${cell.delay}`);
  assert.equal(cells.find((cell) => cell.ch === '@').delay, 2300);
});

test('spaces carry no class', () => {
  for (const cell of cells) if (cell.ch === ' ') assert.equal(cell.cls, null);
});
