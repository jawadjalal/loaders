# Captain loaders

Thirty-five loading states, each a small piece of motion design: an agent thinking, reading, planning and handing work to a swarm; text that decodes, types and rolls; dot fields, orbits, flow fields and a flock; a vessel filling, a pendulum wave, glass beads, paper folding, ink in water; shapes that morph and draw themselves; a bar with some character; and three WebGL shaders.

Free and MIT. Typed props on every one, seeded so no two instances are quite the same, accessible, SSR safe, and small: no loader's own code is over 1.2 KB gzipped.

**Gallery and playground:** https://captain-loaders.vercel.app

They're siblings of the Captain [composer](https://github.com/jawadjalal/composer), [sidebar](https://github.com/jawadjalal/sidebar) and [transcript](https://github.com/jawadjalal/transcript). The site uses the shared `--captain-*` tokens; the loaders themselves follow `currentColor`, so they fit any theme.

## Install

Pick a loader on the site and copy it, or:

```bash
npx shadcn@latest add https://captain-loaders.vercel.app/r/orbit.json
```

That copies four small files into `components/loaders/`: the core, the React wrapper, the loader and its component. Or install the whole set from GitHub:

```bash
npm i github:jawadjalal/loaders
```

## Use

```tsx
import { Orbit, Thinking, Typewriter } from 'captain-loaders';

<Thinking />
<Orbit size={64} palette={['#2E5BFF', '#C2410C', '#1E8A4C']} speed={1.2} />
<Typewriter text={['Reading files', 'Writing tests']} label="Working on it" showLabel={false} />
```

Without React, `loader(el, def, props)` turns any element into a labelled status. The site's "HTML" export is a self-contained snippet built on it.

```js
import { loader, orbit } from 'captain-loaders/vanilla';
const l = loader(document.querySelector('#spin'), orbit, { size: 48 });
l.update({ done: true, doneLabel: 'Ready' });
```

## Props (the same on every loader)

| Prop | Default | |
|---|---|---|
| `size` | 48 | height in px. Bars and text scale from it; text loaders use half of it as their font size |
| `color` | `currentColor` | ink for the neutral parts |
| `palette` | per loader | accent colours, used in order |
| `speed` | 1 | the designed speed is 1; changing it never makes the motion jump |
| `density` | .5 | 0 to 1: how many dots, lines, particles or cells |
| `easing` | per loader | `smooth`, `spring`, `snap`, `out` or `linear` |
| `stroke` | scales with size | line width in px |
| `seed` | random | the same seed draws the same loader |
| `label` | per loader | what a screen reader hears |
| `text` | `label` | the words text loaders show; an array cycles |
| `showLabel` | false | show the label as text beside the loader |
| `progress` | none | 0 to 1 on liquid, ticks, inchworm, counter and line; leave it out for indeterminate |
| `done`, `doneLabel` | false | eases the motion to a stop and announces `doneLabel` |
| `reducedMotion` | `user` | `user` follows the OS, `always` shows the still pose, `never` always moves |
| `paused` | false | |
| `phase` | 0 | seconds into the motion to start from, to stagger a list |

## The 35

| | |
|---|---|
| **Agents** | Thinking (a spark walking a lattice), Reading, Searching (a lens over a dot grid), Planning (a tree that picks a route), Delegating (fan-out to agents and back), Waiting on you (two eyes that look at you) |
| **Text** | Scramble, Typewriter, Shimmer (a per-letter wave, no gradient text), Anagram, Counter (odometer), Braille |
| **Generative** | Dot field, Orbit, Breathing grid, Halftone, ASCII, Flow field, Flock, Dither, Bloom |
| **Physical** | Liquid, Pendulum wave, Glass beads, Paper fold, Ink |
| **Shapes** | Squircle (superformula morph), Polygons, Line |
| **Progress** | Inchworm, Skeleton, Dial |
| **Shaders** | Mesh gradient, Glass, Grain (hand-written WebGL, with a CSS fallback) |

## How it's built

- **One clock.** Every loader on the page shares one `requestAnimationFrame` loop. A loader stops drawing when it scrolls off screen or the tab is hidden, and each one keeps its own time, so speed changes and pauses are seamless.
- **One definition, two front doors.** A loader is a plain object with `setup` and `frame`, drawn into canvas, SVG or DOM. `mount()` runs it anywhere and `makeLoader()` wraps it for React, so React, plain HTML and the shadcn item all come from the same file.
- **Accessible.** Each loader is a `role="status"` with a stable label; the moving parts are `aria-hidden`. Under reduced motion each one shows a designed still pose with a slow fade, not a frozen frame.
- **SSR safe.** The server renders a sized, labelled box; nothing touches `window` until it mounts, so there's no layout shift.
- **No dependencies** besides React, and React is optional.

## Numbers

Measured, not estimated. Sizes are minified and gzipped; `npm run size` prints the full table.

| | |
|---|---|
| A loader's own code | 417 B to 1,176 B, median 644 B (liquid is the largest) |
| The runtime it needs (`mount`) | 1,829 B |
| A loader with its runtime | 2.4 to 3.2 KB; the three shaders 3.6 to 3.8 KB with the WebGL helper |
| All 35 as React components | 17.8 KB |
| All 35 on one page at once | 60.0 fps (p95 frame 16.7 ms) at 112 px; 45.6 fps (p95 33.4 ms) at 200 px. Headless Chromium on a 2 vCPU box with no GPU, shaders on SwiftShader |
| axe (WCAG 2.2 AA + best practice) | 0 violations on the gallery and playground, light and dark |
| Tests | 283 unit (every loader: label, SSR, still pose, cleanup, seeding), 11 end to end |

## Make your own

```ts
import { dot, pick, type LoaderDef } from 'captain-loaders/vanilla';

const blink: LoaderDef<null> = {
  name: 'blink', kind: 'canvas', size: 48, still: .5,
  setup: () => null,
  frame({ g, p }, t) {
    if (!g) return;
    g.fillStyle = pick(p.palette, 0);
    g.globalAlpha = .5 + .5 * Math.sin(t * 4);
    dot(g, p.w / 2, p.h / 2, p.h * .2);
  },
};
```

## Develop

```bash
npm ci
```
```bash
npm run typecheck && npm test && npm run size && npm run build
```
```bash
npm run build:site && npx playwright test
```

CI runs all of it, plus the registry freshness and strict type checks, on every push.

## Credits

The loaders use no libraries; everything they draw is written here. Built and checked with [Vite](https://vite.dev), [tsup](https://tsup.egoist.dev), [esbuild](https://esbuild.github.io), [Vitest](https://vitest.dev), [Playwright](https://playwright.dev) and [axe-core](https://github.com/dequelabs/axe-core), and shipped through the [shadcn registry](https://ui.shadcn.com/docs/registry) format. Braille timing follows [cli-spinners](https://github.com/sindresorhus/cli-spinners); usage rules follow [Geist](https://vercel.com/geist). Instrument Sans is by Rodrigo Fuenzalida and Jordan Egstad (OFL).

## License

MIT, Jawad Jalal.
