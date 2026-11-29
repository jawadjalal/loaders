# Captain loaders: plan

35 loaders, each a small piece of motion design: agent states, text, generative, physical, shapes, progress, shaders. Free, MIT, typed, tiny. They are siblings of the Captain composer, sidebar and transcript, and the site uses the shared `--captain-*` tokens.

## Shape

- **One vanilla core, two front doors.** Every loader is a plain TypeScript definition in `src/loaders/<name>.ts` (`setup` + `frame`), drawn into canvas, SVG or DOM. `mount(el, def, props)` runs it anywhere, and `makeLoader(def)` wraps it as a React component. The plain HTML export, the React export and the shadcn item all come from the same file, so they can't drift.
- **One clock.** All instances share one `requestAnimationFrame` loop. Each instance pauses when it is off screen (IntersectionObserver) and when the tab is hidden. Time accumulates per instance, so changing `speed` never jumps.
- **Props, the same on every loader:** `size`, `color`, `palette`, `speed`, `density`, `easing`, `stroke`, `seed`, `label`, `showLabel`, `reducedMotion`, `paused`, `done`, plus `progress` on the loaders that can show real progress (liquid, ticks, inchworm, counter, draw).
- **Seeded.** Without a `seed`, each instance picks one on mount, so two copies differ slightly. A `seed` makes it exact. The playground has "surprise me".
- **Accessible.** `role="status"` with a stable visually hidden label; the moving parts are `aria-hidden`. Under reduced motion, each loader shows its own designed still pose with a slow opacity breathe. `done` eases the motion to a stop and swaps the label.
- **SSR safe.** The server renders a sized, labelled box; nothing touches `window` until mount. No layout shift.
- **Zero dependencies** besides React. The three shaders are hand-written WebGL in one 1 KB helper, with a CSS fallback when WebGL is missing.

## The 35

| Group | Loaders |
|---|---|
| Agent states | thinking (a spark walking a lattice), reading, searching (a lens over a dot grid), planning (a tree that picks its route), delegating (fan-out to agents and back), waiting (two eyes that look at you) |
| Text | scramble, typewriter, shimmer (per-letter wave, no gradient text), anagram, counter (odometer), braille |
| Generative | dotfield, orbit, breathe, halftone, ascii, flow, flock, dither, bloom (phyllotaxis) |
| Physical | liquid, pendulum (pendulum wave), beads (glass), fold (paper), ink |
| Shapes | squircle (superformula morph), polygon (stepped spins), draw (a line drawing itself) |
| Progress | inchworm, skeleton (breathing), ticks (dial) |
| Shaders | mesh, glass, grain |

## Site (captain-loaders.vercel.app)

- A ruled wall on a flat two-grey ground: hairline cells, a few heroes at 2x2, small grey section words. Colour lives only in the loaders.
- Clicking a loader slides the playground over the wall (Rico's layered panel). Sliders, palette, easing, seed dice, label, reduced motion, light and dark.
- Copy as React (shadcn add + JSX with the props you set), plain HTML (self-contained, the module inlined), the shadcn registry URL, or a prompt for an agent.
- `/perf`: all 35 at once with a live fps and p95 frame time.

## Targets (measured, or the real ceiling reported)

- All 35 at 60 fps on one page at once (browser pane on the Mac, and headless on a 2 vCPU box).
- Each loader's own code under 2 KB gzipped; the shared core under 2 KB too.
- Zero axe violations, light and dark, gallery and playground.
- CI: typecheck, unit tests (every loader: mount, label, reduced motion, SSR, cleanup, determinism), size budget, registry fresh, Playwright + axe.

## Film

1920x1080, 30 fps, about 40 s, recorded with a stepped virtual clock on one Agent37 box (deleted after). Hero loader big for 3 s, then all 35 at 0.8 s each, cut on a beat, each at a big crop with its name large. Then the playground at 2x: dragging a slider, changing the palette, copy as prompt. Ends on the URL for 2 s.

## Order

1. Core, React wrapper, catalog. 2. Loaders. 3. Site, playground, exports (in parallel). 4. Tests, registry, CI, repo. 5. Deploy, check in the pane, fix. 6. Film. 7. Measure and report.
