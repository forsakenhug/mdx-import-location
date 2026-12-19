import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { locateMdxImport } from '../mdx-import-location.mjs';

const captured = readFileSync(new URL('./ferromark-4.1.0.jsonl', import.meta.url), 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const expected = { plain:[0,14], indent:[0,16], blank:[3,7], crlf:[1,2], quote:[4,14], unicode:[2,21] };
for (const {label, src, esm} of captured) test('Ferromark 4.1.0 capture: '+label, () => {
  const [line,column] = expected[label];
  assert.deepEqual(locateMdxImport(src,esm,'./missing'),
    {offset:src.indexOf("'./missing'"),line,column});
});
