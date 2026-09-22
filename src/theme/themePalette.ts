export type Theme = 'light' | 'dark';

export interface BuildEnginePalette {
  structure: string;
  signal: string;
}

export const THEME_STORAGE_KEY = 'rahul-portfolio-theme';

export const THEME_COLORS = {
  dark: '#08080A',
  light: '#F4F7F9',
} as const satisfies Readonly<Record<Theme, string>>;

export const BUILD_ENGINE_PALETTES = {
  dark: { structure: '#F4F1EA', signal: '#E8A33D' },
  light: { structure: '#111820', signal: '#8B5200' },
} as const satisfies Readonly<Record<Theme, BuildEnginePalette>>;

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}
