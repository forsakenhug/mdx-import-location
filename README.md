# MDX Import Location

When a bundler already knows which static import failed, MDX Import Location finds the quote that starts that specifier in the original document. Feed it the MDX source and the parser's authored ESM byte ranges. It parses the JavaScript statements inside those ranges instead of searching Markdown text for an import.

```js
import { CodeCompiler } from "ferromark";
import { locateMdxImport } from "./mdx-import-location.mjs";

const source = "import {\n\n Widget\n} from './missing'\n\n# Example";
const { metadata } = new CodeCompiler().prepare(source, { format: "mdx" });

locateMdxImport(source, metadata.esm, "./missing");
// { offset: 25, line: 3, column: 7 }
```

Use Node.js 22.12+. In a checkout, run `npm install` and `npm test`. The example assumes the host also uses Ferromark 4.1.0; it is not required by this adapter. All returned coordinates are zero-based UTF-16, suitable for an editor. Pass the exact source that produced the ranges.

The adapter handles static imports and re-exports. It does not resolve files, execute the imported code, guess at missing spans, or locate dynamic imports. When a specifier occurs more than once it returns its first static occurrence. An absent match returns `undefined`.

Regression fixtures include actual metadata emitted by Ferromark 4.1.0 on Linux for the layouts in [Ardo #923](https://github.com/sebastian-software/ardo/issues/923), plus a plain control and UTF-8 text before a CRLF import. The adapter and saved fixtures were tested together on Windows; no changes to Ardo were made and the Vite dev integration was not run.
