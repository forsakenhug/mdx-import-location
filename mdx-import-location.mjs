import ts from 'typescript';

/** Return zero-based UTF-16 coordinates for the first static module specifier in a parser-provided ESM span. */
export function locateMdxImport(source, esm, specifier) {
  if (typeof source !== 'string' || !Array.isArray(esm) || typeof specifier !== 'string') {
    throw new TypeError('Expected MDX source, ESM metadata and a module specifier');
  }
  const bytes = Buffer.from(source, 'utf8');
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
  for (const { start, end } of [...esm].sort((a, b) => a.start - b.start)) {
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) ||
        start < 0 || end <= start || end > bytes.length) {
      throw new RangeError('ESM metadata span falls outside the source');
    }
    // Parser offsets are byte positions; the AST and editor positions use UTF-16.
    const prefix = decoder.decode(bytes.subarray(0, start));
    const fragment = decoder.decode(bytes.subarray(start, end));
    const ast = ts.createSourceFile('snippet.mts', fragment, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
    for (const statement of ast.statements) {
      if (!ts.isImportDeclaration(statement) && !ts.isExportDeclaration(statement)) continue;
      const node = statement.moduleSpecifier;
      if (!node || !ts.isStringLiteral(node) || node.text !== specifier) continue;
      const offset = prefix.length + node.getStart(ast);
      const lines = source.slice(0, offset).split(/\r\n|[\n\r]/u);
      return { offset, line: lines.length - 1, column: lines.at(-1).length };
    }
  }
  return undefined;
}

