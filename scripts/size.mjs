// Bytes, gzipped and minified: each loader's own code, each loader with the core it uses, and the core alone.
// Fails if any loader's own code is over 2 KB.
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { ROOT, loaders } from './lib.mjs';

const LIMIT = 2048;
// own code: anything a loader file imports from outside src/loaders/ stays out of the count
const ownOnly = { name: 'own', setup(b) { b.onResolve({ filter: /^\.\.\// }, a => (a.importer.includes('/src/loaders/') ? { path: a.path, external: true } : undefined)); } };
const gz = async (contents, external, own = false) => {
  const r = await build({ stdin: { contents, resolveDir: ROOT, loader: 'ts' }, bundle: true, minify: true, format: 'esm', write: false, target: 'es2020', external, legalComments: 'none', plugins: own ? [ownOnly] : [] });
  return gzipSync(r.outputFiles[0].contents, { level: 9 }).length;
};
const rows = [];
for (const { name } of loaders()) {
  const own = await gz(`export { default } from './src/loaders/${name}.ts';`, [], true);
  const withCore = await gz(`export { default as def } from './src/loaders/${name}.ts'; export { loader } from './src/core.ts';`, []);
  const react = await gz(`import d from './src/loaders/${name}.ts'; import { makeLoader } from './src/react.tsx'; export const L = makeLoader(d);`, ['react', 'react/jsx-runtime']);
  rows.push({ name, own, withCore, react });
}
const core = await gz(`export * from './src/core.ts';`, []);
const all = await gz(`import { makeLoader } from './src/react.tsx';\n` + rows.map(r => `import ${r.name.replace(/-/g, '_')} from './src/loaders/${r.name}.ts'; export const L_${r.name.replace(/-/g, '_')} = makeLoader(${r.name.replace(/-/g, '_')});`).join('\n'), ['react', 'react/jsx-runtime']);
const pad = (s, n) => String(s).padStart(n);
console.log('loader          own   +core  react  (bytes, min+gzip)');
for (const r of rows) console.log(r.name.padEnd(14), pad(r.own, 5), pad(r.withCore, 6), pad(r.react, 6), r.own > LIMIT ? '  OVER 2 KB' : '');
const max = rows.reduce((a, r) => (r.own > a.own ? r : a), rows[0] || { name: '-', own: 0 });
console.log(`core alone ${core} B · every loader with React ${all} B · largest own ${max.name} ${max.own} B`);
const over = rows.filter(r => r.own > LIMIT);
if (process.argv.includes('--json')) console.log(JSON.stringify({ rows, core, all }));
if (over.length) { console.error(`over ${LIMIT} B: ${over.map(r => r.name).join(', ')}`); process.exit(1); }
