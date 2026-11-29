/* The list the site, the registry and the tests read. Not part of the package entry. */
export type Group = 'Agents' | 'Text' | 'Generative' | 'Physical' | 'Shapes' | 'Progress' | 'Shaders';
/** which dials mean something for this loader (size, colour, speed, seed, label and reduced motion always do) */
export type Knob = 'palette' | 'density' | 'stroke' | 'easing' | 'text' | 'progress';

export interface Entry {
  name: string;
  title: string;
  group: Group;
  blurb: string;
  knobs: Knob[];
  /** gets a 2x2 cell on the wall */
  hero?: boolean;
}

export const GROUPS: Group[] = ['Agents', 'Text', 'Generative', 'Physical', 'Shapes', 'Progress', 'Shaders'];

export const CATALOG: Entry[] = [
  { name: 'thinking', title: 'Thinking', group: 'Agents', blurb: 'A spark walking a lattice, lighting what it touches.', knobs: ['palette', 'density', 'stroke'], hero: true },
  { name: 'reading', title: 'Reading', group: 'Agents', blurb: 'Lines of a page, read word by word.', knobs: ['palette', 'density', 'easing'] },
  { name: 'searching', title: 'Searching', group: 'Agents', blurb: 'A lens drifting over a field of dots.', knobs: ['palette', 'density', 'stroke'] },
  { name: 'planning', title: 'Planning', group: 'Agents', blurb: 'A tree grows its options, then picks a route.', knobs: ['palette', 'density', 'stroke', 'easing'] },
  { name: 'delegating', title: 'Delegating', group: 'Agents', blurb: 'Work fans out to a ring of agents and comes back.', knobs: ['palette', 'density', 'stroke', 'easing'] },
  { name: 'waiting', title: 'Waiting on you', group: 'Agents', blurb: 'Two eyes look around, blink, then look at you.', knobs: ['easing'] },

  { name: 'scramble', title: 'Scramble', group: 'Text', blurb: 'Letters decode from glyphs, left to right.', knobs: ['palette', 'text'] },
  { name: 'typewriter', title: 'Typewriter', group: 'Text', blurb: 'Types, pauses like a person, backspaces, types the next.', knobs: ['palette', 'text'] },
  { name: 'shimmer', title: 'Shimmer', group: 'Text', blurb: 'A wave passes through the letters, one at a time.', knobs: ['density', 'text', 'easing'] },
  { name: 'anagram', title: 'Anagram', group: 'Text', blurb: 'The word shuffles itself and finds its way back.', knobs: ['palette', 'text', 'easing'] },
  { name: 'counter', title: 'Counter', group: 'Text', blurb: 'Odometer digits rolling up in bursts.', knobs: ['palette', 'easing', 'progress'] },
  { name: 'braille', title: 'Braille', group: 'Text', blurb: 'A worm of braille dots for inline text.', knobs: ['density', 'text'] },

  { name: 'dotfield', title: 'Dot field', group: 'Generative', blurb: 'Two ripples crossing a grid of dots.', knobs: ['palette', 'density'] },
  { name: 'orbit', title: 'Orbit', group: 'Generative', blurb: 'Three tilted orbits with comet tails, in depth.', knobs: ['palette', 'density', 'stroke'], hero: true },
  { name: 'breathe', title: 'Breathing grid', group: 'Generative', blurb: 'Squares that breathe and turn on a slow noise.', knobs: ['palette', 'density'] },
  { name: 'halftone', title: 'Halftone', group: 'Generative', blurb: 'A halftone screen with two lights moving under it.', knobs: ['palette', 'density'] },
  { name: 'ascii', title: 'ASCII', group: 'Generative', blurb: 'Interference drawn in characters.', knobs: ['density'] },
  { name: 'flow', title: 'Flow field', group: 'Generative', blurb: 'Particles riding a turning current.', knobs: ['palette', 'density', 'stroke'] },
  { name: 'flock', title: 'Flock', group: 'Generative', blurb: 'A tiny swarm following one bright leader.', knobs: ['palette', 'density'] },
  { name: 'dither', title: 'Dither', group: 'Generative', blurb: 'A pulse of light, ordered-dithered to pixels.', knobs: ['palette', 'density'] },
  { name: 'bloom', title: 'Bloom', group: 'Generative', blurb: 'A sunflower of dots, pulsing outward.', knobs: ['palette', 'density'] },

  { name: 'liquid', title: 'Liquid', group: 'Physical', blurb: 'A vessel filling, sloshing, draining.', knobs: ['palette', 'stroke', 'easing', 'progress'] },
  { name: 'pendulum', title: 'Pendulum wave', group: 'Physical', blurb: 'Fifteen pendulums drifting in and out of phase.', knobs: ['palette', 'density'], hero: true },
  { name: 'beads', title: 'Glass beads', group: 'Physical', blurb: 'Three glass beads bouncing, squashing on landing.', knobs: ['palette', 'easing'] },
  { name: 'fold', title: 'Paper fold', group: 'Physical', blurb: 'A sheet folding in half, in half again, and open.', knobs: ['palette', 'easing'] },
  { name: 'ink', title: 'Ink', group: 'Physical', blurb: 'Drops of ink spreading in water.', knobs: ['palette', 'density'] },

  { name: 'squircle', title: 'Squircle', group: 'Shapes', blurb: 'One shape morphing from circle to squircle to flower.', knobs: ['palette', 'easing'] },
  { name: 'polygon', title: 'Polygons', group: 'Shapes', blurb: 'Nested polygons stepping round, one vertex at a time.', knobs: ['palette', 'density', 'stroke', 'easing'] },
  { name: 'draw', title: 'Line', group: 'Shapes', blurb: 'A line drawing itself, then letting go.', knobs: ['palette', 'stroke', 'easing', 'progress'] },

  { name: 'inchworm', title: 'Inchworm', group: 'Progress', blurb: 'An indeterminate bar that moves like it means it.', knobs: ['palette', 'easing', 'progress'] },
  { name: 'skeleton', title: 'Skeleton', group: 'Progress', blurb: 'A card skeleton breathing in reading order.', knobs: ['density'] },
  { name: 'ticks', title: 'Dial', group: 'Progress', blurb: 'A comet of lit ticks around a dial.', knobs: ['palette', 'density', 'stroke', 'progress'] },

  { name: 'mesh', title: 'Mesh gradient', group: 'Shaders', blurb: 'Four colours drifting in a pulsing orb, with grain.', knobs: ['palette', 'density'], hero: true },
  { name: 'glass', title: 'Glass', group: 'Shaders', blurb: 'A wobbling glass drop bending the stripes behind it.', knobs: ['palette', 'density'] },
  { name: 'grain', title: 'Grain', group: 'Shaders', blurb: 'A lit sphere made of film grain.', knobs: ['palette', 'density'] },
];
