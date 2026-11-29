// One self-contained ES module per loader (its core inlined, no React), for the plain HTML export.
// Each exports { def, loader, mount }. usage: node scripts/standalone.mjs --out dist/v
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loaders } from './lib.mjs';

const out = process.argv[process.argv.indexOf('--out') + 1] || 'dist/v';
mkdirSync(join(ROOT, out), { recursive: true });
for (const { name } of loaders()) {
  await build({
    stdin: { contents: `export { default as def } from './src/loaders/${name}.ts';\nexport { loader, mount } from './src/core.ts';`, resolveDir: ROOT, loader: 'ts', sourcefile: `${name}.ts` },
    bundle: true, minify: true, format: 'esm', target: 'es2020', legalComments: 'none',
    banner: { js: `/* captain-loaders ${name}, MIT, https://github.com/jawadjalal/loaders */` },
    outfile: join(ROOT, out, `${name}.js`), logLevel: 'warning',
  });
}
console.log(`standalone: ${loaders().length} loaders -> ${out}`);
