// shared by the scripts: the list of loaders that exist, and the files each one needs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';

export const ROOT = new URL('..', import.meta.url).pathname;

/** loader names from the catalog whose file exists, in catalog order */
export function loaders() {
  const cat = readFileSync(join(ROOT, 'src/catalog.ts'), 'utf8');
  const names = [...cat.matchAll(/name: '([a-z-]+)', title: '([^']+)', group: '(\w+)', blurb: '([^']+)'/g)].map(m => ({ name: m[1], title: m[2], group: m[3], blurb: m[4] }));
  const have = new Set(readdirSync(join(ROOT, 'src/loaders')).filter(f => f.endsWith('.ts')).map(f => f.slice(0, -3)));
  return names.filter(e => have.has(e.name));
}

/** every src file a module reaches through relative imports, the module first */
export function closure(file) {
  const seen = new Set(), out = [];
  const walk = f => {
    if (seen.has(f)) return;
    seen.add(f); out.push(f);
    const src = readFileSync(join(ROOT, f), 'utf8');
    for (const m of src.matchAll(/from\s+'(\.[^']+)'/g)) {
      const base = normalize(join(dirname(f), m[1]));
      const hit = ['.ts', '.tsx', '/index.ts'].map(e => base + e).find(p => existsSync(join(ROOT, p)));
      if (hit) walk(hit);
    }
  };
  walk(file);
  return out;
}

export const pascal = n => n.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
export const rel = p => relative(ROOT, p);
