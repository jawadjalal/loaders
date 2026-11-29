export interface Palette { name: string; colors: string[] | null }

// null is the loader's own palette
export const PALETTES: Palette[] = [
  { name: 'Own', colors: null },
  { name: 'Ember', colors: ['#E4572E', '#F2A541', '#B83B1E', '#F07C4A'] },
  { name: 'Sea', colors: ['#0E7C86', '#2E5BFF', '#3FA7D6', '#1B4965'] },
  { name: 'Bloom', colors: ['#A63A9C', '#6B4BD6', '#E0559A', '#8E7CF0'] },
  { name: 'Moss', colors: ['#1E8A4C', '#8A6A12', '#5E9E2F', '#2F6B4F'] },
  { name: 'Mono', colors: ['#6B7079', '#8E939C', '#4F535B', '#A9ADB5'] },
];
