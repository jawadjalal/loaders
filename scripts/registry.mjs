// The shadcn registry: one item per loader. Each item carries the shared core, the React wrapper, the loader
// definition and a small component file, laid out under components/loaders/ so the relative imports hold.
// usage: node scripts/registry.mjs [--out dir]   writes r/ (committed) and, with --out, a copy for the site
//        node scripts/registry.mjs --typecheck   writes every item into a scratch app and type-checks it strictly
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { ROOT, closure, loaders, pascal } from './lib.mjs';

const HOME = 'https://captain-loaders.vercel.app';
const arg = f => (process.argv.includes(f) ? process.argv[process.argv.indexOf(f) + 1] : null);
const target = p => 'components/loaders/' + p.replace(/^src\//, '').replace(/^loaders\//, 'defs/');

function item({ name, title, blurb }) {
  const C = pascal(name);
  const files = [...new Set([...closure(`src/loaders/${name}.ts`), ...closure('src/react.tsx')])].map(p => ({
    path: p, type: 'registry:component', target: target(p), content: readFileSync(join(ROOT, p), 'utf8'),
  }));
  files.push({
    path: `src/${name}.tsx`, type: 'registry:component', target: `components/loaders/${name}.tsx`,
    content: `'use client';\nimport { makeLoader } from './react';\nimport def from './defs/${name}';\n\n/** ${blurb} */\nexport const ${C} = makeLoader(def);\nexport default ${C};\n`,
  });
  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name, type: 'registry:component', title: `${title} loader`,
    description: `${blurb} Part of Captain loaders: typed, seeded, accessible, under 2 KB. ${HOME}/?l=${name}`,
    dependencies: [], files,
  };
}

const list = loaders();
const items = list.map(item);

if (process.argv.includes('--typecheck')) {
  const dir = join(ROOT, '.registry-check');
  rmSync(dir, { recursive: true, force: true });
  for (const it of items) {
    for (const f of it.files) { const p = join(dir, it.name, f.target); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, f.content); }
    writeFileSync(join(dir, it.name, 'app.tsx'), `import { ${pascal(it.name)} } from './components/loaders/${it.name}';\nexport const App = () => <${pascal(it.name)} size={48} label="Loading" speed={1.5} seed={7} />;\n`);
  }
  // as strict as a create-t3-app project: strict, noUncheckedIndexedAccess, verbatimModuleSyntax, checkJs
  writeFileSync(join(dir, 'tsconfig.json'), JSON.stringify({ compilerOptions: {
    target: 'ES2022', lib: ['ES2022', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx',
    strict: true, noUncheckedIndexedAccess: true, verbatimModuleSyntax: true, checkJs: true, isolatedModules: true, noEmit: true, skipLibCheck: true,
    typeRoots: [join(ROOT, 'node_modules/@types')], types: ['react', 'react-dom'],
  }, include: ['**/*.ts', '**/*.tsx'] }, null, 1));
  execFileSync(join(ROOT, 'node_modules/.bin/tsc'), ['-p', join(dir, 'tsconfig.json')], { stdio: 'inherit' });
  console.log(`registry: ${items.length} items type-check standalone`);
  process.exit(0);
}

const write = d => {
  mkdirSync(d, { recursive: true });
  for (const it of items) writeFileSync(join(d, `${it.name}.json`), JSON.stringify(it, null, 2) + '\n');
};
write(join(ROOT, 'r'));
const out = arg('--out');
if (out) write(join(ROOT, out));
writeFileSync(join(ROOT, 'registry.json'), JSON.stringify({
  $schema: 'https://ui.shadcn.com/schema/registry.json', name: 'captain-loaders', homepage: HOME,
  items: items.map(({ $schema, files, ...it }) => ({ ...it, files: files.map(({ content, ...f }) => f) })),
}, null, 2) + '\n');
console.log(`registry: ${items.length} items -> r/${out ? ' and ' + out : ''}`);
