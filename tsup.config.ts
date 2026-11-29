import { defineConfig } from 'tsup';

// index is the React entry (every loader as a component); vanilla is the same loaders without React.
// One standalone ESM per loader (core inlined) is written by scripts/standalone.mjs for the plain HTML export.
export default defineConfig({
  entry: { index: 'src/index.ts', vanilla: 'src/vanilla.ts' },
  format: ['esm'], dts: true, minify: true, treeshake: true, splitting: true, clean: true,
  external: ['react', 'react-dom', 'react/jsx-runtime'], target: 'es2020',
});
