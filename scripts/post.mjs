// tsup drops directives when it bundles, so the React entry gets its 'use client' back here.
import { readFileSync, writeFileSync } from 'node:fs';
const f = 'dist/index.js', s = readFileSync(f, 'utf8');
if (!s.startsWith("'use client'")) writeFileSync(f, `'use client';\n${s}`);
