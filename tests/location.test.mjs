import assert from 'node:assert/strict';
import test from 'node:test';
import { locateMdxImport } from '../mdx-import-location.mjs';

function fromKnownOffsets(source, ...literalStatements) {
  return literalStatements.map(value => {
    const start = Buffer.byteLength(source.slice(0, source.indexOf(value)));
    return { value, start, end: start + Buffer.byteLength(value) };
  });
}

for (const [label, prefix, statement, specifier, line, column] of [
  ['plain', '', "import X from './missing'", './missing', 0, 14],
  ['indented', '', "  import X from './missing'", './missing', 0, 16],
  ['blank line within import', '', "import {\n\n X\n} from './missing'", './missing', 3, 7],
  ['CRLF before specifier', '', "import X from\r\n  './missing'", './missing', 1, 2],
  ['quoted fence excluded by parser', "> " + '\x60\x60\x60text\n> example\n> \x60\x60\x60\n\n', "import X from './missing'", './missing', 4, 14],
  ['UTF-8 byte vs UTF-16 positions', 'á😀\r\n\r\n', "import { café } from './missing'", './missing', 2, 21],
  ['static re-export from dependency', '', "export { x } from './missing'", './missing', 0, 18],
  ['side effect import', '', "import './missing'", './missing', 0, 7]
]) test(label, () => {
  const source = prefix + statement;
  assert.deepEqual(locateMdxImport(source, fromKnownOffsets(source, statement), specifier),
    {offset:source.indexOf("'"+specifier+"'"), line, column});
});

test('ignores text, dynamic import and literals in non-import statements', () => {
  const stmt = "export const x = './missing'; export const y = import('./missing')";
  const source = "Example text: import './missing'\n\n" + stmt;
  assert.equal(locateMdxImport(source, fromKnownOffsets(source, stmt), './missing'), undefined);
});
test('invalid byte boundaries do not yield false coordinates', () => {
  assert.throws(() => locateMdxImport('é', [{start:1,end:2}], 'x'), TypeError);
  assert.throws(() => locateMdxImport('é', [{start:0,end:3}], 'x'), RangeError);
});

