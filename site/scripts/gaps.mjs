// The gaps still to fill in: every [text in square brackets] in the content that is not a
// link. `npm run gaps` lists each one with its file and line; `--summary` (run by the build)
// prints just the count. Templates, whose names start with "_", are left out.
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { listGaps } from '../src/lib/gaps.mjs';

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = process.env.SITE_CONTENT ? resolve(process.env.SITE_CONTENT) : join(SITE, 'content');

const files = readdirSync(ROOT, { recursive: true })
  .map((name) => name.split('\\').join('/'))
  .filter((name) => name.endsWith('.md') && !name.split('/').at(-1).startsWith('_'))
  .sort();

const gaps = files.flatMap((name) =>
  listGaps(readFileSync(join(ROOT, name), 'utf8')).map((gap) => `content/${name}:${gap.line}  ${gap.text}`),
);

const left = `${gaps.length} ${gaps.length === 1 ? 'gap' : 'gaps'} left to fill in`;
if (gaps.length === 0) console.log('No gaps left.');
else if (process.argv.includes('--summary')) console.log(`${left} (npm run gaps lists them).`);
else console.log(`${gaps.join('\n')}\n\n${left}.`);
